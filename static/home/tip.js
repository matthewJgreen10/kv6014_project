async function getTip() {
    const response = await fetch('/getTip');
    const data = await response.json();
    console.log(data)
    return data;
}
async function tipItem(){
    const tipContainer = document.createElement("div")
    tipContainer.className = "row"
    const tipTextContainer = document.createElement("div")
    tipTextContainer.className = "col"
    const tipHeading = document.createElement("h3")
    tipHeading.textContent = "Tip of the day"
    const tipData = await getTip()
    const tipText = document.createElement("p")
    tipText.textContent = tipData.message
    tipTextContainer.appendChild(tipHeading)
    tipTextContainer.appendChild(tipText)
    tipContainer.appendChild(tipTextContainer)
    return tipContainer;
};

export default tipItem