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
    var leaderboard =  await requestLeaderboard()
    initList(leaderboard)
}
LeaderBoard();
document.body.appendChild(Navbar());