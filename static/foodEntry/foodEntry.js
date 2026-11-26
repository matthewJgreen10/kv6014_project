import Navbar from "../components/Navbar.js";
import FoodForm from "./foodForm.js";

document.body.appendChild(Navbar());

const page = document.createElement("div");
page.className = "foodEntryPage";

const heading = document.createElement("h2");
heading.textContent = "Add Your Food";
page.appendChild(heading);

// barcode,receipt and manual buttons
const barcodeButton = document.createElement("button");
barcodeButton.textContent = "Barcode";
const receiptButton = document.createElement("button");
receiptButton.textContent = "Receipt";
const manualButton = document.createElement("button");
manualButton.textContent = "Manual";
page.appendChild(barcodeButton);
page.appendChild(receiptButton);
page.appendChild(manualButton);

function addFood(food) {
    const foods = JSON.parse(localStorage.getItem("foods")) || [];
    food.id = Date.now();
    foods.push(food);
    localStorage.setItem("foods", JSON.stringify(foods));
    alert(food.text + " added!");
}

page.appendChild(FoodForm(addFood));

document.body.appendChild(page);