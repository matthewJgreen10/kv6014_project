function expiriyListItem(textName, expiry, daysLeft){
    const col = document.createElement("div");
    col.className = "col";
    const container = document.createElement("div");
    container.className = "expiryItem";
    const expiryImage = document.createElement("img");
    expiryImage.src = "/static/image/expiry/expiryMeat.png";
    expiryImage.alt = "";
    container.appendChild(expiryImage)
    const label = document.createElement("h3");
    label.className = "expiry-product-name";
    label.textContent = textName;
    container.appendChild(label);
    const expiryLabel = document.createElement("span");
    expiryLabel.className = `expiry-status ${daysLeft === 0 ? "expiry-urgent" : daysLeft <= 2 ? "expiry-soon" : "expiry-fresh"}`;
    const remaining = daysLeft === 0
        ? "Today"
        : `${daysLeft} ${daysLeft === 1 ? "day" : "days"}`;
    expiryLabel.textContent = remaining;
    container.appendChild(expiryLabel);
    const expiryDate = document.createElement("span");
    expiryDate.className = "expiry-date";
    expiryDate.textContent = `Expires ${new Date(`${expiry}T00:00:00Z`).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        timeZone: "UTC"
    })}`;
    container.appendChild(expiryDate);
    col.appendChild(container)
    return col
};



export default expiriyListItem