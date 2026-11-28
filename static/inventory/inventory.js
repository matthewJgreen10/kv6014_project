import Navbar from "../components/Navbar.js";
import initList from "../inventory/InventoryList.js";

const heading = document.createElement("h1");
heading.textContent = "My Fridge";
document.body.appendChild(heading);

async function Inventory (){
    async function requestInventory() {
        const token = localStorage.getItem("token");
        if (!token) {
            window.location.href = "/login";
            return [];
        }
        const response = await fetch('/initialInventory', {
            headers: { "Authorization": "Bearer " + token }
        });
        const data = await response.json();
        if (!response.ok) {
            if (response.status === 401) {
                localStorage.removeItem("token");
                window.location.href = "/login";
                return [];
            }
            throw new Error(data.error || "Could not load inventory");
        }
        if (!Array.isArray(data)) {
            throw new Error("The inventory response was not a list");
        }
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
    let inventory;
    try {
        inventory = await requestInventory();
    } catch (error) {
        const message = document.createElement("p");
        message.textContent = error.message;
        document.body.appendChild(message);
        return;
    }
    const deleted = JSON.parse(localStorage.getItem("deleted")) || [];
    inventory = inventory.filter(function(items){return !deleted.includes(items.id)
    })
    const savedFoods = JSON.parse(localStorage.getItem("foods")) || [];
    inventory.push(...savedFoods);
    initList(inventory,deleteItem,editItem)
}

Inventory();
document.body.appendChild(Navbar());