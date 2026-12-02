
const questions = [
    {
        question: "What does HTML stand for?",
        options: [
            "HyperText Markup Language",
            "HighText Machine Language",
            "HyperTool Multi Language",
            "Home Text Markup Language"
        ],
        answer: 0
    },

    {
        question: "Which tag creates a paragraph?",
        options: [
            "<h1>",
            "<p>",
            "<div>",
            "<img>"
        ],
        answer: 1
    },

    {
        question: "Which language styles a website?",
        options: [
            "Java",
            "Python",
            "CSS",
            "SQL"
        ],
        answer: 2
    },

    {
        question: "Which CSS property changes text color?",
        options: [
            "background",
            "font-size",
            "margin",
            "color"
        ],
        answer: 3
    },

    {
        question: "Which HTML tag creates a link?",
        options: [
            "<a>",
            "<p>",
            "<table>",
            "<section>"
        ],
        answer: 0
    }
];

const quizQuestions =
    document.getElementById("quizQuestions");

const submitButton =
    document.getElementById("submitQuiz");

const result =
    document.getElementById("quizResult");

const retryButton =
    document.getElementById("retryQuiz");

function displayQuiz() {

    quizQuestions.innerHTML = "";

    questions.forEach((q, index) => {

        let optionsHTML = "";

        q.options.forEach((option, optionIndex) => {

            optionsHTML += `
                <label class="answer-option">
                    <input
                        type="radio"
                        name="question${index}"
                        value="${optionIndex}"
                    >
                    ${option}
                </label>
            `;

        });

        quizQuestions.innerHTML += `
            <div class="question-card">
                <h3>${index + 1}. ${q.question}</h3>
                ${optionsHTML}
            </div>
        `;

    });

    result.innerHTML = "";
    result.style.display = "none";

    submitButton.style.display = "inline-block";
    retryButton.style.display = "none";
}

function calculateScore() {

    let score = 0;

    questions.forEach((q, index) => {

        const selected = document.querySelector(
            `input[name="question${index}"]:checked`
        );

        if (selected &&
            Number(selected.value) === q.answer) {

            score++;
        }

    });

    const percentage = Math.round(
        (score / questions.length) * 100
    );

    result.innerHTML = `
        <h2>Your Quiz Result</h2>
        <p>Correct answers: ${score} / ${questions.length}</p>
        <p>Your score: ${percentage}%</p>
        <p>${percentage >= 60 ?
            "Great work! Keep learning." :
            "Keep practicing. You can improve!"}
        </p>
    `;

    result.style.display = "block";

    submitButton.style.display = "none";
    retryButton.style.display = "inline-block";
}

submitButton.addEventListener(
    "click",
    calculateScore
);

retryButton.addEventListener(
    "click",
    displayQuiz
);

displayQuiz();
