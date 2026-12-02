
const lessons = [
    {
        title: "Introduction to HTML",
        content: "HTML stands for HyperText Markup Language. It is used to structure web pages."
    },
    {
        title: "HTML Structure",
        content: "An HTML document contains elements such as html, head, title and body."
    },
    {
        title: "Introduction to CSS",
        content: "CSS stands for Cascading Style Sheets. It controls the appearance of web pages."
    },
    {
        title: "Practice",
        content: "Create a simple webpage using a heading, paragraph and button."
    }
];

let currentLesson = 0;
let completedLessons = [];

const lessonTitle = document.getElementById("lessonTitle");
const lessonText = document.getElementById("lessonText");
const progressText = document.getElementById("progressText");
const progressFill = document.getElementById("progressFill");

function showLesson(index) {
    currentLesson = index;

    lessonTitle.textContent = lessons[index].title;
    lessonText.textContent = lessons[index].content;

    updateProgress();
}

function updateProgress() {
    const percentage =
        (completedLessons.length / lessons.length) * 100;

    progressText.textContent =
        "Progress: " + percentage + "%";

    progressFill.style.width = percentage + "%";
}

document.querySelectorAll(".lesson-btn").forEach(button => {

    button.addEventListener("click", function() {
        const index = Number(button.dataset.lesson);
        showLesson(index);
    });

});

document.getElementById("completeLesson")
    .addEventListener("click", function() {

        if (!completedLessons.includes(currentLesson)) {
            completedLessons.push(currentLesson);
        }

        updateProgress();

        alert("Lesson completed!");
    });

showLesson(0);
