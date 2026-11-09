import InventoryItem from "./InventoryItem.js";

function initList(inventory){
    function eatenFunction(){
        alert("eaten")
    };
    function binnedFunction(){
        alert("Binned")
    };
    function editFunction(){
        alert("edit")
    };
    const inventoryList = document.createElement("ul");
    inventoryList.className = "inventoryList";
    inventoryList.id = "inventory List";
    document.body.appendChild(inventoryList);
        inventory.map(
        function(y){
            const node = document.createElement("li");
            node.id = y.id
            //const textnode = document.createTextNode(y.text);
            node.appendChild(InventoryItem( y.id,y.text,y.expiry,eatenFunction,binnedFunction,editFunction));
            document.getElementById("inventory List").appendChild(node);
        }
    )
};

export default initList