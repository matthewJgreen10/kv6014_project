import LeaderBoard from "../leaderboard/leaderboard.js"
import Navbar from "../components/Navbar.js";
import addGraph from "../components/Graph.js";
import eatenBinnedItem from "./eatenBinnedItem.js";



const graphHeader = document.createElement("h2")
graphHeader.textContent = "Food waste this week"
document.body.appendChild(graphHeader)
await addGraph()
await eatenBinnedItem()
await LeaderBoard()
document.body.appendChild(Navbar());