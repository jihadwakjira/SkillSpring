
const exploreBtn = document.getElementById("exploreBtn");

exploreBtn.addEventListener("click", function() {
    document.getElementById("courses").scrollIntoView({
        behavior: "smooth"
    });
});

const loginBtn = document.getElementById("loginBtn");

loginBtn.addEventListener("click", function() {
    window.location.href = "login.html";
});

const courseButtons = document.querySelectorAll(".view-course");

const courseModal = document.getElementById("courseModal");
const courseTitle = document.getElementById("courseTitle");
const courseDescription = document.getElementById("courseDescription");

const closeModal = document.getElementById("closeModal");
const startLearning = document.getElementById("startLearning");

const courses = {
    "HTML & CSS": "Learn HTML structure, CSS styling and responsive web design.",
    "JavaScript": "Learn variables, functions, events and interactive websites.",
    "Java Programming": "Learn Java basics, classes, objects and programming."
};

let selectedCourse = "";

courseButtons.forEach(function(button) {
    button.addEventListener("click", function() {

        selectedCourse = button.dataset.course;

        courseTitle.textContent = selectedCourse;
        courseDescription.textContent = courses[selectedCourse];

        courseModal.style.display = "flex";
    });
});

closeModal.addEventListener("click", function() {
    courseModal.style.display = "none";
});

startLearning.addEventListener("click", function() {
    window.location.href =
        "lesson.html?course=" +
        encodeURIComponent(selectedCourse);
});

courseModal.addEventListener("click", function(event) {
    if (event.target === courseModal) {
        courseModal.style.display = "none";
    }
});
