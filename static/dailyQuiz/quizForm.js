
function quizForm(options,questionText,one,two,three,four,submitAnswer){
    const form = document.createElement("form");
    form.id = "answers"
    const question = document.createElement("h2");
    question.textContent=questionText
    form.appendChild(question)
    const list = document.createElement("ul");
    list.className = "quizQuestions";
    list.id = "Quiz Questions";
    form.appendChild(list);
    Object.entries(options).forEach(function(y){
        const answer = document.createElement("li");
        const answerButton = document.createElement("div");
        answerButton.className ="answerButton_off"
        answerButton.type = "button";
        answerButton.textContent = y[1]
        switch (y[0]){
            case "one":
                answerButton.id="one"
                answerButton.onclick = function(){one()}
                break;
            case "two":
                answerButton.id="two"
                answerButton.onclick = function(){two()}
                break;
            case "three":
                answerButton.id="three"
                answerButton.onclick = function(){three()}
                break;
            case "four":
                answerButton.id="four"
                answerButton.onclick = function(){four()}
                break;
        }
        answer.appendChild(answerButton)
        list.appendChild(answer)
    })
    const submit = document.createElement("input");
    submit.type="submit"
    submit.value ="submit"
    form.addEventListener("submit",async function(){
        event.preventDefault();
        await submitAnswer()
    })
    form.appendChild(submit)
    return form
}

export default quizForm