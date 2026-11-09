import InventoryItem from "./InventoryItem.js";

function initList(inventory,deleteItem){
    function removeListItem(id){
        //removes item from html
        const element = document.getElementById(id);
        element.remove();
    }
    function eatenFunction(id){
        removeListItem(id)
        deleteItem(id)
    };
    function binnedFunction(id){
        removeListItem(id)
        deleteItem(id)
    };
    function editFunction(id){
        alert(id)
    };
    const inventoryList = document.createElement("ul");
    inventoryList.className = "inventoryList";
    inventoryList.id = "inventory List";
    document.body.appendChild(inventoryList);
        inventory.map(
        function(y){
            const node = document.createElement("li");
            node.id = y.id
            node.appendChild(InventoryItem( y.id,y.text,y.expiry,eatenFunction,binnedFunction,editFunction));
            document.getElementById("inventory List").appendChild(node);
        }
    )
};

export default initList