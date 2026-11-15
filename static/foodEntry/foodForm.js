function FoodForm(addFood) {

    let selectedCategory = "";
    let selectedStorage = "";

    // container
    const container = document.createElement("div");
    container.className = "foodForm";

    const heading = document.createElement("h2");
    heading.textContent = "Add Your Food";
    container.appendChild(heading);

    // food name
    const nameLabel = document.createElement("label");
    nameLabel.textContent = "Food Name";

    const nameInput = document.createElement("input");
    nameInput.type = "text";
    nameInput.placeholder = "Enter food name";

    container.appendChild(nameLabel);
    container.appendChild(document.createElement("br"));
    container.appendChild(nameInput);
    container.appendChild(document.createElement("br"));

    // category
    const categoryDiv = document.createElement("div");
    const categoryLabel = document.createElement("label");
    categoryLabel.textContent = "Category";
    categoryDiv.appendChild(categoryLabel);
    categoryDiv.appendChild(document.createElement("br"));

    // category buttons 
    const fruitButton = document.createElement("button");
    fruitButton.textContent = "Fruit & Veg";
    fruitButton.onclick = function() {
        selectedCategory = "Fruit & Veg";
    };
    const meatButton = document.createElement("button");
    meatButton.textContent = "Meat & Fish";
    meatButton.onclick = function() {
        selectedCategory = "Meat & Fish";
    };
    const dairyButton = document.createElement("button");
    dairyButton.textContent = "Dairy & Eggs";
    dairyButton.onclick = function() {
        selectedCategory = "Dairy & Eggs";
    };
    const bakeryButton = document.createElement("button");
    bakeryButton.textContent = "Bakery";
    bakeryButton.onclick = function() {
        selectedCategory = "Bakery";
    };
    const frozenButton = document.createElement("button");
    frozenButton.textContent = "Frozen";
    frozenButton.onclick = function() {
        selectedCategory = "Frozen";
    };
    const otherButton = document.createElement("button");
    otherButton.textContent = "Other";
    otherButton.onclick = function() {
        selectedCategory = "Other";
    };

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
    fridgeButton.onclick = function() {
        selectedStorage = "Fridge";
    };
    const freezerButton = document.createElement("button");
    freezerButton.textContent = "Freezer";
    freezerButton.onclick = function() {
        selectedStorage = "Freezer";
    };
    const cupboardButton = document.createElement("button");
    cupboardButton.textContent = "Cupboard";
    cupboardButton.onclick = function() {
        selectedStorage = "Cupboard";
    };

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

    // add button
    const addButton = document.createElement("button");
    addButton.textContent = "Add to fridge";

    addButton.onclick = function() {

        // checks if information is all filled out
        if (nameInput.value === "" || selectedCategory === "" || selectedStorage === "" || expiryInput.value === "" || quantityInput.value < 1) {
            alert("Please complete all fields");
            return;
        }
        const food = {
            text: nameInput.value,
            category: selectedCategory,
            storage: selectedStorage,
            expiry: expiryInput.value,
            quantity: quantityInput.value
        };

        addFood(food);
    };

    container.appendChild(addButton);

    return container;
}

export default FoodForm;