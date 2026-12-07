function dailyQuizReroute(){
    location.href="/dailyQuestions"
}
function recapItem(){
    const recapStyleContainer = document.createElement("div")
    recapStyleContainer.className="dailyRecapItem"
    const recapRowContainer = document.createElement("div")
    recapRowContainer.className ="row"
    const recapImageContainer = document.createElement("div")
    recapImageContainer.className ="col"
    const recapImage = document.createElement("img")
    recapImage.src = "/static/image/DailyQuizQuestionmark.png"
    recapImageContainer.appendChild(recapImage)
    recapRowContainer.appendChild(recapImageContainer)
    const recapTextContainer = document.createElement("div")
    recapTextContainer.className ="col"
    const recapHeading = document.createElement("h3")
    recapHeading.textContent = "Daily Quiz Ready"
    recapTextContainer.appendChild(recapHeading)
    const recapText = document.createElement("p")
    recapText.textContent = "Take today's 5-question food-waste quiz and score up to 50 points."
    recapTextContainer.appendChild(recapText)
    recapRowContainer.appendChild(recapTextContainer)
    const recapButtonContainer = document.createElement("div")
    recapButtonContainer.className ="col"
    const recapButton = document.createElement("button")
    recapButton.textContent = "Start quiz"
    recapButton.onclick = dailyQuizReroute
    recapButtonContainer.appendChild(recapButton)
    recapRowContainer.appendChild(recapButtonContainer)
    recapStyleContainer.appendChild(recapRowContainer)
    return recapStyleContainer
}
export default recapItem