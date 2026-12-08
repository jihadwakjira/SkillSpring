async function registerStudent(event) {
    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const message = document.getElementById("registerMessage");

    if (!name || !email || password.length < 8) {
        message.textContent = "Enter your name, a valid email and a password of at least 8 characters.";
        return;
    }

    try {
<<<<<<< HEAD
        const response = await fetch(`${API_BASE}/students/register`, {
=======
        const response =fetch(`${API_BASE}/students/register`, {
>>>>>>> f567986 (Fix registration endpoint)
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ name, email, password })
        });

        const data = await response.json();

        message.textContent = data.message ||
            (response.ok ? "Registration successful." : "Registration failed.");

        if (response.ok) {
            document.getElementById("registerForm").reset();
            setTimeout(() => location.href = "login.html", 900);
        }
    } catch (error) {
        console.error("Registration error:", error);
        message.textContent = "Cannot connect to SkillSpring. Please try again later.";
    }
}