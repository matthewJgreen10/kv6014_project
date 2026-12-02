function expiriyListItem(textName, expiry, daysLeft){
    //container
    const col = document.createElement("div");
    col.className = "col";
    const container = document.createElement("div");
    container.className = "expiryItem";
    const expiryImage= document.createElement("img")
    expiryImage.src = "static/image/expiry/expiryMeat.png"
    container.appendChild(expiryImage)
    const label = document.createElement("div");
    label.textContent = textName
    container.appendChild(label);
    const expiryLabel = document.createElement("div");
    const remaining = daysLeft === 0
        ? "expires today"
        : `${daysLeft} ${daysLeft === 1 ? "day" : "days"} left`;
    expiryLabel.textContent = `${expiry}: ${remaining}`;
    container.appendChild(expiryLabel);
    col.appendChild(container)
    return col
};



export default expiriyListItem