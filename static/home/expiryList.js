import expiriyListItem from "./expiryItem.js";
async function getInventory() {
    const response = await fetch('/initialInventory');
    const data = await response.json();
    return data;
}

async function initList() {
    var inventory = await getInventory()
    const expiriyContainer = document.createElement("div");
    const expiriytext = document.createElement("div");
    expiriytext.className = "row"
    expiriytext.innerHTML = `
        <div class="col"><h2>About to expire</h2></div>
        <div class="col"><p class="aboutExpiry">About to expire</p></div>
    `
    expiriyContainer.appendChild(expiriytext)
    const expiriyList = document.createElement("div");
    expiriyList.className = "row";
    expiriyList.id = "expiriy List";
    //iterates through each item in the inventory and creates a inventory item that it then ad
    // ds to the list
    inventory.map(
        function(y){
            if (y.id < 4){
                const node = expiriyListItem(y.text,y.expiry);
                expiriyList.appendChild(node);
            }
            }
    )
    expiriyContainer.appendChild(expiriyList);
    return expiriyContainer
    
}
export default initList