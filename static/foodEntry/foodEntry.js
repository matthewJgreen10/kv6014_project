import Navbar from "../components/Navbar.js";
import FoodForm from "./foodForm.js";
import FoodFormBarcode from "./foodFormBarcode.js";

async function addFood(food) {
  const token = localStorage.getItem("token");
  if (!token) {
    alert("Please log in again before adding food.");
    window.location.href = "/login";
    return;
  }

  const response = await fetch("/api/inventory", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer " + token
    },
    body: JSON.stringify(food)
  });
  const data = await response.json();
  if (!response.ok) {
    if (response.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/login";
      return;
    }
    alert(data.error || "Could not add food.");
    return;
  }

  alert("Food added to your fridge.");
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

const barcodeButton = document.createElement("button");
barcodeButton.textContent = "Barcode";
barcodeButton.className = "entryButton";
barcodeButton.onclick = showBarcode;

const receiptButton = document.createElement("button");
receiptButton.textContent = "Receipt";
receiptButton.className = "entryButton";
receiptButton.onclick = showReceipt;

const manualButton = document.createElement("button");
manualButton.textContent = "Manual";
manualButton.className = "entryButton";
manualButton.onclick = showManual;

document.body.appendChild(barcodeButton);
document.body.appendChild(receiptButton);
document.body.appendChild(manualButton);
document.body.appendChild(content);

showManual();
