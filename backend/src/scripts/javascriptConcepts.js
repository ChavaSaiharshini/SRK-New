// 1. Function declaration hoisting
console.log("Function hoisting:", calculateTotal(100, 50));

function calculateTotal(first, second) {
  return first + second;
}

// 2. var hoisting
console.log("Var hoisting:", discount);

var discount = 10;

// 3. Promises vs callbacks
function getDataWithCallback(callback) {
  setTimeout(() => {
    callback("Data received using callback");
  }, 100);
}

function getDataWithPromise() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve("Data received using Promise");
    }, 100);
  });
}

getDataWithCallback((message) => {
  console.log(message);
});

getDataWithPromise().then((message) => {
  console.log(message);
});

// 4. Event loop demonstration
console.log("Event loop: Start");

setTimeout(() => {
  console.log("Event loop: Timer callback");
}, 0);

Promise.resolve().then(() => {
  console.log("Event loop: Promise microtask");
});

console.log("Event loop: End");

console.log("JavaScript concepts demonstrated");