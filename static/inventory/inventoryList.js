import InventoryItem from "./InventoryItem.js";

function initList(inventory,deleteItem,editItem){
    if (!Array.isArray(inventory)) {
        return;
    }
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
    function editListItem(id,text,expiry){
        const element = document.getElementById(id);
        element.replaceWith(InventoryItem( id,text,expiry,eatenFunction,binnedFunction,editFunction));
    };
    async function editFunction(id){
        var editModal = document.getElementById("editModal");
        editModal.style.display = "block";
        const saveChanges = document.getElementById("saveChanges")
        saveChanges.onclick=(function(){
            editItem(id,"text","expiry")
            modal.style.display = "none";
        })
        const markEaten = document.getElementById("markEaten")
        markEaten.onclick=(function(){
            eatenFunction(id)
            modal.style.display = "none";
        })
        const markBinned = document.getElementById("markBinned")
        markBinned.onclick=(function(){
            binnedFunction(id)
            modal.style.display = "none";
        })
    };
    //add modal for edit function
    const modal = document.createElement("div");
    modal.className = "modal";
    modal.id = "editModal";
    modal.innerHTML =`
                        <div class="modal-content">
                            <span class="close" id = "closeEdit">&times;</span>
                            <h3>Edit Item</h3>
                            <form action="/editInventoryItem" method="post">
                                <label for="fnameForm">Food Name:</label><br>
                                <input type="text" id="fnameForm" name="fnameForm"><br>
                                <label for="expiryform">Expiry Date:</label><br>
                                <input type="text" id="expiryform" name="expiryform">
                                <button id="saveChanges" type="submit">Save Changes</button>
                            </form>
                            <button id="markEaten">Mark Eaten</button>
                            <button id="markBinned">Mark Binned</button>
                        </div>`;
    const modalContent = document.createElement("div")
    modalContent.className ="modal-content"
    modal.appendChild(modalContent)
    document.body.appendChild(modal);
    //closes modal when span is pressed
    const span = document.getElementById("closeEdit")
    span.onclick=(function(){
        modal.style.display = "none";
    })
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
            node.appendChild(InventoryItem( y.id,y.text,y.expiry,eatenFunction,binnedFunction,editFunction));
            document.getElementById("inventory List").appendChild(node);
        }
    )
};

export default initList