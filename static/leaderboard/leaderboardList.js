import leaderboardListItem from "./leaderboardListItem.js";

function initList(inventory,deleteItem,editItem){
    //creates the list of inventory items
    const inventoryList = document.createElement("ul");
    inventoryList.className = "inventoryList";
    inventoryList.id = "inventory List";
    document.body.appendChild(inventoryList);
    //iterates through each item in the inventory and creates a inventory item that it then adds to the list
    inventory.map(
        function(y){
            const node = document.createElement("li");
            node.id = y.id
            node.appendChild(leaderboardListItem( y.id,y.name,y.score));
            document.getElementById("inventory List").appendChild(node);
        }
    )
};

export default initList