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
heading.className = "add-food-title";
document.body.appendChild(heading);

const content = document.createElement("div");
content.className = "food-entry-content";

function stopActiveForm() {
  content.firstElementChild?.stop?.();
}

// buttons for the available food entry methods
function showBarcode() {
  stopActiveForm();
  barcodeButton.classList.add("active");
  manualButton.classList.remove("active");
  barcodeButton.setAttribute("aria-selected", "true");
  manualButton.setAttribute("aria-selected", "false");
  content.innerHTML = "";
  content.appendChild(FoodFormBarcode(addFood));
}

function showManual() {
  stopActiveForm();
  manualButton.classList.add("active");
  barcodeButton.classList.remove("active");
  manualButton.setAttribute("aria-selected", "true");
  barcodeButton.setAttribute("aria-selected", "false");
  content.innerHTML = "";
  content.appendChild(FoodForm(addFood));
}

const methodTabs = document.createElement("div");
methodTabs.className = "food-entry-tabs";
methodTabs.setAttribute("role", "tablist");
methodTabs.setAttribute("aria-label", "Choose how to add food");

const barcodeButton = document.createElement("button");
barcodeButton.textContent = "Barcode";
barcodeButton.type = "button";
barcodeButton.setAttribute("role", "tab");
barcodeButton.onclick = showBarcode;

const manualButton = document.createElement("button");
manualButton.textContent = "Manual";
manualButton.type = "button";
manualButton.classList.add("active");
manualButton.setAttribute("role", "tab");
manualButton.setAttribute("aria-selected", "true");
barcodeButton.setAttribute("aria-selected", "false");
manualButton.onclick = showManual;

methodTabs.append(barcodeButton, manualButton);
document.body.appendChild(methodTabs);
document.body.appendChild(content);

showManual();
