import Navbar from "../components/Navbar.js";
document.body.appendChild(Navbar());

// container
const container = document.createElement("div");
container.className = "foodForm";
// title
const heading = document.createElement("h2");
heading.textContent = "Add Your Food";
container.appendChild(heading);

// adding food options
const barcodeButton = document.createElement("button");
barcodeButton.textContent = "Barcode";
const receiptButton = document.createElement("button");
receiptButton.textContent = "Receipt";
const manualButton = document.createElement("button");
manualButton.textContent = "Manual";
container.appendChild(barcodeButton);
container.appendChild(receiptButton);
container.appendChild(manualButton);
container.appendChild(document.createElement("br"));
container.appendChild(document.createElement("br"));
//food name
const nameLabel = document.createElement("label");
nameLabel.textContent = "Food Name";
const nameInput = document.createElement("input");
nameInput.type = "text";
nameInput.placeholder = "Enter food name";
container.appendChild(nameLabel);
container.appendChild(document.createElement("br"));
container.appendChild(nameInput);

// category
const categoryDiv = document.createElement("div");
const categoryLabel = document.createElement("label");
categoryLabel.textContent = "Category";
categoryDiv.appendChild(categoryLabel);
categoryDiv.appendChild(document.createElement("br"));

// category buttons
const fruitButton = document.createElement("button");
fruitButton.textContent = "Fruit & Veg";
const meatButton = document.createElement("button");
meatButton.textContent = "Meat & Fish";
const dairyButton = document.createElement("button");
dairyButton.textContent = "Dairy & Eggs";
const bakeryButton = document.createElement("button");
bakeryButton.textContent = "Bakery";
const frozenButton = document.createElement("button");
frozenButton.textContent = "Frozen";
const otherButton = document.createElement("button");
otherButton.textContent = "Other";

categoryDiv.appendChild(fruitButton);
categoryDiv.appendChild(meatButton);
categoryDiv.appendChild(dairyButton);
categoryDiv.appendChild(bakeryButton);
categoryDiv.appendChild(frozenButton);
categoryDiv.appendChild(otherButton);

container.appendChild(categoryDiv);

// storage
const storageDiv = document.createElement("div");
const storageLabel = document.createElement("label");
storageLabel.textContent = "Storage";

storageDiv.appendChild(storageLabel);
storageDiv.appendChild(document.createElement("br"));

// storage options
const fridgeButton = document.createElement("button");
fridgeButton.textContent = "Fridge";
const freezerButton = document.createElement("button");
freezerButton.textContent = "Freezer";
const cupboardButton = document.createElement("button");
cupboardButton.textContent = "Cupboard";

storageDiv.appendChild(fridgeButton);
storageDiv.appendChild(freezerButton);
storageDiv.appendChild(cupboardButton);

container.appendChild(storageDiv);
// expiry date
const expiryLabel = document.createElement("label");
expiryLabel.textContent = "Expiry Date";
const expiryInput = document.createElement("input");
expiryInput.type = "date";
container.appendChild(expiryLabel);
container.appendChild(document.createElement("br"));
container.appendChild(expiryInput);

// quantity
const quantityLabel = document.createElement("label");
quantityLabel.textContent = "Quantity";
const quantityInput = document.createElement("input");
quantityInput.type = "number";
quantityInput.min = "1";
quantityInput.value = "1";
container.appendChild(document.createElement("br"));
container.appendChild(quantityLabel);
container.appendChild(document.createElement("br"));
container.appendChild(quantityInput);

// adding to fridge button
const addButton = document.createElement("button");
addButton.textContent = "Add to fridge";

container.appendChild(document.createElement("br"));
container.appendChild(document.createElement("br"));
container.appendChild(addButton);



document.body.appendChild(container);