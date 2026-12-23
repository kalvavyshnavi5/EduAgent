
const API_URL = "https://eduagent-jchb.onrender.com";

// =====================================
// AI TUTOR
// =====================================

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
            throw new Error(
                data.error || data.message || "Server error"
            );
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

// =====================================
// PAGE EVENT LISTENERS
// =====================================

document.addEventListener("DOMContentLoaded", function () {

    // =================================
    // AI TUTOR BUTTON
    // =================================

    const button = document.getElementById("askButton");

    if (button) {
        button.addEventListener("click", askTutor);
    }

    // =================================
    // LOGIN FORM
    // =================================

    const loginForm = document.getElementById("loginForm");

    if (loginForm) {

        loginForm.addEventListener("submit", async function(event) {

            event.preventDefault();

            const nameInput =
                loginForm.querySelector("#studentName");

            const emailInput =
                loginForm.querySelector("#studentEmail");

            let message =
                document.getElementById("loginMessage");

            // Create message element if missing
            if (!message) {

                message = document.createElement("p");

                message.id = "loginMessage";

                loginForm.appendChild(message);

            }

            // Check input fields
            if (!nameInput || !emailInput) {

                console.error("Name or Email input not found");

                message.innerText =
                    "Name or Email field is missing.";

                return;
            }

            const name = nameInput.value.trim();

            const email = emailInput.value.trim();

            if (!name || !email) {

                message.innerText =
                    "Please enter your name and email.";

                return;
            }

            message.innerText = "Please wait...";

            try {

                const response = await fetch(
                    `${API_URL}/profile`,
                    {
                        method: "POST",

                        headers: {
                            "Content-Type": "application/json"
                        },

                        body: JSON.stringify({
                            name: name,
                            email: email
                        })
                    }
                );

                const data = await response.json();

                if (!response.ok) {

                    throw new Error(
                        data.message || "Login failed"
                    );

                }

                message.innerText =
                    "Profile saved successfully!";

                window.location.href = "dashboard.html";

            } catch (error) {

                console.error("Login Error:", error);

                message.innerText =
                    "Error: " + error.message;

            }

        });

    }

});
// =====================================
// STUDY PLANNER
// =====================================

async function createPlan() {

    const subject = document.getElementById("studySubject").value.trim();
    const hours = document.getElementById("studyHours").value;
    const goal = document.getElementById("studyGoal").value.trim();

    const resultBox = document.getElementById("planResult");

    if (!subject || !hours || !goal) {
        resultBox.innerText = "Please fill in all fields.";
        return;
    }

    if (Number(hours) < 1 || Number(hours) > 24) {
        resultBox.innerText = "Study hours must be between 1 and 24.";
        return;
    }

    resultBox.innerText = "Generating your study plan...";

    try {

        const response = await fetch(`${API_URL}/planner`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                subject: subject,
                hours: Number(hours),
                goal: goal
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || data.message || "Failed to generate plan");
        }

        resultBox.innerText =
            data.plan ||
            data.response ||
            data.message ||
            JSON.stringify(data, null, 2);

    } catch (error) {

        console.error("Study Planner Error:", error);
        resultBox.innerText = "Error: " + error.message;

    }
}

// =====================================
// AI ASSESSMENT
// =====================================

document.addEventListener("DOMContentLoaded", function () {

    const generateButton = document.getElementById("generateQuestions");

    if (!generateButton) return;

    generateButton.addEventListener("click", async function () {

        const topicInput = document.getElementById("assessmentTopic");
        const resultBox = document.getElementById("assessmentResult");

        const topic = topicInput.value.trim();

        if (!topic) {
            resultBox.innerText = "Please enter a topic.";
            return;
        }

        generateButton.disabled = true;
        resultBox.innerText = "Generating questions... Please wait.";

        try {

            const response = await fetch(`${API_URL}/assess`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    topic: topic
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || data.message || "Failed to generate questions");
            }

            resultBox.innerText =
                typeof data === "string"
                    ? data
                    : JSON.stringify(data, null, 2);

        } catch (error) {

            console.error("Assessment Error:", error);
            resultBox.innerText = "Error: " + error.message;

        } finally {

            generateButton.disabled = false;

        }

    });

});
