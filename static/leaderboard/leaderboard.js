import Navbar from "../components/Navbar.js";
import initList from "./leaderboardList.js";

const page = document.createElement("main");
page.className = "leaderboard-page";

const heading = document.createElement("h1");
heading.className = "leaderboard-title";
heading.textContent = "Leaderboard";

const subtitle = document.createElement("p");
subtitle.className = "leaderboard-subtitle";
subtitle.textContent = "See who's making the biggest difference";

const periodControls = document.createElement("div");
periodControls.className = "leaderboard-period";
periodControls.setAttribute("role", "group");
periodControls.setAttribute("aria-label", "Leaderboard time period");

const feedback = document.createElement("p");
feedback.className = "leaderboard-feedback";
feedback.setAttribute("role", "status");

page.append(heading, subtitle, periodControls, feedback);
document.body.appendChild(page);

function clearLeaderboard() {
    page.querySelector("#podium")?.remove();
    page.querySelector("#leaderboard-list")?.remove();
    page.querySelector(".leaderboard-empty")?.remove();
}

async function loadLeaderboard(endpoint, selectedButton) {
    periodControls.querySelectorAll("button").forEach((button) => {
        const isSelected = button === selectedButton;
        button.classList.toggle("active", isSelected);
        button.setAttribute("aria-pressed", String(isSelected));
    });
    feedback.textContent = "Loading leaderboard…";
    const token = localStorage.getItem("token");
    if (!token) {
        window.location.href = "/login";
        return;
    }

    try {
        const response = await fetch(endpoint, {
            headers: { "Authorization": `Bearer ${token}` },
        });
        const data = await response.json();
        if (response.status === 401) {
            localStorage.removeItem("token");
            window.location.href = "/login";
            return;
        }
        if (!response.ok) {
            throw new Error(data.error || "Could not load leaderboard");
        }
        if (!Array.isArray(data)) {
            throw new Error("Leaderboard response was not a list");
        }

        clearLeaderboard();
        feedback.textContent = "";
        if (data.length === 0) {
            const emptyMessage = document.createElement("p");
            emptyMessage.className = "leaderboard-empty";
            emptyMessage.textContent = "No leaderboard scores for this period yet.";
            page.appendChild(emptyMessage);
            return;
        }
        initList(data, page);
    } catch (error) {
        clearLeaderboard();
        console.error("Could not load leaderboard:", error);
        feedback.textContent = error instanceof Error && error.message
            ? error.message
            : "The leaderboard couldn't be loaded. Please try again.";
    }
}

const periods = [
    { label: "All time", endpoint: "/initialLeaderboard" },
    { label: "This month", endpoint: "/monthlyLeaderboard" },
    { label: "This week", endpoint: "/weeklyLeaderboard" },
];

periods.forEach((period, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "leaderboard-period-button";
    button.textContent = period.label;
    button.onclick = () => loadLeaderboard(period.endpoint, button);
    periodControls.appendChild(button);
    if (index === 0) {
        loadLeaderboard(period.endpoint, button);
    }
});

document.body.appendChild(Navbar());
