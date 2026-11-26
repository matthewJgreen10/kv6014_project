function expiriyListItem(textName,expiry){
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
    expiryLabel.textContent = expiry + " days left"
    container.appendChild(expiryLabel);
    col.appendChild(container)
    return col
};



export default expiriyListItem