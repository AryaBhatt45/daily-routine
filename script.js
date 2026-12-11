const video = document.getElementById("camera");
const canvas = document.getElementById("overlay");
const stage = document.getElementById("cameraStage");
const placeholder = document.getElementById("placeholder");
const status = document.getElementById("status");
const result = document.getElementById("result");
const startButton = document.getElementById("startButton");
const stopButton = document.getElementById("stopButton");

const handScriptUrl = "https://cdn.jsdelivr.net/npm/@mediapipe/hands";
let stream = null;
let hands = null;
let detectorPromise = null;
let running = false;
let processing = false;
let detectionTimer = null;
let animationFrame = null;
let landmarks = null;
let openPalmFrames = 0;
let closedHandFrames = 0;
let gestureLatched = false;
let pulseMessageUntil = 0;
let startRequestId = 0;
let pulses = [];

function setMessage(statusMessage, resultMessage) {
    status.textContent = statusMessage;
    result.textContent = resultMessage;
}

async function createHandDetector() {
    if (!window.Hands) {
        throw new Error("Hand tracking did not load. Check your internet connection and reload.");
    }

    const detector = new Hands({
        locateFile: (file) => `${handScriptUrl}/${file}`
    });

    detector.setOptions({
        maxNumHands: 1,
        modelComplexity: 1,
        minDetectionConfidence: 0.65,
        minTrackingConfidence: 0.6
    });
    detector.onResults(handleResults);
    await detector.initialize();

    return detector;
}

function getHandDetector() {
    if (hands) {
        return Promise.resolve(hands);
    }

    if (!detectorPromise) {
        detectorPromise = createHandDetector()
            .then((detector) => {
                hands = detector;
                return detector;
            })
            .finally(() => {
                detectorPromise = null;
            });
    }

    return detectorPromise;
}

async function startCamera() {
    const requestId = ++startRequestId;
    startButton.disabled = true;
    setMessage("STARTING", "Requesting camera permission…");

    try {
        if (!navigator.mediaDevices?.getUserMedia) {
            throw new Error("Camera access requires HTTPS or localhost in a supported browser.");
        }

        stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: "user" },
            audio: false
        });

        video.srcObject = stream;
        await video.play();

        running = true;
        processing = false;
        openPalmFrames = 0;
        closedHandFrames = 0;
        gestureLatched = false;
        landmarks = null;
        pulses = [];
        pulseMessageUntil = 0;
        placeholder.hidden = true;
        startButton.disabled = true;
        stopButton.disabled = false;
        stage.classList.remove("is-charging", "is-firing");
        setMessage("LOADING", "Camera is on. First use downloads the hand-tracking model…");
        resizeCanvas();
        animate();

        hands = await getHandDetector();
        if (!running || requestId !== startRequestId) {
            return;
        }

        setMessage("CAMERA ON", "Show an open palm to charge the pulse");
        detectHands();
    } catch (error) {
        if (requestId !== startRequestId) {
            return;
        }

        console.error(error);
        stopCamera();
        setMessage("NOT RUNNING", error.message || "Could not start the camera.");
        startButton.disabled = false;
    }
}

async function detectHands() {
    if (!running || processing) return;

    processing = true;
    try {
        await hands.send({ image: video });
    } catch (error) {
        if (running) {
            console.error(error);
            stopCamera();
            setMessage("TRACKING ERROR", "Hand tracking stopped. Please try again.");
            startButton.disabled = false;
            return;
        }
    } finally {
        processing = false;
    }

    if (running) {
        detectionTimer = window.setTimeout(detectHands, 70);
    }
}

