import progressBarItem from "./progressBar.js"
import quizForm from "./quizForm.js";


async function getQuestions() {
    console.log("data")
    const response = await fetch('/dailyQuiz');
    const data = await response.json();
    console.log(data)
    return data;
}

async function init() {
    function reset_buttons(){
        const one = document.getElementById("one")
        one.className = "answerButton_off"
        const two = document.getElementById("two")
        two.className = "answerButton_off"
        const three = document.getElementById("three")
        three.className = "answerButton_off"
        const four = document.getElementById("four")
        four.className = "answerButton_off"
    }
    function turn_on(id){
        const button = document.getElementById(id)
        button.className = "answerButton_on"
    }
    function one(){
    currentAnswer = 1
    reset_buttons()
    turn_on("one")
    }
    function two(){
    currentAnswer = 2
    reset_buttons()
    turn_on("two")
    }
    function three(){
    currentAnswer = 3
    reset_buttons()
    turn_on("three")
    }
    function four(){
    currentAnswer = 4
    reset_buttons()
    turn_on("four")
    }
    async function submitAnswer() {
        if (currentAnswer > -1){
            //send data to back end
            fetch('/submitQuiz', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    question_id: 1,
                    answer: 2
                })
            });
            currentQuestion += 1
            if (currentQuestion >5){
                location.href="/home"
            } else {
                //render front end
                const progressBar = document.getElementById("ProgressBar")
                progressBar.remove()
                document.body.appendChild(progressBarItem(currentQuestion))
                const answers = document.getElementById("answers")
                answers.remove()
                document.body.appendChild(quizForm(questionData[currentQuestion-1].options,
            questionData[currentQuestion-1].question_text,
            one,two,three,four,submitAnswer))
            }
        }
    }
    let currentQuestion = 1
    let currentAnswer = -1
    document.body.appendChild(progressBarItem(currentQuestion))
    let questionData = await getQuestions()
    console.log(questionData[currentQuestion-1])
    document.body.appendChild(quizForm(questionData[currentQuestion-1].options,
        questionData[currentQuestion-1].question_text,
        one,two,three,four,submitAnswer))
}

init()