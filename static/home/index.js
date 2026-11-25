import Navbar from "../components/Navbar.js";
import tipItem from "./tip.js";
import initList from "./expiryList.js";

async function requestGraph() {
        const response = await fetch('/generateWeeklyGraphHome');
        const data = await response.json();
    }

const paragraph = document.createElement("p");
paragraph.textContent = "Hello, I was added with JavaScript!";
document.body.appendChild(paragraph);
document.body.appendChild(await initList());
await requestGraph()
const plot= document.createElement("img")
plot.src = "static/image/plot.png"
document.body.appendChild(plot)
document.body.appendChild(await tipItem());
document.body.appendChild(Navbar());