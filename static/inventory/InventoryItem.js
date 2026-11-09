function InventoryItem(id,itemName,expiryDate,eatenFunction,binnedFunction,editFunction){
    //container
    const container = document.createElement("div");
    container.className = "container-fluid";
    const upperRow = document.createElement("div");
    upperRow.className = "row justify-content-end ";
    //item name
    const upperLeft = document.createElement("div");
    upperLeft.className = "col";
    const name = document.createElement("p");
    name.textContent = itemName;
    upperLeft.appendChild(name);
    upperRow.appendChild(upperLeft);
    // expiry left
    const upperRight = document.createElement("div");
    upperRight.className = "col";
    const expiry = document.createElement("p");
    expiry.textContent = expiryDate;
    expiry.className = "text-end"
    upperRight.appendChild(expiry);
    upperRow.appendChild(upperRight);
    container.appendChild(upperRow);
    //eaten button
    const eatenButton =document.createElement("button");
    eatenButton.onclick = eatenFunction;
    eatenButton.textContent = "Eaten"
    container.appendChild(eatenButton);
    //binned button
    const binnedButton =document.createElement("button");
    binnedButton.onclick = binnedFunction;
    binnedButton.textContent = "binned"
    container.appendChild(binnedButton);
    //edit button
    const editButton =document.createElement("button");
    editButton.onclick = editFunction;
    editButton.textContent = "edit"
    container.appendChild(editButton);
    return container
}
export default InventoryItem;