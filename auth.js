
const API_BASE = "https://skillspring-api-2026.onrender.com/api";
const TOKEN_KEY = "skillspring_token";
const USER_KEY = "skillspring_user";

// Save logged-in user session
function saveSession(data) {
    sessionStorage.setItem(TOKEN_KEY, data.token);
    sessionStorage.setItem(
        USER_KEY,
        JSON.stringify({
            role: data.role,
            name: data.name,
            email: data.email
        })
    );
}

function getToken() {
    return sessionStorage.getItem(TOKEN_KEY);
}

function getUser() {
    try {
        return JSON.parse(sessionStorage.getItem(USER_KEY) || "null");
    } catch {
        return null;
    }
}

function clearSession() {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
}

// Send authenticated API requests
async function apiRequest(path, options = {}) {
    const headers = new Headers(options.headers || {});

    if (getToken()) {
        headers.set("Authorization", `Bearer ${getToken()}`);
    }

    if (
        options.body &&
        !(options.body instanceof FormData) &&
        !headers.has("Content-Type")
    ) {
        headers.set("Content-Type", "application/json");
    }

    const response = await fetch(`${API_BASE}${path}`, {
        ...options,
        headers
    });

    if (response.status === 401 || response.status === 403) {
        if (path !== "/auth/login" && path !== "/students/register") {
            clearSession();
        }
    }

    return response;
}

// STUDENT REGISTRATION
async function registerStudent(event) {
    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const message = document.getElementById("registerMessage");

    if (!name || !email || password.length < 8) {
        message.textContent =
            "Enter your name, a valid email and a password of at least 8 characters.";
        return;
    }

    message.textContent = "Creating your account...";

    try {
        const response = await fetch(`${API_BASE}/students/register`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name,
                email,
                password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            message.textContent =
                data.message || "Registration failed. Please try again.";
            return;
        }

        message.textContent =
            data.message || "Registration successful!";

        document.getElementById("registerForm").reset();

        setTimeout(() => {
            location.href = "login.html";
        }, 1000);

    } catch (error) {
        console.error("Registration error:", error);

        message.textContent =
            "Cannot connect to SkillSpring. Please try again later.";
    }
}

// STUDENT LOGIN
async function loginStudent(event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;
    const message = document.getElementById("loginMessage");

    message.textContent = "Signing in...";

    try {
        const response = await fetch(`${API_BASE}/auth/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email,
                password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            message.textContent =
                data.message || "Login failed.";
            return;
        }

        saveSession(data);

        location.href =
            data.role === "ADMIN"
                ? "admin.html"
                : "dashboard.html";

    } catch (error) {
        console.error("Login error:", error);

        message.textContent =
            "Cannot connect to SkillSpring. Please try again later.";
    }
}

// LOGOUT
function logout() {
    clearSession();
    location.href = "login.html";
}

// CHECK USER ROLE
async function requireRole(role) {
    const user = getUser();

    if (!getToken() || !user || user.role !== role) {
        location.href = "login.html";
        return null;
    }

    try {
        const response = await apiRequest("/auth/me");

        if (!response.ok) {
            throw new Error("Session expired");
        }

        const current = await response.json();

        if (current.role !== role) {
            throw new Error("Wrong role");
        }

        return current;

    } catch (error) {
        clearSession();
        location.href = "login.html";
        return null;
    }
}

// PAGE INITIALIZATION
document.addEventListener("DOMContentLoaded", async () => {
    const logoutBtn = document.getElementById("logoutBtn");

    if (logoutBtn) {
        logoutBtn.addEventListener("click", logout);
    }

    if (document.body.dataset.page === "student-dashboard") {
        const user = await requireRole("STUDENT");

        if (user) {
            document.getElementById("welcomeMessage").textContent =
                `Welcome, ${user.name}!`;
        }
    }
});
