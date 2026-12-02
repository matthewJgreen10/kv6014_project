import Navbar from "../components/Navbar.js";
import FoodForm from "./foodForm.js";
import FoodFormBarcode from "./foodFormBarcode.js";

async function addFood(food) {
  const token = localStorage.getItem("token");
  if (!token) {
    alert("Please log in again before adding food.");
    window.location.href = "/login";
    return false;
  }

  try {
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
        return false;
      }
      alert(data.error || "Could not add food.");
      return false;
    }

    alert("Food added to your fridge.");
    return true;
  } catch (error) {
    alert(error.message || "Could not connect to the server.");
    return false;
  }
}

document.body.appendChild(Navbar());

const heading = document.createElement("h2");
heading.textContent = "Add Your Food";
document.body.appendChild(heading);

const content = document.createElement("div");

// buttons for the available food entry methods
function showBarcode() {
  content.innerHTML = "";
  content.appendChild(FoodFormBarcode(addFood));
}

function showManual() {
  content.innerHTML = "";
  content.appendChild(FoodForm(addFood));
}

const barcodeButton = document.createElement("button");
barcodeButton.textContent = "Barcode";
barcodeButton.className = "entryButton";
barcodeButton.onclick = showBarcode;

const manualButton = document.createElement("button");
manualButton.textContent = "Manual";
manualButton.className = "entryButton";
manualButton.onclick = showManual;

document.body.appendChild(barcodeButton);
document.body.appendChild(manualButton);
document.body.appendChild(content);

showManual();
