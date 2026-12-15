import LeaderBoard from "../leaderboard/leaderboard.js"
import Navbar from "../components/Navbar.js";
import addGraph from "../components/Graph.js";
import eatenBinnedItem from "./eatenBinnedItem.js";
import quantityBox from "./quantity.js";
import createTopThreeContainer from "./topThree.js";


await eatenBinnedItem()
await quantityBox()
const graphHeader = document.createElement("h2")
graphHeader.textContent = "Food waste this week"
document.body.appendChild(graphHeader)
await addGraph()
await createTopThreeContainer()
await LeaderBoard()
document.body.appendChild(Navbar());