function InventoryItem(id,itemName,expiryDate,eatenFunction,binnedFunction,editFunction){
    //container
    const container = document.createElement("div");
    container.className = "inventoryItem";
    //creates upper row div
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
    expiry.className = "expiry"
    upperRight.appendChild(expiry);
    //adds upper row to container
    upperRow.appendChild(upperRight);
    //create lower row div
    container.appendChild(upperRow);
    const lowerRow = document.createElement("div");
    lowerRow.className = "row justify-content-center ";
    //eaten button
    const eatenButton =document.createElement("button");
    eatenButton.onclick = function(){eatenFunction(id)};
    eatenButton.textContent = "Eaten"
    lowerRow.appendChild(eatenButton);
    //binned button
    const binnedButton =document.createElement("button");
    binnedButton.onclick = function(){binnedFunction(id)};
    binnedButton.textContent = "binned"
    lowerRow.appendChild(binnedButton);
    //edit button
    const editButton =document.createElement("button");
    editButton.onclick = function(){editFunction(id)};
    editButton.textContent = "edit"
    //adds lower row and container
    lowerRow.appendChild(editButton);
    container.appendChild(lowerRow);
    return container
}
export default InventoryItem;