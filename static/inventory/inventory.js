import Navbar from "../components/Navbar.js";
import initList from "../inventory/inventoryList.js"

const heading = document.createElement("h1");
heading.textContent = "My Fridge";
document.body.appendChild(heading);

function Inventory (){
    var x = [{id:0,text:"test",expiry:"1 day to go"}];
    x = [...x,{id:1,text: "hello",expiry:"2 days to go"}]
    initList(x)
}
Inventory();
document.body.appendChild(Navbar());