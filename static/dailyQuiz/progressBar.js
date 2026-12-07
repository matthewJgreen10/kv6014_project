function progressBarItem(questionNumber){
    const progressBarContainer = document.createElement("div")
    progressBarContainer.id="ProgressBar"
    const titleContainer = document.createElement("div")
    titleContainer.className = "row"
    titleContainer.innerHTML =`
    <div class="col">
    <img src="static/image/apple.png"></img>
    </div>
    <div class="col">
    <h1>Daily Recap</h1>
    </div>
    <div class="col">
    <p>+10pts each</p>
    </div>
    `
    progressBarContainer.appendChild(titleContainer)
    const progressBar = document.createElement("img")
    switch (questionNumber){
        case 1:
            progressBar.src ="static/image/progressBar/one.png"
            break;
        case 2:
            progressBar.src ="static/image/progressBar/two.png"
            break;
        case 3:
            progressBar.src ="static/image/progressBar/three.png"
            break;
        case 4:
            progressBar.src ="static/image/progressBar/four.png"
            break;
    }
    progressBarContainer.appendChild(progressBar)
    const progressText = document.createElement("p")
    progressText.textContent= `Question ${questionNumber} out of 5 - based on your fridge`
    progressBarContainer.appendChild(progressText)
    return progressBarContainer
}
export default progressBarItem