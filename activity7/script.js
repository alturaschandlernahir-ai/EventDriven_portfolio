function calculate() {
  const num1 = parseFloat(document.getElementById("num1").value);
  const num2 = parseFloat(document.getElementById("num2").value);

  if (isNaN(num1) || isNaN(num2)) {
    document.getElementById("sum").innerHTML = "Please enter valid numbers.";
    return;
  }
  const sum = num1 + num2;
  const difference = num1 - num2;
  const product = num1 * num2;
  const quotient = num1 / num2;
  const remainder = num1 % num2;
  document.getElementById("sum").innerHTML = "the sum is: " + sum;
  document.getElementById("difference").innerHTML = "the difference is: " + difference;
  document.getElementById("product").innerHTML = "the product is: " + product;
  document.getElementById("quotient").innerHTML = "the quotient is: " + quotient;
  document.getElementById("remainder").innerHTML = "the remainder is: " + remainder;
}
function clearFields() {
  document.getElementById("sum").innerHTML = "";
  document.getElementById("difference").innerHTML = "";
  document.getElementById("product").innerHTML = "";
  document.getElementById("quotient").innerHTML = "";
  document.getElementById("remainder").innerHTML = "";
}
