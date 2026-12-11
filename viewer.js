import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const container = document.getElementById("viewer");
const loadingMessage = document.getElementById("viewerLoading");
const beamButton = document.getElementById("beamButton");
const partButtons = [...document.querySelectorAll(".part-button")];
const partNumber = document.getElementById("partNumber");
const partName = document.getElementById("partName");
const partDescription = document.getElementById("partDescription");

const partInfo = {
    core: {
        number: "MODULE 01",
        name: "Pulse core",
        description: "A fictional energy source at the center of the device. Its red glow is a visual effect only."
    },
    emitter: {
        number: "MODULE 02",
        name: "Beam emitter",
        description: "A focusing assembly that shapes the concept beam. Toggle the preview to see a red, on-screen effect."
    },
    frame: {
        number: "MODULE 03",
        name: "Containment frame",
        description: "A layered outer housing with a reinforced ring that holds the device components together."
    },
    stabilizers: {
        number: "MODULE 04",
        name: "Stabilizers",
        description: "Four radial fins around the housing, shown here as decorative components of the concept model."
    },
    "power-cell": {
        number: "MODULE 05",
        name: "Power cell",
        description: "A rear-mounted fictional power module, separated from the glowing core for easy inspection."
    }
};

const scene = new THREE.Scene();
scene.background = new THREE.Color("#080c14");
scene.fog = new THREE.Fog("#080c14", 8, 17);

const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
camera.position.set(2.7, 2.1, 5.2);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
container.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.minDistance = 2.5;
controls.maxDistance = 9;
controls.target.set(0, 0, 0);

scene.add(new THREE.HemisphereLight("#b5e9ff", "#11131d", 2));

const keyLight = new THREE.DirectionalLight("#e4f6ff", 3);
keyLight.position.set(3, 4, 5);
scene.add(keyLight);

const redLight = new THREE.PointLight("#ff2638", 3.5, 4);
redLight.position.set(0, 0, 0.8);
scene.add(redLight);

const device = new THREE.Group();
scene.add(device);

const partGroups = {};
const partMeshes = {};
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let pointerDown = null;
let selectedPart = "core";
let beam = null;
let rotatingRing = null;
let innerRing = null;

function createPart(id) {
    const group = new THREE.Group();
    group.userData.partId = id;
    group.name = partInfo[id].name;
    partGroups[id] = group;
    partMeshes[id] = [];
    device.add(group);
    return group;
}

function addMesh(group, geometry, material, position, rotation) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(position[0], position[1], position[2]);

    if (rotation) {
        mesh.rotation.set(rotation[0], rotation[1], rotation[2]);
    }

    mesh.userData.partId = group.userData.partId;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    partMeshes[group.userData.partId].push(mesh);
    return mesh;
}

function cylinderAlongZ(radiusTop, radiusBottom, depth, radialSegments = 48) {
    const geometry = new THREE.CylinderGeometry(radiusTop, radiusBottom, depth, radialSegments);
    geometry.rotateX(Math.PI / 2);
    return geometry;
}

function buildModel() {
    const frame = createPart("frame");
    const frameMetal = new THREE.MeshStandardMaterial({
        color: "#667887",
        metalness: 0.86,
        roughness: 0.27,
        emissive: "#15212b",
        emissiveIntensity: 0.18
    });
    const frameEdge = new THREE.MeshStandardMaterial({
        color: "#b2d8e6",
        metalness: 0.78,
        roughness: 0.2,
        emissive: "#1c7185",
        emissiveIntensity: 0.22
    });

    addMesh(frame, cylinderAlongZ(0.61, 0.72, 0.35), frameMetal, [0, 0, 0]);
    rotatingRing = addMesh(
        frame,
        new THREE.TorusGeometry(0.84, 0.055, 12, 72),
        frameEdge,
        [0, 0, 0.23]
    );
    addMesh(
        frame,
        new THREE.TorusGeometry(0.68, 0.025, 8, 64),
        frameMetal,
        [0, 0, -0.2]
    );

    for (let index = 0; index < 8; index += 1) {
        const angle = (index / 8) * Math.PI * 2;
        const bolt = addMesh(
            frame,
            new THREE.SphereGeometry(0.045, 12, 10),
            frameEdge,
            [Math.cos(angle) * 0.75, Math.sin(angle) * 0.75, 0.29]
        );
        bolt.scale.set(1, 1, 0.45);
    }

    const emitter = createPart("emitter");
    const emitterMetal = new THREE.MeshStandardMaterial({
        color: "#8fa6b6",
        metalness: 0.82,
        roughness: 0.22,
        emissive: "#172d3a",
        emissiveIntensity: 0.18
    });
    addMesh(emitter, cylinderAlongZ(0.48, 0.55, 0.16), emitterMetal, [0, 0, 0.3]);
    addMesh(
        emitter,
        new THREE.TorusGeometry(0.45, 0.045, 10, 64),
        frameEdge.clone(),
        [0, 0, 0.4]
    );
    addMesh(
        emitter,
        cylinderAlongZ(0.31, 0.34, 0.045),
        new THREE.MeshStandardMaterial({
            color: "#21131a",
            metalness: 0.55,
            roughness: 0.32,
            emissive: "#42131a",
            emissiveIntensity: 0.5
        }),
        [0, 0, 0.405]
    );

    const core = createPart("core");
    const coreMaterial = new THREE.MeshStandardMaterial({
        color: "#ff7480",
        metalness: 0.2,
        roughness: 0.2,
        emissive: "#ff1229",
        emissiveIntensity: 2.2
    });
    addMesh(core, new THREE.SphereGeometry(0.235, 32, 24), coreMaterial, [0, 0, 0.45]);
    innerRing = addMesh(
        core,
        new THREE.TorusGeometry(0.29, 0.018, 8, 48),
        new THREE.MeshBasicMaterial({ color: "#ff3449" }),
        [0, 0, 0.47]
    );

    const stabilizers = createPart("stabilizers");
    const finMaterial = new THREE.MeshStandardMaterial({
        color: "#4b6477",
        metalness: 0.8,
        roughness: 0.3,
        emissive: "#102a39",
        emissiveIntensity: 0.2
    });

    for (let index = 0; index < 4; index += 1) {
        const angle = Math.PI / 4 + (index * Math.PI) / 2;
        addMesh(
            stabilizers,
            new THREE.BoxGeometry(0.46, 0.13, 0.12),
            finMaterial.clone(),
            [Math.cos(angle) * 0.59, Math.sin(angle) * 0.59, 0.22],
            [0, 0, angle]
        );
    }

    const powerCell = createPart("power-cell");
    const powerMaterial = new THREE.MeshStandardMaterial({
        color: "#304454",
        metalness: 0.78,
        roughness: 0.34,
        emissive: "#10202b",
        emissiveIntensity: 0.3
    });
    addMesh(powerCell, cylinderAlongZ(0.43, 0.52, 0.5), powerMaterial, [0, 0, -0.39]);
    addMesh(
        powerCell,
        new THREE.TorusGeometry(0.45, 0.035, 8, 48),
        frameEdge.clone(),
        [0, 0, -0.62]
    );

    beam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.34, 0.025, 2.8, 32, 1, true),
        new THREE.MeshBasicMaterial({
            color: "#ff1428",
            transparent: true,
            opacity: 0.24,
            side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        })
    );
    beam.rotation.x = Math.PI / 2;
    beam.position.z = 1.85;
    beam.visible = false;
    beam.userData.partId = "emitter";
    device.add(beam);

    const beamCore = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.012, 2.8, 12, 1, true),
        new THREE.MeshBasicMaterial({
            color: "#ffd1d5",
            transparent: true,
            opacity: 0.72,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        })
    );
    beamCore.rotation.x = Math.PI / 2;
    beamCore.position.z = 1.85;
    beamCore.visible = false;
    beamCore.userData.partId = "emitter";
    device.add(beamCore);
    beam.userData.coreBeam = beamCore;
}

