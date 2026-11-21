import Navbar from "../components/Navbar.js";
import initList from "../leaderboard/leaderboardList.js"

const heading = document.createElement("h2");
heading.textContent = "LeaderBoard";
document.body.appendChild(heading);

async function LeaderBoard (){
    async function requestLeaderboard() {
        const response = await fetch('/initialLeaderboard');
        const data = await response.json();
        return data;
    }
    async function allTime() {
        const response = await fetch('/initialLeaderboard');
        const data = await response.json();
        leaderboard = data
        clearList()
        initList(leaderboard)
    }
    async function monthly() {
        const response = await fetch('/weeklyLeaderboard');
        const data = await response.json();
        leaderboard = data
        clearList()
        initList(leaderboard)
    }
    async function daily() {
        const response = await fetch('/dailyLeaderboard');
        const data = await response.json();
        leaderboard = data
        clearList()
        initList(leaderboard)
    }
    async function clearList() {
        const podium = document.getElementById("podium");
        podium.remove();
        const List = document.getElementById("leaderboard List");
        List.remove();
    }
    var leaderboard =  await requestLeaderboard()
    const allTimeButton =document.createElement("button");
    allTimeButton.onclick = function(){allTime()};
    allTimeButton.textContent = "all Time"
    document.body.appendChild(allTimeButton)
    const monthlyButton =document.createElement("button");
    monthlyButton.onclick = function(){monthly()};
    monthlyButton.textContent = "monthly"
    document.body.appendChild(monthlyButton)
    const dailyButton =document.createElement("button");
    dailyButton.onclick = function(){daily()};
    dailyButton.textContent = "daily"
    document.body.appendChild(dailyButton)
    initList(leaderboard)
}
LeaderBoard();
document.body.appendChild(Navbar());