import Navbar from "../components/Navbar.js";
import FoodForm from "./foodForm.js";
import FoodFormBarcode from "./foodFormBarcode.js";

function addFood(food) {
  const items = JSON.parse(localStorage.getItem("foodItems") || "[]");
  items.push({ id: Date.now(), ...food });
  localStorage.setItem("foodItems", JSON.stringify(items));
}

document.body.appendChild(Navbar());

const heading = document.createElement("h2");
heading.textContent = "Add Your Food";
document.body.appendChild(heading);

const content = document.createElement("div");

// buttons for the different food entry methods
function showBarcode() {
  content.innerHTML = "";
  content.appendChild(FoodFormBarcode(addFood));
}

function showReceipt() {
  content.innerHTML = "";
  content.appendChild(FoodFormReceipt(addFood));
}

function showManual() {
  content.innerHTML = "";
  content.appendChild(FoodForm(addFood));
}

// the three buttons
const barcodeButton = document.createElement("button");
barcodeButton.textContent = "Barcode";
barcodeButton.onclick = showBarcode;

const receiptButton = document.createElement("button");
receiptButton.textContent = "Receipt";
receiptButton.onclick = showReceipt;

const manualButton = document.createElement("button");
manualButton.textContent = "Manual";
manualButton.onclick = showManual;

document.body.appendChild(barcodeButton);
document.body.appendChild(receiptButton);
document.body.appendChild(manualButton);
document.body.appendChild(content);

// default view
showManual();