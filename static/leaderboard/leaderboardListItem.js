function leaderboardListItem(id,itemName,score){
    //container
    const container = document.createElement("div");
    container.className = "row justify-content-end";
    //item name
    const identifier = document.createElement("div");
    identifier.className = "col";
    const idDisplay = document.createElement("p")
    idDisplay.textContent = id
    idDisplay.className="text-center"
    identifier.appendChild(idDisplay)
    container.appendChild(identifier)
    const left = document.createElement("div");
    left.className = "col";
    const itemNameP = document.createElement("p")
    itemNameP.textContent = itemName
    left.appendChild(itemNameP)
    container.appendChild(left)
    const right = document.createElement("div");
    right.className = "col";
    const scorep = document.createElement("p")
    scorep.textContent = score
    right.appendChild(scorep)
    container.appendChild(right)
    //
    const leaderboarditem = document.createElement("div");
    leaderboarditem.className = "leaderboardListItem";
    leaderboarditem.appendChild(container)
    return leaderboarditem
};



export default leaderboardListItem