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
    function one(){
    currentAnswer = 1
    }
    function two(){
    currentAnswer = 2
    }
    function three(){
    currentAnswer = 3
    }
    function four(){
    currentAnswer = 4
    }
    async function submitAnswer() {
        currentQuestion += 1
        if (currentQuestion >5){
            location.href="/home"
        } else {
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
    let currentQuestion = 1
    let currentAnswer = -1
    document.body.appendChild(progressBarItem(currentQuestion))
    let questionData = await getQuestions()
    document.body.appendChild(quizForm(questionData[currentQuestion-1].options,
        questionData[currentQuestion-1].question_text,
        one,two,three,four,submitAnswer))
}

init()