function selectPart(id) {
    const detail = partInfo[id];
    if (!detail) return;

    selectedPart = id;
    partNumber.textContent = detail.number;
    partName.textContent = detail.name;
    partDescription.textContent = detail.description;

    for (const button of partButtons) {
        const isSelected = button.dataset.part === id;
        button.classList.toggle("is-selected", isSelected);
        button.setAttribute("aria-pressed", String(isSelected));
    }

    for (const [partId, meshes] of Object.entries(partMeshes)) {
        for (const mesh of meshes) {
            const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            for (const material of materials) {
                if (!material.emissive) continue;
                if (material.userData.baseEmissiveIntensity === undefined) {
                    material.userData.baseEmissiveIntensity = material.emissiveIntensity;
                }
                material.emissiveIntensity = material.userData.baseEmissiveIntensity
                    + (partId === id ? 0.7 : 0);
            }
        }
    }
}

function handleViewerClick(event) {
    if (!pointerDown || Math.hypot(event.clientX - pointerDown.x, event.clientY - pointerDown.y) > 5) {
        pointerDown = null;
        return;
    }

    pointerDown = null;
    const bounds = renderer.domElement.getBoundingClientRect();
    pointer.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
    pointer.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);

    const hit = raycaster.intersectObjects(device.children, true).find((intersection) => (
        intersection.object.userData.partId
    ));

    if (hit) {
        selectPart(hit.object.userData.partId);
    }
}

function resizeViewer() {
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (!width || !height) return;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
}

function animate(time) {
    if (!reducedMotion && rotatingRing) {
        rotatingRing.rotation.z = time * 0.00012;
        innerRing.rotation.z = -time * 0.00018;
    }

    controls.update();
    renderer.render(scene, camera);
    window.requestAnimationFrame(animate);
}

function showViewerError(error) {
    console.error("Could not initialize the 3D explorer:", error);
    loadingMessage.className = "viewer-error";
    loadingMessage.textContent = "3D preview could not load. Check the connection and reload.";
}

try {
    buildModel();
    resizeViewer();
    selectPart(selectedPart);
    loadingMessage.hidden = true;

    const resizeObserver = new ResizeObserver(resizeViewer);
    resizeObserver.observe(container);

    let activePointerId = null;
    renderer.domElement.addEventListener("pointerdown", (event) => {
        if (event.button !== 0) return;
        activePointerId = event.pointerId;
        pointerDown = { x: event.clientX, y: event.clientY };
    });
    renderer.domElement.addEventListener("pointerup", (event) => {
        if (event.pointerId === activePointerId) {
            handleViewerClick(event);
            activePointerId = null;
        }
    });

    partButtons.forEach((button) => {
        button.addEventListener("click", () => selectPart(button.dataset.part));
    });

    beamButton.addEventListener("click", () => {
        const isVisible = !beam.visible;
        beam.visible = isVisible;
        beam.userData.coreBeam.visible = isVisible;
        beamButton.setAttribute("aria-pressed", String(isVisible));
        beamButton.textContent = isVisible ? "Hide red beam" : "Preview red beam";
        selectPart("emitter");
    });

    animate(0);
} catch (error) {
    showViewerError(error);
}
