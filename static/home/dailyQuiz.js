import Navbar from "../components/Navbar.js";

const questionBank = [
  {
    question: "What does a 'use by' date tell you?",
    options: [
      "The food is at its best quality before this date",
      "The food must not be eaten after this safety date",
      "The food can be stored at room temperature",
      "The food should be frozen on this date",
    ],
    answer: 1,
    explanation: "A use-by date is about safety. Do not eat food after it, even if it looks or smells fine.",
  },
  {
    question: "What is a good first step before going food shopping?",
    options: [
      "Buy extra in case you need it",
      "Check what you already have and plan meals",
      "Replace everything in your fridge",
      "Shop without a list",
    ],
    answer: 1,
    explanation: "Checking your cupboards and fridge helps you plan meals around food you already own.",
  },
  {
    question: "When should you freeze food that you will not use before its use-by date?",
    options: [
      "After the use-by date",
      "Only when it starts to smell",
      "Before the use-by date",
      "Freezing never helps",
    ],
    answer: 2,
    explanation: "Freeze food before its use-by date and follow the package instructions for thawing and use.",
  },
  {
    question: "What is the safest way to store cooked leftovers?",
    options: [
      "Leave them on the counter overnight",
      "Cool and refrigerate them promptly in a covered container",
      "Keep them warm until the next day",
      "Put them uncovered next to raw meat",
    ],
    answer: 1,
    explanation: "Refrigerate leftovers promptly in a clean, covered container and follow local food-safety guidance.",
  },
  {
    question: "Which habit helps you use food before it expires?",
    options: [
      "Put newer groceries at the front",
      "Hide soon-to-expire food at the back",
      "Move older food to the front where you can see it",
      "Open every package when shopping",
    ],
    answer: 2,
    explanation: "Keeping older food visible makes it easier to remember to use it first.",
  },
  {
    question: "What can you do with extra bread before it goes stale?",
    options: [
      "Freeze it in portions",
      "Leave it open in a damp place",
      "Throw it away immediately",
      "Store it beside raw food",
    ],
    answer: 0,
    explanation: "Freezing bread in portions helps it last longer and lets you take out only what you need.",
  },
  {
    question: "What does a 'best before' date mainly refer to?",
    options: [
      "A quality date, rather than a strict safety deadline",
      "The date the food must be thrown away",
      "The last day food can be frozen",
      "The date the package was made",
    ],
    answer: 0,
    explanation: "Best-before dates concern quality. Check the food and packaging, and follow storage instructions.",
  },
  {
    question: "How can serving food help reduce waste?",
    options: [
      "Serve very large portions by default",
      "Start with smaller portions and offer seconds",
      "Keep food on the table all day",
      "Serve every leftover at once",
    ],
    answer: 1,
    explanation: "Smaller first portions help people take what they will eat, with seconds available if wanted.",
  },
  {
    question: "You have ripe bananas that you cannot eat today. What is a useful option?",
    options: [
      "Freeze them for smoothies or baking",
      "Leave them in direct sunlight",
      "Wash them and put them in a sealed wet bag",
      "Throw them away as soon as they soften",
    ],
    answer: 0,
    explanation: "Ripe bananas can be frozen for later smoothies or baking if they are still in good condition.",
  },
  {
    question: "Which is the best way to reduce food waste when shopping?",
    options: [
      "Buy the largest pack every time",
      "Plan meals and buy quantities you expect to use",
      "Ignore food you already have",
      "Shop while hungry without a list",
    ],
    answer: 1,
    explanation: "A meal plan and shopping list help avoid buying food you will not use.",
  },
  {
    question: "What should you do with unavoidable vegetable scraps?",
    options: [
      "Put them in a food container for later",
      "Compost them if local facilities allow",
      "Leave them in the fridge uncovered",
      "Mix them with new groceries",
    ],
    answer: 1,
    explanation: "Preventing and reusing food waste comes first; compost unavoidable scraps where facilities are available.",
  },
  {
    question: "What is a useful way to keep track of food in the freezer?",
    options: [
      "Remove all labels",
      "Label portions with the food name and date",
      "Freeze food in open containers",
      "Keep adding new food on top without checking",
    ],
    answer: 1,
    explanation: "Labels help you identify frozen food and use older portions in good time.",
  },
  {
    question: "How can you make leftovers easier to use later?",
    options: [
      "Keep them in one very large container",
      "Divide them into meal-sized portions",
      "Mix them with raw ingredients",
      "Store them without a lid",
    ],
    answer: 1,
    explanation: "Meal-sized portions are easier to chill, freeze, and reheat only as much as you need.",
  },
  {
    question: "What should you do if you are unsure whether food is spoiled?",
    options: [
      "Taste a large amount to check",
      "Ignore storage instructions",
      "Do not eat it if you think it may be unsafe",
      "Cook it for a few seconds",
    ],
    answer: 2,
    explanation: "Do not taste food to check safety. If you think it may be unsafe, discard it.",
  },
  {
    question: "Which fridge habit can help food last as expected?",
    options: [
      "Follow the storage instructions on the packaging",
      "Leave the fridge door open",
      "Store all food in the door",
      "Pack hot food tightly beside chilled food",
    ],
    answer: 0,
    explanation: "Follow the package storage instructions and keep your fridge at a safe temperature.",
  },
];

