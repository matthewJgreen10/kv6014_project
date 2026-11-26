async function getTip() {
    const response = await fetch('/getTip');
    const data = await response.json();
    return data;
}
async function tipItem(){
    const tipContainer = document.createElement("div")
    tipContainer.className = "row"
    const tipimageContainer = document.createElement("div")
    tipimageContainer.className = "col-sm-1"
    const tipImage = document.createElement("img")
    tipImage.src = "static/image/lightbulb.png"
    tipimageContainer.appendChild(tipImage)
    tipContainer.appendChild(tipimageContainer)
    const tipTextContainer = document.createElement("div")
    tipTextContainer.className = "col-sm-8"
    const tipHeading = document.createElement("h3")
    tipHeading.textContent = "Tip of the day"
    const tipData = await getTip()
    const tipText = document.createElement("p")
    tipText.textContent = tipData.message
    tipTextContainer.appendChild(tipHeading)
    tipTextContainer.appendChild(tipText)
    tipContainer.appendChild(tipTextContainer)
    const tipStyleContainer = document.createElement("div")
    tipStyleContainer.className="tip"
    tipStyleContainer.appendChild(tipContainer)
    return tipStyleContainer;
};

export default tipItem