function handleResults(results) {
    if (!running) return;

    landmarks = results.multiHandLandmarks?.[0] || null;

    if (!landmarks) {
        openPalmFrames = 0;
        closedHandFrames += 1;
        stage.classList.remove("is-charging");

        if (closedHandFrames >= 3) {
            gestureLatched = false;
        }
        setMessage(
            "CAMERA ON",
            gestureLatched
                ? "Move your hand out of frame to fire again"
                : "Show an open palm to charge the pulse"
        );
        return;
    }

    const isOpenPalm = isOpenHand(landmarks);

    if (isOpenPalm) {
        closedHandFrames = 0;
        openPalmFrames += 1;

        if (openPalmFrames >= 3 && !gestureLatched) {
            gestureLatched = true;
            firePulse(landmarks);
            return;
        }

        if (gestureLatched) {
            stage.classList.remove("is-charging");
            if (performance.now() >= pulseMessageUntil) {
                setMessage("READY TO RESET", "Close your hand to charge and fire again");
            }
            return;
        }

        stage.classList.add("is-charging");
        setMessage("PALM DETECTED", "Charging… hold your palm open");
    } else {
        openPalmFrames = 0;
        closedHandFrames += 1;
        if (closedHandFrames >= 3) {
            gestureLatched = false;
        }
        stage.classList.remove("is-charging");
        setMessage(
            "CAMERA ON",
            gestureLatched
                ? "Close your hand to re-arm the pulse"
                : "Open your palm to charge the pulse"
        );
    }
}

function isOpenHand(points) {
    const wrist = points[0];
    const fingerPairs = [[8, 6], [12, 10], [16, 14], [20, 18]];
    const extendedFingers = fingerPairs.filter(([tip, joint]) => (
        distance(points[tip], wrist) > distance(points[joint], wrist) * 1.12
    )).length;
    const thumbExtended = distance(points[4], wrist) > distance(points[3], wrist) * 1.08;

    return extendedFingers >= 4 && thumbExtended;
}

function distance(pointA, pointB) {
    return Math.hypot(pointA.x - pointB.x, pointA.y - pointB.y);
}

function firePulse(points) {
    const palm = averagePoints([points[0], points[5], points[9], points[13], points[17]]);
    const wrist = points[0];
    const middleBase = points[9];
    let directionX = middleBase.x - wrist.x;
    let directionY = middleBase.y - wrist.y;
    const magnitude = Math.hypot(directionX, directionY) || 1;

    directionX /= magnitude;
    directionY /= magnitude;
    pulses.push({
        x: 1 - palm.x,
        y: palm.y,
        directionX: -directionX,
        directionY,
        startedAt: performance.now(),
        particles: Array.from({ length: 22 }, () => ({
            spread: (Math.random() - 0.5) * 1.1,
            speed: 0.45 + Math.random() * 0.75,
            size: 1.5 + Math.random() * 3
        }))
    });

    pulseMessageUntil = performance.now() + 900;
    stage.classList.remove("is-charging");
    stage.classList.remove("is-firing");
    void stage.offsetWidth;
    stage.classList.add("is-firing");
    setMessage("PULSE FIRED", "Open your palm again to fire another pulse");
    window.setTimeout(() => stage.classList.remove("is-firing"), 240);
}

function averagePoints(points) {
    const total = points.reduce(
        (sum, point) => ({ x: sum.x + point.x, y: sum.y + point.y }),
        { x: 0, y: 0 }
    );

    return { x: total.x / points.length, y: total.y / points.length };
}

function resizeCanvas() {
    const bounds = stage.getBoundingClientRect();
    const pixelRatio = window.devicePixelRatio || 1;

    canvas.width = Math.round(bounds.width * pixelRatio);
    canvas.height = Math.round(bounds.height * pixelRatio);
    canvas.style.width = `${bounds.width}px`;
    canvas.style.height = `${bounds.height}px`;
    canvas.getContext("2d").setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
}

function animate() {
    if (!running) return;

    const width = stage.clientWidth;
    const height = stage.clientHeight;
    const context = canvas.getContext("2d");
    context.clearRect(0, 0, width, height);

    if (landmarks) {
        drawHand(context, landmarks, width, height);
    }

    const now = performance.now();
    pulses = pulses.filter((pulse) => now - pulse.startedAt < 950);
    pulses.forEach((pulse) => drawPulse(context, pulse, width, height, now));
    animationFrame = window.requestAnimationFrame(animate);
}

