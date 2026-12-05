
const API_URL = "https://YOUR-RENDER-BACKEND-URL.onrender.com/api/students";

// Register a new student
async function registerStudent(event) {
    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    if (!name || !email || !password) {
        alert("Please fill in all fields.");
        return;
    }

    try {
        const response = await fetch(`${API_URL}/register`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name: name,
                email: email,
                password: password
            })
        });

        const result = await response.json();

        if (!response.ok) {
            alert(result.message || "Registration failed.");
            return;
        }

        alert("Registration successful!");
        window.location.href = "login.html";

    } catch (error) {
        console.error("Registration error:", error);
        alert("Cannot connect to the server. Please try again.");
    }
}
