import InventoryItem from "./InventoryItem.js";

function initList(inventory, consumeItem, editItem) {
    if (!Array.isArray(inventory)) {
        return;
    }

    const modal = document.createElement("div");
    modal.className = "modal";
    modal.id = "editModal";
    modal.style.display = "none";

    const modalContent = document.createElement("div");
    modalContent.className = "modal-content";

    const closeButton = document.createElement("span");
    closeButton.className = "close";
    closeButton.textContent = "×";
    closeButton.onclick = () => {
        modal.style.display = "none";
    };

    const heading = document.createElement("h3");
    heading.textContent = "Edit Item";

    const form = document.createElement("form");
    form.innerHTML = `
        <label for="inventoryItemName">Food Name:</label><br>
        <input type="text" id="inventoryItemName" required><br>
        <label for="inventoryItemExpiry">Expiry Date:</label><br>
        <input type="date" id="inventoryItemExpiry"><br>
        <label for="inventoryItemQuantity">Quantity:</label><br>
        <input type="number" id="inventoryItemQuantity" min="0.000001" step="any" required><br>
        <button type="submit">Save Changes</button>
    `;

    const nameInput = form.querySelector("#inventoryItemName");
    const expiryInput = form.querySelector("#inventoryItemExpiry");
    const quantityInput = form.querySelector("#inventoryItemQuantity");
    const errorMessage = document.createElement("p");
    errorMessage.setAttribute("role", "alert");

    const markEaten = document.createElement("button");
    markEaten.type = "button";
    markEaten.textContent = "Mark Eaten";

    const markBinned = document.createElement("button");
    markBinned.type = "button";
    markBinned.textContent = "Mark Binned";

    modalContent.append(
        closeButton,
        heading,
        form,
        markEaten,
        markBinned,
        errorMessage
    );
    modal.appendChild(modalContent);
    document.body.appendChild(modal);

    const inventoryList = document.createElement("ul");
    inventoryList.className = "inventoryList";
    inventoryList.id = "inventoryList";
    document.body.appendChild(inventoryList);
    if (inventory.length === 0) {
        const emptyMessage = document.createElement("li");
        emptyMessage.textContent = "Your inventory is empty.";
        inventoryList.appendChild(emptyMessage);
    }

    let selectedItem = null;

    function renderItem(item) {
        const node = document.createElement("li");
        node.id = `inventory-item-${item.id}`;
        node.dataset.storage = (item.storage || "").toLowerCase();
        node.dataset.name = (item.text || "").toLowerCase();
        node.appendChild(InventoryItem(
            item.id,
            item.text,
            item.expiry,
            item.quantity,
            item.storage,
            (id) => consumeAndRemove(id, "eaten"),
            (id) => consumeAndRemove(id, "binned"),
            (id) => openEdit(inventory.find((entry) => entry.id === id)),
            (id, change) => updateQuantity(inventory.find((entry) => entry.id === id), change)
        ));
        return node;
    }

    async function updateQuantity(item, change) {
        if (!item) {
            return;
        }

        const quantity = Number(item.quantity ?? 1);
        const nextQuantity = Math.max(1, quantity + change);
        if (!Number.isFinite(nextQuantity) || nextQuantity === quantity) {
            return;
        }

        try {
            const updatedItem = await editItem(item.id, { quantity: nextQuantity });
            const itemIndex = inventory.findIndex((entry) => entry.id === item.id);
            if (itemIndex !== -1) {
                inventory[itemIndex] = updatedItem;
            }
            document.getElementById(`inventory-item-${item.id}`)?.replaceWith(renderItem(updatedItem));
        } catch (error) {
            window.alert(error.message || "Could not update quantity");
        }
    }

    async function consumeAndRemove(id, reason) {
        try {
            await consumeItem(id, reason);
            document.getElementById(`inventory-item-${id}`)?.remove();
            if (selectedItem?.id === id) {
                modal.style.display = "none";
                selectedItem = null;
            }
        } catch (error) {
            window.alert(error.message || "Could not update inventory");
        }
    }

    function openEdit(item) {
        if (!item) {
            return;
        }
        selectedItem = item;
        nameInput.value = item.text || "";
        expiryInput.value = item.expiry || "";
        quantityInput.value = item.quantity ?? 1;
        errorMessage.textContent = "";
        modal.style.display = "block";
    }

    form.onsubmit = async (event) => {
        event.preventDefault();
        if (!selectedItem) {
            return;
        }

        const updates = {
            name: nameInput.value.trim(),
            expiry: expiryInput.value,
            quantity: quantityInput.value
        };
        if (!updates.name) {
            errorMessage.textContent = "Product name is required";
            return;
        }
        try {
            const updatedItem = await editItem(selectedItem.id, updates);
            const node = document.getElementById(`inventory-item-${selectedItem.id}`);
            if (node) {
                const itemIndex = inventory.findIndex((item) => item.id === selectedItem.id);
                if (itemIndex !== -1) {
                    inventory[itemIndex] = updatedItem;
                }
                node.replaceWith(renderItem(updatedItem));
            }
            selectedItem = null;
            modal.style.display = "none";
        } catch (error) {
            errorMessage.textContent = error.message || "Could not edit inventory item";
        }
    };

    markEaten.onclick = () => {
        if (selectedItem) {
            consumeAndRemove(selectedItem.id, "eaten");
        }
    };
    markBinned.onclick = () => {
        if (selectedItem) {
            consumeAndRemove(selectedItem.id, "binned");
        }
    };

    inventory.forEach((item) => inventoryList.appendChild(renderItem(item)));
    return inventoryList;
}

export default initList;
