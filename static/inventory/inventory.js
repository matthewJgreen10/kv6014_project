import Navbar from "../components/Navbar.js";
import initList from "../inventory/InventoryList.js";

const heading = document.createElement("h1");
heading.textContent = "My Fridge";
document.body.appendChild(heading);

async function Inventory (){
    async function requestInventory() {
        const response = await fetch('/initialInventory', {
            headers: { "Authorization": "Bearer " + localStorage.getItem("token") }
        });
        const data = await response.json();
        return data;
    }
    function saveFoods(){
        //saved the food
        const foods = inventory.filter(function(items){
            return items.category != undefined
        })
        localStorage.setItem("foods", JSON.stringify(foods));
    }
    function deleteItem(id){
        //removes from item from array
        inventory = inventory.filter(function(items){
            return items.id != id
        })
        //remembers deleted items so server items don't come back
        const deleted = JSON.parse(localStorage.getItem("deleted")) || [];
        deleted.push(id);
        localStorage.setItem("deleted", JSON.stringify(deleted));
        saveFoods()
    };
    function editItem(id,name,expiry){
        inventory.map(
            function(y){
                if (y.id == id){
                    y.text = name;
                    y.expiry = expiry;
                }
            }
        );
        saveFoods()
    };
    var inventory = await requestInventory()
    const deleted = JSON.parse(localStorage.getItem("deleted")) || [];
    inventory = inventory.filter(function(items){return !deleted.includes(items.id)
    })
    const savedFoods = JSON.parse(localStorage.getItem("foods")) || [];
    inventory.push(...savedFoods);
    initList(inventory,deleteItem,editItem)
}

Inventory();
document.body.appendChild(Navbar());