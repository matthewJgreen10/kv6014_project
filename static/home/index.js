import Navbar from "../components/Navbar.js";
import tipItem from "./tip.js";
import initList from "./expiryList.js";
import recapItem from "./dailyRecapItem.js";
import initFoodChat from "./foodChat.js";
import initNotifications from "./notifications.js";

const homeHeader = document.createElement("header");
homeHeader.className = "homeHeader";
homeHeader.innerHTML = `
    <div>
        <h1>Hi Ossama</h1>
        <p>Let's reduce food waste today</p>
    </div>
    <div class="homeHeaderActions">
        <div class="notification-widget">
            <button class="notificationButton" type="button" aria-label="Notifications" aria-expanded="false">
                <img src="/static/image/lightbulb.png" alt="">
            </button>
        </div>
        <button class="profileButton" type="button" aria-label="Profile" onclick="location.href='/settings'">OA</button>
    </div>
`;
initNotifications(homeHeader.querySelector(".notificationButton"));

async function requestGraph() {
    const token = localStorage.getItem("token");
    if (!token) {
        window.location.href = "/login";
        throw new Error("Please log in to view your chart");
    }

    const response = await fetch('/generateWeeklyGraphHome', {
        headers: { "Authorization": "Bearer " + token }
    });
    const data = await response.json();
    if (!response.ok) {
        if (response.status === 401) {
            localStorage.removeItem("token");
            window.location.href = "/login";
        }
        throw new Error(data.error || "Could not load the weekly chart");
    }
    if (
        data.success !== true ||
        !Array.isArray(data.days) ||
        !Array.isArray(data.quantities) ||
        data.days.length !== 7 ||
        data.quantities.length !== 7 ||
        data.quantities.some((value) => !Number.isFinite(Number(value)) || Number(value) < 0)
    ) {
        throw new Error("The weekly chart response is invalid");
    }
    return data;
}

document.body.appendChild(homeHeader);
document.body.appendChild(Navbar());
document.body.appendChild(await recapItem());
try {
    document.body.appendChild(await initList());
} catch (error) {
    const message = document.createElement("p");
    message.textContent = `Could not load expiry list: ${error.message}`;
    document.body.appendChild(message);
}
const chartCard = document.createElement("section");
chartCard.className = "weekly-chart-card";
const chartHeading = document.createElement("div");
chartHeading.className = "weekly-chart-heading";
const chartTitle = document.createElement("h2");
chartTitle.textContent = "Waste by weekday";
const chartCaption = document.createElement("p");
chartCaption.textContent = "Your recorded amounts for each day";
chartHeading.append(chartTitle, chartCaption);
const chartStatus = document.createElement("p");
chartStatus.className = "weekly-chart-status";
chartStatus.setAttribute("role", "status");
chartStatus.textContent = "Loading chart...";
chartCard.append(chartHeading, chartStatus);
document.body.appendChild(chartCard);

try {
    const data = await requestGraph();
    const plot = document.createElement("div");
    plot.className = "weekly-chart-plot";
    plot.setAttribute("role", "img");
    plot.setAttribute("aria-label", "Food waste by weekday: " +
        data.days.map((day, index) => `${day}: ${data.quantities[index]}`).join(", "));
    const maxValue = Math.max(...data.quantities.map(Number), 0);

    if (maxValue === 0) {
        chartStatus.textContent = "No food waste has been recorded yet.";
        chartStatus.classList.add("weekly-chart-empty");
    } else {
        data.days.forEach((day, index) => {
            const quantity = Number(data.quantities[index]);
            const barHeight = Math.max(quantity > 0 ? 6 : 4, quantity / maxValue * 96);
            const column = document.createElement("div");
            column.className = "weekly-chart-column";

            const bar = document.createElement("span");
            bar.className = `weekly-chart-bar${quantity === maxValue ? " peak" : ""}`;
            bar.style.height = `${barHeight}px`;

            if (quantity > 0) {
                const value = document.createElement("span");
                value.className = "weekly-chart-value";
                value.textContent = new Intl.NumberFormat(undefined, {
                    maximumFractionDigits: 2
                }).format(quantity);
                value.style.bottom = `${barHeight + 23}px`;
                column.appendChild(value);
            }

            const dayLabel = document.createElement("span");
            dayLabel.className = "weekly-chart-day";
            dayLabel.textContent = day;
            column.append(bar, dayLabel);
            plot.appendChild(column);
        });

        chartStatus.remove();
        chartCard.appendChild(plot);
    }
} catch (error) {
    console.error("Could not load the weekly chart:", error);
    chartStatus.textContent = error.message || "Your chart is temporarily unavailable.";
}

document.body.appendChild(await tipItem());
document.body.appendChild(initFoodChat());