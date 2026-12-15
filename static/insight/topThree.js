async function getMostEaten() {
    const response = await fetch("/getMostEaten")
    const data = await response.json();
    console.log(data)
    return data
}
async function getMostEatenContainer() {
    const outerContainer = document.createElement("div")
    outerContainer.className = "analyticsContainer"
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
    const eatenLabel = document.createElement("h4")
    eatenLabel.textContent ="Your Most Eaten"
    outerContainer.appendChild(eatenLabel)
    outerContainer.appendChild(mostEatenContainer)
    return outerContainer
}

async function getMostBinned() {
    const response = await fetch("/getMostBinned")
    const data = await response.json();
    console.log(data)
    return data
}
async function getMostBinnedContainer() {
    const data = await getMostBinned()
    const outerContainer = document.createElement("div")
    outerContainer.className = "analyticsContainer"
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
    const eatenLabel = document.createElement("h4")
    eatenLabel.textContent ="Your Most Binned"
    outerContainer.appendChild(eatenLabel)
    outerContainer.appendChild(getMostBinnedContainer)
    return outerContainer
}

async function createTopThreeContainer() {
    const topThreeContainer = document.createElement("div")
    topThreeContainer.className ="row"
    const left = document.createElement("div")
    left.className ="col"
    left.appendChild(await getMostEatenContainer())
    const right = document.createElement("div")
    right.appendChild(await getMostBinnedContainer())
    right.className ="col"
    topThreeContainer.appendChild(left)
    topThreeContainer.appendChild(right)
    document.body.appendChild(topThreeContainer)
}

export default createTopThreeContainer