import LeaderBoard from "../leaderboard/leaderboard.js"
import Navbar from "../components/Navbar.js";
import addGraph from "../components/Graph.js";
import eatenBinnedItem from "./eatenBinnedItem.js";
import quantityBox from "./quantity.js";

async function getMostEaten() {
    const response = await fetch("/getMostEaten")
    const data = await response.json();
    console.log(data)
    return data
}
async function getMostEatenContainer() {
    const data = await getMostEaten()
    const mostEatenContainer = document.createElement("div")
    mostEatenContainer.className ="row"
    const firstText = document.createElement("p")
    firstText.textContent =`${data[1]} . `
    const secondText = document.createElement("p")
    secondText.textContent =`${data[2]} . `
    const thirdText = document.createElement("p")
    thirdText.textContent =data[3]
    mostEatenContainer.appendChild(firstText)
    mostEatenContainer.appendChild(secondText)
    mostEatenContainer.appendChild(thirdText)
    return mostEatenContainer
}

async function getMostBinned() {
    const response = await fetch("/getMostBinned")
    const data = await response.json();
    console.log(data)
    return data
}
async function getMostBinnedContainer() {
    const data = await getMostBinned()
    const getMostBinnedContainer = document.createElement("div")
    getMostBinnedContainer.className ="row"
    const firstText = document.createElement("p")
    firstText.textContent =`${data[1]} . `
    const secondText = document.createElement("p")
    secondText.textContent =`${data[2]} . `
    const thirdText = document.createElement("p")
    thirdText.textContent =data[3]
    getMostBinnedContainer.appendChild(firstText)
    getMostBinnedContainer.appendChild(secondText)
    getMostBinnedContainer.appendChild(thirdText)
    return getMostBinnedContainer
}

async function createTopThreeContainer() {
    const topThreeContainer = document.createElement("div")
    topThreeContainer.className ="row"
    const left = document.createElement("div")
    left.className ="col"
    const eatenLabel = document.createElement("h4")
    eatenLabel.textContent ="eaten"
    left.appendChild(eatenLabel)
    left.appendChild(await getMostEatenContainer())
    const right = document.createElement("div")
    const binnedLabel = document.createElement("h4")
    binnedLabel.textContent ="binned"
    right.appendChild(binnedLabel)
    right.appendChild(await getMostBinnedContainer())
    right.className ="col"
    topThreeContainer.appendChild(left)
    topThreeContainer.appendChild(right)
    document.body.appendChild(topThreeContainer)
}

const graphHeader = document.createElement("h2")
graphHeader.textContent = "Food waste this week"
document.body.appendChild(graphHeader)
await addGraph()
await eatenBinnedItem()
await quantityBox()
await createTopThreeContainer()
await LeaderBoard()
document.body.appendChild(Navbar());