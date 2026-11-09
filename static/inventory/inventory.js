import Navbar from "../components/Navbar.js";
import initList from "../inventory/inventoryList.js"

const heading = document.createElement("h1");
heading.textContent = "My Fridge";
document.body.appendChild(heading);

function Inventory (){
    var inventory = [{id:0,text:"Apples",expiry:"1 day to go"}];
    inventory = [...inventory,{id:1,text: "Chicken Breasts",expiry:"2 days to go"}]
    function deleteItem(id){
        //removes from item from array
        inventory = inventory.filter(function(items){
            return items.id != id
        })
    };
    initList(inventory,deleteItem)
}
Inventory();
document.body.appendChild(Navbar());