function getDailyQuestions() {
  const today = new Date();
  const dayNumber = Math.floor(
    Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) / 86400000
  );
  let seed = dayNumber >>> 0;
  const shuffled = [...questionBank];

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const swapIndex = seed % (index + 1);
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }

  return shuffled.slice(0, 5);
}

function dailyQuiz() {
  const questions = getDailyQuestions();
  const page = document.createElement("main");
  page.className = "daily-quiz-page";

  const backLink = document.createElement("a");
  backLink.className = "daily-quiz-back";
  backLink.href = "/home";
  backLink.textContent = "← Home";

  const title = document.createElement("h1");
  title.className = "daily-quiz-title";
  title.textContent = "Daily food-waste quiz";

  const intro = document.createElement("p");
  intro.className = "daily-quiz-intro";
  intro.textContent = "Answer five questions to test your food-saving knowledge. Each correct answer is worth 10 points.";

  const card = document.createElement("section");
  card.className = "daily-quiz-card";
  card.setAttribute("aria-label", "Daily food-waste quiz");

  const progressText = document.createElement("p");
  progressText.className = "daily-quiz-progress-text";
  const progressTrack = document.createElement("div");
  progressTrack.className = "daily-quiz-progress-track";
  progressTrack.setAttribute("role", "progressbar");
  progressTrack.setAttribute("aria-valuemin", "0");
  progressTrack.setAttribute("aria-valuemax", "5");
  progressTrack.setAttribute("aria-valuenow", "0");
  const progressBar = document.createElement("span");
  progressBar.className = "daily-quiz-progress-bar";
  progressTrack.appendChild(progressBar);

  const questionTitle = document.createElement("h2");
  questionTitle.className = "daily-quiz-question";
  const choices = document.createElement("div");
  choices.className = "daily-quiz-choices";
  const feedback = document.createElement("p");
  feedback.className = "daily-quiz-feedback";
  feedback.setAttribute("role", "status");
  const nextButton = document.createElement("button");
  nextButton.className = "daily-quiz-next";
  nextButton.type = "button";
  nextButton.hidden = true;

  card.append(progressText, progressTrack, questionTitle, choices, feedback, nextButton);
  page.append(backLink, title, intro, card);
  document.body.append(page, Navbar());

  let questionIndex = 0;
  let score = 0;
  let answered = false;

  function showResult() {
    card.replaceChildren();
    card.classList.add("daily-quiz-result");

    const resultLabel = document.createElement("p");
    resultLabel.className = "daily-quiz-result-label";
    resultLabel.textContent = "Today's quiz complete";
    const resultScore = document.createElement("h2");
    resultScore.className = "daily-quiz-result-score";
    resultScore.textContent = `${score} / 50 points`;
    const resultMessage = document.createElement("p");
    resultMessage.className = "daily-quiz-result-message";
    resultMessage.textContent = score === 50
      ? "Perfect score! You know your food-saving facts."
      : score >= 30
        ? "Nice work! A few small habits can make a big difference."
        : "Good effort! Keep learning ways to make food go further.";
    const resultNote = document.createElement("p");
    resultNote.className = "daily-quiz-result-note";
    resultNote.textContent = "This score is for today's quiz and is not added to your leaderboard.";
    const homeLink = document.createElement("a");
    homeLink.className = "daily-quiz-next";
    homeLink.href = "/home";
    homeLink.textContent = "Back to home";
    card.append(resultLabel, resultScore, resultMessage, resultNote, homeLink);
  }

  function showQuestion() {
    if (questionIndex >= questions.length) {
      showResult();
      return;
    }

    answered = false;
    feedback.textContent = "";
    feedback.className = "daily-quiz-feedback";
    nextButton.hidden = true;
    const currentQuestion = questions[questionIndex];
    progressText.textContent = `Question ${questionIndex + 1} of ${questions.length}`;
    progressTrack.setAttribute("aria-valuenow", String(questionIndex + 1));
    progressBar.style.width = `${((questionIndex + 1) / questions.length) * 100}%`;
    questionTitle.textContent = currentQuestion.question;
    choices.replaceChildren();

    currentQuestion.options.forEach((option, optionIndex) => {
      const choice = document.createElement("button");
      choice.className = "daily-quiz-choice";
      choice.type = "button";
      choice.textContent = option;
      choice.addEventListener("click", () => {
        if (answered) return;
        answered = true;
        const isCorrect = optionIndex === currentQuestion.answer;
        if (isCorrect) score += 10;

        Array.from(choices.children).forEach((choiceButton, buttonIndex) => {
          choiceButton.disabled = true;
          if (buttonIndex === currentQuestion.answer) {
            choiceButton.classList.add("correct");
          } else if (buttonIndex === optionIndex) {
            choiceButton.classList.add("incorrect");
          }
        });

        feedback.classList.add(isCorrect ? "correct" : "incorrect");
        feedback.textContent = isCorrect
          ? `Correct! +10 points. ${currentQuestion.explanation}`
          : `Not quite. ${currentQuestion.options[currentQuestion.answer]} ${currentQuestion.explanation}`;
        nextButton.textContent = questionIndex === questions.length - 1
          ? "See my score"
          : "Next question";
        nextButton.hidden = false;
      });
      choices.appendChild(choice);
    });
  }

  nextButton.addEventListener("click", () => {
    questionIndex += 1;
    showQuestion();
  });

  showQuestion();
}

dailyQuiz();
