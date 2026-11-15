import Navbar from "../components/Navbar.js";
import initList from "../inventory/inventoryList.js"

const heading = document.createElement("h1");
heading.textContent = "My Fridge";
document.body.appendChild(heading);

async function Inventory (){
    async function requestInventory() {
        const response = await fetch('/initialInventory');
        const data = await response.json();
        return data;
    }
    function deleteItem(id){
        //removes from item from array
        inventory = inventory.filter(function(items){
            return items.id != id
        })
    };
    function editItem(id,name,expiry){
        inventory.map(
        function(y){
            if (y.id == id){
                y.text =name;
                y.expiry = expiry;
            }
        }
    );
    };
    var inventory =  await requestInventory()
    initList(inventory,deleteItem,editItem)
}
Inventory();
document.body.appendChild(Navbar());