function drawHand(context, points, width, height) {
    const connections = [
        [0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8],
        [5, 9], [9, 10], [10, 11], [11, 12], [9, 13], [13, 14], [14, 15],
        [15, 16], [13, 17], [0, 17], [17, 18], [18, 19], [19, 20]
    ];

    context.save();
    context.lineWidth = 2;
    context.strokeStyle = "rgba(151, 247, 255, 0.78)";
    context.shadowColor = "#45edff";
    context.shadowBlur = 9;
    context.beginPath();

    for (const [start, end] of connections) {
        const from = canvasPoint(points[start], width, height);
        const to = canvasPoint(points[end], width, height);
        context.moveTo(from.x, from.y);
        context.lineTo(to.x, to.y);
    }

    context.stroke();
    context.fillStyle = "#efffff";
    context.shadowBlur = 12;

    for (const point of points) {
        const position = canvasPoint(point, width, height);
        context.beginPath();
        context.arc(position.x, position.y, 2.2, 0, Math.PI * 2);
        context.fill();
    }

    context.restore();
}

function canvasPoint(point, width, height) {
    const scale = Math.max(width / video.videoWidth, height / video.videoHeight);
    const offsetX = (width - video.videoWidth * scale) / 2;
    const offsetY = (height - video.videoHeight * scale) / 2;

    return {
        x: width - (point.x * video.videoWidth * scale + offsetX),
        y: point.y * video.videoHeight * scale + offsetY
    };
}

function drawPulse(context, pulse, width, height, now) {
    const progress = Math.min((now - pulse.startedAt) / 850, 1);
    const eased = 1 - Math.pow(1 - progress, 2);
    const originX = pulse.x * width;
    const originY = pulse.y * height;
    const length = Math.max(width, height) * 0.9;
    const endX = originX + pulse.directionX * length * eased;
    const endY = originY + pulse.directionY * length * eased;
    const gradient = context.createLinearGradient(originX, originY, endX, endY);

    gradient.addColorStop(0, "rgba(255,255,255,0.98)");
    gradient.addColorStop(0.18, "rgba(126,250,255,0.95)");
    gradient.addColorStop(0.62, "rgba(82,153,255,0.72)");
    gradient.addColorStop(1, "rgba(163,91,255,0)");

    context.save();
    context.globalCompositeOperation = "lighter";
    context.lineCap = "round";
    context.strokeStyle = gradient;
    context.shadowColor = "#6ef5ff";
    context.shadowBlur = 28;
    context.lineWidth = 18 * (1 - progress * 0.45);
    context.beginPath();
    context.moveTo(originX, originY);
    context.lineTo(endX, endY);
    context.stroke();

    context.shadowBlur = 0;
    context.strokeStyle = "rgba(255,255,255,0.92)";
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(originX, originY);
    context.lineTo(endX, endY);
    context.stroke();

    const ringRadius = 9 + progress * 22;
    context.strokeStyle = `rgba(148, 248, 255, ${1 - progress})`;
    context.lineWidth = 3 * (1 - progress * 0.5);
    context.beginPath();
    context.arc(endX, endY, ringRadius, 0, Math.PI * 2);
    context.stroke();

    for (const particle of pulse.particles) {
        const travel = progress * length * particle.speed;
        const side = particle.spread * (12 + progress * 30);
        const particleX = originX + pulse.directionX * travel - pulse.directionY * side;
        const particleY = originY + pulse.directionY * travel + pulse.directionX * side;
        context.fillStyle = `rgba(174, 250, 255, ${1 - progress})`;
        context.beginPath();
        context.arc(particleX, particleY, particle.size * (1 - progress * 0.45), 0, Math.PI * 2);
        context.fill();
    }

    context.restore();
}

function stopCamera() {
    startRequestId += 1;
    running = false;
    processing = false;
    window.clearTimeout(detectionTimer);

    if (animationFrame !== null) {
        window.cancelAnimationFrame(animationFrame);
        animationFrame = null;
    }

    if (stream) {
        stream.getTracks().forEach((track) => track.stop());
        stream = null;
    }

    video.srcObject = null;
    landmarks = null;
    pulses = [];
    stage.classList.remove("is-charging", "is-firing");

    const context = canvas.getContext("2d");
    context.clearRect(0, 0, stage.clientWidth, stage.clientHeight);
    placeholder.hidden = false;
    startButton.disabled = false;
    stopButton.disabled = true;
    setMessage("CAMERA OFF", "Camera is off");
}

startButton.addEventListener("click", startCamera);
stopButton.addEventListener("click", stopCamera);

window.addEventListener("resize", () => {
    if (running) {
        resizeCanvas();
    }
});
