async function getEatenBinnedCount() {
    const response = await fetch("/getEatenBinnedCount")
    const data = await response.json();
    return data
}
async function eatenBinnedBarSrc(percentage,eatenBinnedbar) {
    eatenBinnedbar.src ="static/image/eatenBar/five.png"
    if (percentage <1){
        eatenBinnedbar.src ="static/image/eatenBar/four.png"
    }
    if (percentage <0.75){
        eatenBinnedbar.src ="static/image/eatenBar/three.png"
    }
    if (percentage <0.5){
        eatenBinnedbar.src ="static/image/eatenBar/two.png"
    }
    if (percentage <0.25){
        eatenBinnedbar.src ="static/image/eatenBar/one.png"
    }

}
async function eatenBinnedItem() {
    const data = await getEatenBinnedCount()
    const percentage = (data["eaten"]/(data["eaten"]+data["binned"]))
    const eatenBinnedContainer = document.createElement("div")
    eatenBinnedContainer.className ="analyticsContainer"
    const headingRowContainer = document.createElement("div")
    headingRowContainer.className ="row"
    const headingContainer = document.createElement("div")
    headingContainer.className ="col"
    const eatenBinnedHeading = document.createElement("h3")
    eatenBinnedHeading.textContent ="Eaten vs Binned"
    headingContainer.appendChild(eatenBinnedHeading)
    const percentageContainer = document.createElement("div")
    percentageContainer.className ="col"
    const percentageText = document.createElement("p")
    percentageContainer.className= "text-end"
    percentageText.textContent = `${Math.trunc(percentage*100)}% eaten`
    percentageContainer.appendChild(percentageText)
    headingRowContainer.appendChild(headingContainer)
    headingRowContainer.appendChild(percentageContainer)
    eatenBinnedContainer.appendChild(headingRowContainer)
    const eatenBinnedRow =document.createElement("div")
    eatenBinnedRow.className = "row"
    const eatenCol =document.createElement("div")
    eatenCol.className = "col"
    const eatenText =document.createElement("p")
    eatenText.textContent = `${data["eaten"]} Items Eaten`
    eatenCol.appendChild(eatenText)
    eatenBinnedRow.appendChild(eatenCol)
    const binnedCol =document.createElement("div")
    binnedCol.className = "text-end"
    const binnedText =document.createElement("p")
    binnedText.textContent = `${data["binned"]} Items binned`
    binnedCol.appendChild(binnedText)
    eatenBinnedRow.appendChild(binnedCol)
    eatenBinnedContainer.appendChild(eatenBinnedRow)
    const eatenBinnedbar = document.createElement("img")
    eatenBinnedBarSrc(percentage,eatenBinnedbar)
    eatenBinnedContainer.appendChild(eatenBinnedbar)
    document.body.appendChild(eatenBinnedContainer)
}
export default eatenBinnedItem