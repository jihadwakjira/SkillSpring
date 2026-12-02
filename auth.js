const API_URL = "http://localhost:8083/api/students";

async function registerStudent(event) {
    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    try {
        const response = await fetch(`${API_URL}/register`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ name, email, password })
        });

        const result = await response.json();

        if (!response.ok) {
            alert(result.message || "Registration failed.");
            return;
        }

        alert("Registration successful!");
        window.location.href = "login.html";

    } catch (error) {
        alert("Cannot connect to the server. Please try again.");
        console.error(error);
    }
}