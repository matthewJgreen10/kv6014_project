import Navbar from "../components/Navbar.js";
import tipItem from "./tip.js";
import initList from "./expiryList.js";
import recapItem from "./dailyRecapItem.js";
import initFoodChat from "./foodChat.js";
import initNotifications from "./notifications.js";
import addGraph from "../components/Graph.js";


async function requestGraph(options={}) {
    const token = localStorage.getItem("token");
        if (!token) {
            window.location.href = "/login";
            throw new Error("Please log in to access your inventory");
        }

        const headers = {
            ...options.headers,
            "Authorization": "Bearer " + token
        };
        if (options.body) {
        headers["Content-Type"] = "application/json";
        }
        const response = await fetch('/generateWeeklyGraphHome', { ...options, headers });
        const data = await response.json();
    }

;


const homeHeader = document.createElement("header");
homeHeader.className = "homeHeader";
homeHeader.innerHTML = `
    <div class="homeHeaderActions">
        <div class="notification-widget">
            <button class="notificationButton" type="button" aria-label="Notifications" aria-expanded="false">
                <img src="/static/image/lightbulb.png" alt="">
            </button>
        </div>
        <button class="profileButton" type="button" aria-label="Profile" onclick="location.href='/settings'">OA</button>
    </div>
`;
document.body.append(homeHeader)
initNotifications(homeHeader.querySelector(".notificationButton"));

document.body.appendChild(await recapItem());
try {
    document.body.appendChild(await initList());
} catch (error) {
    const message = document.createElement("p");
    message.textContent = `Could not load expiry list: ${error.message}`;
    document.body.appendChild(message);
}
const graphHeaderContainer = document.createElement("div")
graphHeaderContainer.className = "row"
const graphHeaderCol = document.createElement("div")
graphHeaderCol.className = "col"
const graphHeader = document.createElement("h2")
graphHeader.textContent = "Food waste this week"
graphHeaderCol.appendChild(graphHeader)
graphHeaderContainer.appendChild(graphHeaderCol)
const analyticsCol = document.createElement("div")
analyticsCol.className = "col"
const analyticHeader = document.createElement("p")
analyticHeader.textContent = "analytics"
analyticsCol.appendChild(analyticHeader)
graphHeaderContainer.appendChild(analyticsCol)
document.body.appendChild(graphHeaderContainer)
await addGraph()
document.body.appendChild(await tipItem());
document.body.appendChild(initFoodChat());
document.body.appendChild(Navbar());