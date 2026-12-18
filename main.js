// var http = require('http');
// http.createServer(function (req, res) {
//   res.writeHead(200, {'Content-Type': 'text/plain'});
//   res.end('Hello World\n');
// }).listen(8080);
// console.log('Server running at http://127.0.0.1:8080/');

// var express = require('express');
// var app = express();
//  app.get('/', function (req, res) {
//    res.send('Hello World');
//   }
// );
// app.listen(8080, function () {
//   console.log('Server running at http://127.0.0.1:8080/');
// });
// Variables (let, const, var)
let name = 'Node.js';
const version = 20;

// Function declaration
function greet(user) {
  return `Hello, ${user}!`; // Template literal (ES6)
}

// Arrow function (ES6+)
const add = (a, b) => a + b;

console.log(greet('Developer')); // Hello, Developer!
console.log(add(5, 3)); // 8