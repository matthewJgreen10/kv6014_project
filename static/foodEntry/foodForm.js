function FoodForm(addFood) {
    let selectedCategory = "";
    let selectedStorage = "";

    const container = document.createElement("form");
    container.className = "foodForm manualFoodForm";
    container.addEventListener("submit", (event) => event.preventDefault());

    function createField(labelText, input) {
        const field = document.createElement("div");
        field.className = "food-field";
        const label = document.createElement("label");
        label.textContent = labelText;
        field.append(label, input);
        return field;
    }

    const nameInput = document.createElement("input");
    nameInput.type = "text";
    nameInput.placeholder = "e.g. Apples";
    nameInput.autocomplete = "off";
    nameInput.required = true;
    nameInput.setAttribute("aria-label", "Food name");
    container.appendChild(createField("Food name", nameInput));

    const categorySection = document.createElement("fieldset");
    categorySection.className = "food-choice-section";
    const categoryLegend = document.createElement("legend");
    categoryLegend.textContent = "Category";
    const categoryOptions = document.createElement("div");
    categoryOptions.className = "food-options category-options";
    categorySection.append(categoryLegend, categoryOptions);

    const categories = ["Fruit & Veg", "Meat & Fish", "Dairy & Eggs", "Bakery", "Frozen", "Other"];
    categories.forEach((category) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "food-option";
        button.textContent = category;
        button.setAttribute("aria-pressed", "false");
        button.onclick = () => {
            selectedCategory = category;
            categoryOptions.querySelectorAll(".food-option").forEach((option) => {
                const isSelected = option === button;
                option.classList.toggle("selected", isSelected);
                option.setAttribute("aria-pressed", String(isSelected));
            });
        };
        categoryOptions.appendChild(button);
    });
    container.appendChild(categorySection);

    const storageSection = document.createElement("fieldset");
    storageSection.className = "food-choice-section";
    const storageLegend = document.createElement("legend");
    storageLegend.textContent = "Storage";
    const storageOptions = document.createElement("div");
    storageOptions.className = "food-options storage-options";
    storageSection.append(storageLegend, storageOptions);

    ["Fridge", "Freezer", "Cupboard"].forEach((storage) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "food-option";
        button.textContent = storage;
        button.setAttribute("aria-pressed", "false");
        button.onclick = () => {
            selectedStorage = storage;
            addButton.textContent = `Add to ${storage.toLowerCase()}`;
            storageOptions.querySelectorAll(".food-option").forEach((option) => {
                const isSelected = option === button;
                option.classList.toggle("selected", isSelected);
                option.setAttribute("aria-pressed", String(isSelected));
            });
        };
        storageOptions.appendChild(button);
    });
    container.appendChild(storageSection);

    const details = document.createElement("div");
    details.className = "food-details";
    const expiryInput = document.createElement("input");
    expiryInput.type = "date";
    expiryInput.required = true;
    expiryInput.setAttribute("aria-label", "Expiry date");
    details.appendChild(createField("Expiry date", expiryInput));

    const quantityInput = document.createElement("input");
    quantityInput.type = "number";
    quantityInput.min = "1";
    quantityInput.step = "1";
    quantityInput.value = "1";
    quantityInput.required = true;
    quantityInput.setAttribute("aria-label", "Quantity");
    const quantityField = document.createElement("div");
    quantityField.className = "food-field";
    const quantityLabel = document.createElement("label");
    quantityLabel.textContent = "Quantity";
    const quantityControls = document.createElement("div");
    quantityControls.className = "quantityStepper formQuantityStepper";

    const decreaseQuantity = document.createElement("button");
    decreaseQuantity.type = "button";
    decreaseQuantity.className = "quantityStepButton";
    decreaseQuantity.textContent = "−";
    decreaseQuantity.setAttribute("aria-label", "Decrease quantity");
    decreaseQuantity.disabled = true;
    decreaseQuantity.onclick = () => {
        quantityInput.value = String(Math.max(1, Number(quantityInput.value) - 1));
        decreaseQuantity.disabled = Number(quantityInput.value) <= 1;
    };

    const increaseQuantity = document.createElement("button");
    increaseQuantity.type = "button";
    increaseQuantity.className = "quantityStepButton";
    increaseQuantity.textContent = "+";
    increaseQuantity.setAttribute("aria-label", "Increase quantity");
    increaseQuantity.onclick = () => {
        quantityInput.value = String(Number(quantityInput.value || 1) + 1);
        decreaseQuantity.disabled = Number(quantityInput.value) <= 1;
    };

    quantityInput.addEventListener("input", () => {
        decreaseQuantity.disabled = Number(quantityInput.value) <= 1;
    });
    quantityControls.append(decreaseQuantity, quantityInput, increaseQuantity);
    quantityField.append(quantityLabel, quantityControls);
    details.appendChild(quantityField);
    container.appendChild(details);

    const addButton = document.createElement("button");
    addButton.type = "button";
    addButton.className = "add-food-submit";
    addButton.textContent = "Add to fridge";
    addButton.onclick = async () => {
        if (!nameInput.value.trim() || !selectedCategory || !selectedStorage ||
            !expiryInput.value || Number(quantityInput.value) < 1) {
            alert("Please complete all fields");
            return;
        }

        await addFood({
            text: nameInput.value.trim(),
            category: selectedCategory,
            storage: selectedStorage,
            expiry: expiryInput.value,
            quantity: quantityInput.value
        });
    };
    container.appendChild(addButton);

    return container;
}

export default FoodForm;
