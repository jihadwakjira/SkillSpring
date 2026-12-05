
const API_URL = "https://skillspring-api-2026.onrender.com/api/students";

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
            body: JSON.stringify({ name, email, password })
        });

        const result = await response.text();

        if (!response.ok) {
            alert(result || "Registration failed.");
            return;
        }

        alert(result || "Registration successful!");
        window.location.href = "login.html";

    } catch (error) {
        console.error("Registration error:", error);
        alert("Cannot connect to the server. Check the browser console.");
    }
}
