async function getQuantityBinned() {
    const response = await fetch("/getWastedQuantity")
    const data = await response.json();
    console.log(data)
    return data
}
async function quantityBinned() {
    const data = await getQuantityBinned()
    const quantityContainer = document.createElement("div")
    quantityContainer.className ="col"
    const quantitylabel = document.createElement("h4")
    quantitylabel.textContent="Quantity Binned"
    const quantityText = document.createElement("p")
    quantityText.textContent= `${data["total"]}g`
    quantityContainer.appendChild(quantitylabel)
    quantityContainer.appendChild(quantityText)
    return quantityContainer
}

async function getQuantityEaten() {
    const response = await fetch("/getEatenQuantity")
    const data = await response.json();
    console.log(data)
    return data
}
async function quantityEaten() {
    const data = await getQuantityEaten()
    const quantityContainer = document.createElement("div")
    quantityContainer.className ="col"
    const quantitylabel = document.createElement("h4")
    quantitylabel.textContent="Quantity Eaten"
    const quantityText = document.createElement("p")
    quantityText.textContent= `${data["total"]}g`
    quantityContainer.appendChild(quantitylabel)
    quantityContainer.appendChild(quantityText)
    return quantityContainer
}

async function quantityBox() {
    const quantityContainer = document.createElement("div")
    quantityContainer.className = "row"
    const quantityBinnedBox = await quantityBinned()
    const quantityEatenBox = await quantityEaten()
    quantityContainer.appendChild(quantityBinnedBox)
    quantityContainer.appendChild(quantityEatenBox)
    document.body.appendChild(quantityContainer)
}
export default quantityBox