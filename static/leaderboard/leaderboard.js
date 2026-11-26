import Navbar from "../components/Navbar.js";
import initList from "../leaderboard/leaderboardList.js"

const heading = document.createElement("h2");
heading.textContent = "LeaderBoard";
heading.style= "text-align: center"
document.body.appendChild(heading);

async function LeaderBoard (){
    async function requestLeaderboard() {
        const response = await fetch('/initialLeaderboard');
        const data = await response.json();
        console.log(data)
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
        const response = await fetch('/monthlyLeaderboard');
        const data = await response.json();
        leaderboard = data
        clearList()
        initList(leaderboard)
    }
    async function weekly() {
        const response = await fetch('/weeklyLeaderboard');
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
    const buttonContainer = document.createElement("div")
    buttonContainer.className ="row justify-content-center "
    const allTimeButton =document.createElement("button");
    allTimeButton.onclick = function(){allTime()};
    allTimeButton.textContent = "all Time"
    buttonContainer.appendChild(allTimeButton)
    const monthlyButton =document.createElement("button");
    monthlyButton.onclick = function(){monthly()};
    monthlyButton.textContent = "monthly"
    buttonContainer.appendChild(monthlyButton)
    const weeklyButton =document.createElement("button");
    weeklyButton.onclick = function(){weekly()};
    weeklyButton.textContent = "weekly"
    buttonContainer.appendChild(weeklyButton)
    document.body.appendChild(buttonContainer)
    initList(leaderboard)
}
LeaderBoard();
document.body.appendChild(Navbar());