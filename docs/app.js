
const API_URL = "https://eduagent-jchb.onrender.com";

// ===============================
// AI TUTOR CODE
// ===============================

async function askTutor() {
    const questionInput =
        document.getElementById("tutorQuestion") ||
        document.getElementById("question");

    const answerBox =
        document.getElementById("tutorResponse") ||
        document.getElementById("answer");

    const askButton = document.getElementById("askButton");

    if (!questionInput || !answerBox) {
        console.error("Tutor HTML elements not found");
        return;
    }

    const question = questionInput.value.trim();

    if (!question) {
        answerBox.innerText = "Please enter your question.";
        return;
    }

    if (askButton) {
        askButton.disabled = true;
    }

    answerBox.innerText = "AI is thinking... Please wait.";

    try {
        const response = await fetch(`${API_URL}/tutor`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ question: question })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || data.message || "Server error");
        }

        answerBox.innerText =
            data.answer ||
            data.response ||
            data.message ||
            JSON.stringify(data, null, 2);

    } catch (error) {
        console.error("AI Tutor Error:", error);
        answerBox.innerText = "Error: " + error.message;

    } finally {
        if (askButton) {
            askButton.disabled = false;
        }
    }
}

// AI Tutor button event
document.addEventListener("DOMContentLoaded", function () {

    const button = document.getElementById("askButton");

    if (button) {
        button.addEventListener("click", askTutor);
    }

    // ===============================
    // LOGIN CODE
    // ===============================

    const loginForm = document.getElementById("loginForm");

    if (loginForm) {

        loginForm.addEventListener("submit", async function(event) {

            event.preventDefault();

            const name = document.getElementById("studentName").value.trim();
            const email = document.getElementById("studentEmail").value.trim();
            const message = document.getElementById("loginMessage");

            message.innerText = "Please wait...";

            try {

                const response = await fetch(`${API_URL}/profile`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        name: name,
                        email: email
                    })
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Login failed");
                }

                message.innerText = "Profile saved successfully!";

                window.location.href = "dashboard.html";

            } catch (error) {

                console.error("Login Error:", error);
                message.innerText = "Error: " + error.message;

            }

        });

    }

});
