function FoodForm(addFood) {

    let selectedCategory = "";
    let selectedStorage = "";

    function selectButton(group, button) {
        group.querySelectorAll(".optionButton").forEach(b => b.classList.remove("selected"));
        button.classList.add("selected");
    }

    // container
    const container = document.createElement("div");
    container.className = "foodForm";

    // food name
    const nameLabel = document.createElement("label");
    nameLabel.textContent = "Food Name";

    const nameInput = document.createElement("input");
    nameInput.type = "text";
    nameInput.placeholder = "Enter food name";

    container.appendChild(nameLabel);
    container.appendChild(nameInput);

    // category
    const categoryDiv = document.createElement("div");
    const categoryLabel = document.createElement("label");
    categoryLabel.textContent = "Category";
    categoryDiv.appendChild(categoryLabel);

    // category buttons
    const fruitButton = document.createElement("button");
    fruitButton.textContent = "Fruit & Veg";
    fruitButton.className = "optionButton";
    fruitButton.onclick = function() {
        selectedCategory = "Fruit & Veg";
        selectButton(categoryDiv, fruitButton);
    };
    const meatButton = document.createElement("button");
    meatButton.textContent = "Meat & Fish";
    meatButton.className = "optionButton";
    meatButton.onclick = function() {
        selectedCategory = "Meat & Fish";
        selectButton(categoryDiv, meatButton);
    };
    const dairyButton = document.createElement("button");
    dairyButton.textContent = "Dairy & Eggs";
    dairyButton.className = "optionButton";
    dairyButton.onclick = function() {
        selectedCategory = "Dairy & Eggs";
        selectButton(categoryDiv, dairyButton);
    };
    const bakeryButton = document.createElement("button");
    bakeryButton.textContent = "Bakery";
    bakeryButton.className = "optionButton";
    bakeryButton.onclick = function() {
        selectedCategory = "Bakery";
        selectButton(categoryDiv, bakeryButton);
    };
    const frozenButton = document.createElement("button");
    frozenButton.textContent = "Frozen";
    frozenButton.className = "optionButton";
    frozenButton.onclick = function() {
        selectedCategory = "Frozen";
        selectButton(categoryDiv, frozenButton);
    };
    const otherButton = document.createElement("button");
    otherButton.textContent = "Other";
    otherButton.className = "optionButton";
    otherButton.onclick = function() {
        selectedCategory = "Other";
        selectButton(categoryDiv, otherButton);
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

    // storage options
    const fridgeButton = document.createElement("button");
    fridgeButton.textContent = "Fridge";
    fridgeButton.className = "optionButton";
    fridgeButton.onclick = function() {
        selectedStorage = "Fridge";
        selectButton(storageDiv, fridgeButton);
    };
    const freezerButton = document.createElement("button");
    freezerButton.textContent = "Freezer";
    freezerButton.className = "optionButton";
    freezerButton.onclick = function() {
        selectedStorage = "Freezer";
        selectButton(storageDiv, freezerButton);
    };
    const cupboardButton = document.createElement("button");
    cupboardButton.textContent = "Cupboard";
    cupboardButton.className = "optionButton";
    cupboardButton.onclick = function() {
        selectedStorage = "Cupboard";
        selectButton(storageDiv, cupboardButton);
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
    container.appendChild(expiryInput);

    // quantity
    const quantityLabel = document.createElement("label");
    quantityLabel.textContent = "Quantity";
    const quantityInput = document.createElement("input");
    quantityInput.type = "number";
    quantityInput.min = "1";
    quantityInput.value = "1";
    container.appendChild(quantityLabel);
    container.appendChild(quantityInput);

    // add button
    const addButton = document.createElement("button");
    addButton.textContent = "Add to fridge";
    addButton.className = "addButton";

    addButton.onclick = function() {
        //checks if information is all filled out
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