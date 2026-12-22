// Demonstrating JavaScript Hoisting

// Function declaration hoisting
console.log("Function hoisting:", calculateTotal(100, 50));

function calculateTotal(first, second) {
  return first + second;
}

// var declaration hoisting
console.log("Var hoisting:", discount);

var discount = 10;

// let and const are not accessible before initialization
const message = "JavaScript concepts demonstrated";

console.log(message);