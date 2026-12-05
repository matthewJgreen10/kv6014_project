function InventoryItem(id,itemName,expiryDate,quantity,storage,eatenFunction,binnedFunction,editFunction,changeQuantity){
    const container = document.createElement("div");
    container.className = "inventoryItem";

    const upperRow = document.createElement("div");
    upperRow.className = "inventoryItemTop";

    const product = document.createElement("div");
    product.className = "inventoryProduct";
    const icon = document.createElement("span");
    icon.className = "inventoryIcon";
    icon.textContent = "●";
    const copy = document.createElement("div");
    const name = document.createElement("h3");
    name.textContent = itemName;
    const location = document.createElement("p");
    location.textContent = storage || "Storage not set";
    copy.append(name, location);
    product.append(icon, copy);

    const expiry = document.createElement("span");
    const expiryStatus = getExpiryStatus(expiryDate);
    expiry.textContent = expiryStatus.label;
    expiry.className = `expiry expiry-${expiryStatus.tone}`;
    expiry.setAttribute("aria-label", `Expiry: ${expiryStatus.label}`);
    if (expiryStatus.title) {
        expiry.title = expiryStatus.title;
    }

    upperRow.append(product, expiry);
    container.appendChild(upperRow);

    const quantityRow = document.createElement("div");
    quantityRow.className = "inventoryQuantityRow";
    const quantityLabel = document.createElement("span");
    quantityLabel.className = "quantityCaption";
    quantityLabel.textContent = "Quantity";

    const quantityControls = document.createElement("div");
    quantityControls.className = "quantityStepper";
    quantityControls.setAttribute("aria-label", `Quantity for ${itemName}`);

    const minusButton = document.createElement("button");
    minusButton.type = "button";
    minusButton.className = "quantityStepButton";
    minusButton.textContent = "−";
    minusButton.setAttribute("aria-label", `Decrease ${itemName} quantity`);
    minusButton.disabled = Number(quantity ?? 1) <= 1;
    minusButton.onclick = () => changeQuantity(id, -1);

    const quantityValue = document.createElement("span");
    quantityValue.className = "quantityValue";
    quantityValue.textContent = quantity ?? 1;
    quantityValue.setAttribute("aria-live", "polite");

    const plusButton = document.createElement("button");
    plusButton.type = "button";
    plusButton.className = "quantityStepButton";
    plusButton.textContent = "+";
    plusButton.setAttribute("aria-label", `Increase ${itemName} quantity`);
    plusButton.onclick = () => changeQuantity(id, 1);

    quantityControls.append(minusButton, quantityValue, plusButton);
    quantityRow.append(quantityLabel, quantityControls);

    const lowerRow = document.createElement("div");
    lowerRow.className = "inventoryActions";

    const eatenButton = document.createElement("button");
    eatenButton.className = "inventoryAction eaten";
    eatenButton.onclick = function(){eatenFunction(id)};
    eatenButton.innerHTML = '<span aria-hidden="true">✓</span> Eaten';
    lowerRow.appendChild(eatenButton);

    const binnedButton = document.createElement("button");
    binnedButton.className = "inventoryAction binned";
    binnedButton.onclick = function(){binnedFunction(id)};
    binnedButton.innerHTML = '<span aria-hidden="true">⌑</span> Binned';
    lowerRow.appendChild(binnedButton);

    const editButton = document.createElement("button");
    editButton.className = "inventoryAction edit";
    editButton.onclick = function(){editFunction(id)};
    editButton.innerHTML = '<span aria-hidden="true">✎</span> Edit';
    lowerRow.appendChild(editButton);
    container.appendChild(quantityRow);
    container.appendChild(lowerRow);
    return container
}

function getExpiryStatus(value) {
    if (!value) {
        return { label: "No expiry", tone: "none" };
    }

    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
    if (!match) {
        return { label: "Date unknown", tone: "none" };
    }

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const expiryTimestamp = Date.UTC(year, month - 1, day);
    const expiryDate = new Date(expiryTimestamp);
    if (
        expiryDate.getUTCFullYear() !== year ||
        expiryDate.getUTCMonth() !== month - 1 ||
        expiryDate.getUTCDate() !== day
    ) {
        return { label: "Date unknown", tone: "none" };
    }

    const now = new Date();
    const todayTimestamp = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    const daysLeft = (expiryTimestamp - todayTimestamp) / 86400000;
    if (daysLeft < 0) {
        return { label: "Expired", tone: "expired" };
    }
    if (daysLeft === 0) {
        return { label: "Today", tone: "urgent" };
    }
    if (daysLeft <= 3) {
        return {
            label: `${daysLeft} ${daysLeft === 1 ? "day" : "days"}`,
            tone: "soon"
        };
    }

    const displayDate = expiryDate.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        ...(year !== now.getFullYear() ? { year: "numeric" } : {}),
        timeZone: "UTC"
    });
    return { label: displayDate, tone: "fresh", title: `Expires ${displayDate}` };
}

export default InventoryItem;