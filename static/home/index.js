import Navbar from "../components/Navbar.js";
import tipItem from "./tip.js";
import initList from "./expiryList.js";
import recapItem from "./dailyRecapItem.js";

async function requestGraph() {
        const response = await fetch('/generateWeeklyGraphHome');
        const data = await response.json();
    }

;

document.body.appendChild(Navbar());
document.body.appendChild(await recapItem());
try {
    document.body.appendChild(await initList());
} catch (error) {
    const message = document.createElement("p");
    message.textContent = `Could not load expiry list: ${error.message}`;
    document.body.appendChild(message);
}
await requestGraph()
const imageContainer = document.createElement("div")
const plot= document.createElement("img")
plot.src = "static/image/plot.png"
plot.className = "plotImage"
imageContainer.appendChild(plot)
document.body.appendChild(imageContainer);
document.body.appendChild(await tipItem());