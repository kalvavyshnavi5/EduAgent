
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

// =====================================
// INTERACTIVE QUIZ
// =====================================

let currentQuiz = [];
let currentQuestionIndex = 0;
let selectedAnswers = [];
let quizSubmitted = false;

// Generate quiz from AI
async function startAssessment() {

    const topicInput = document.getElementById("quizTopic");
    const resultBox = document.getElementById("assessmentResult");

    if (!topicInput || !resultBox) {
        alert("Assessment topic field not found.");
        return;
    }

    const topic = topicInput.value.trim();

    if (!topic) {
        resultBox.innerText = "Please enter a quiz topic.";
        return;
    }

    resultBox.innerText = "Generating your quiz... Please wait.";

    try {

        const response = await fetch(`${API_URL}/assess`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ topic: topic })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || data.message || "Quiz generation failed");
        }

        const questionText = data.questions || data.response || data.message;

        if (!questionText) {
            throw new Error("No questions received from server.");
        }

        currentQuiz = parseQuizQuestions(questionText);

        if (currentQuiz.length === 0) {
            throw new Error("Could not read the generated questions.");
        }

        currentQuestionIndex = 0;
        selectedAnswers = [];
        quizSubmitted = false;

        resultBox.innerText = "Quiz generated successfully!";

        document.getElementById("quizSection").style.display = "block";

        renderQuestion();

        document.getElementById("quizSection").scrollIntoView({
            behavior: "smooth"
        });

    } catch (error) {

        console.error("Quiz Error:", error);
        resultBox.innerText = "Error: " + error.message;

    }
}

// Convert AI text into quiz questions
// Convert AI text into quiz questions
function parseQuizQuestions(text) {

    const blocks = text.split(/Question\s+\d+\s*:/i).slice(1);
    const questions = [];

    blocks.forEach(block => {

        const answerMatch = block.match(
            /Correct Answer:\s*([A-D])/i
        );

        if (!answerMatch) return;

        const optionMatches = [
            ...block.matchAll(/^[ \t]*([A-D])\)[ \t]*(.+)$/gm)
        ];

        const options = {};

        optionMatches.forEach(match => {
            options[match[1].toUpperCase()] = match[2].trim();
        });

        const firstOption = block.search(/^[ \t]*A\)/m);

        if (firstOption === -1) return;

        const question = block.substring(0, firstOption).trim();

        if (
            question &&
            ["A", "B", "C", "D"].every(option => options[option])
        ) {

            questions.push({
                question: question,
                options: options,
                correctAnswer: answerMatch[1].toUpperCase()
            });

        }

    });

    return questions;
}
        const firstOption = block.search(/\n\s*A\)\s*/);

        if (!answerMatch || !firstOption) return;

        const question = block.substring(0, firstOption).trim();

        if (question && Object.keys(options).length === 4) {

            questions.push({
                question: question,
                options: options,
                correctAnswer: answerMatch[1].toUpperCase()
            });

        }

    });

    return questions;
}

// Display one question
function renderQuestion() {

    const question = currentQuiz[currentQuestionIndex];

    const questionBox = document.getElementById("quizQuestions");
    const numberBox = document.getElementById("questionNumber");

    numberBox.innerText =
        `Question ${currentQuestionIndex + 1} of ${currentQuiz.length}`;

    let html = `<h3>${escapeQuizText(question.question)}</h3>`;

    ["A", "B", "C", "D"].forEach(option => {

        html += `
            <label style="display:block; margin:12px 0;">
                <input
                    type="radio"
                    name="quizOption"
                    value="${option}"
                    ${selectedAnswers[currentQuestionIndex] === option ? "checked" : ""}
                >
                ${option}) ${escapeQuizText(question.options[option])}
            </label>
        `;

    });

    questionBox.innerHTML = html;

    const nextButton = document.getElementById("nextQuestionBtn");
    const submitButton = document.getElementById("submitQuizBtn");

    if (currentQuestionIndex === currentQuiz.length - 1) {
        nextButton.style.display = "none";
        submitButton.style.display = "inline-block";
    } else {
        nextButton.style.display = "inline-block";
        submitButton.style.display = "none";
    }

    document.getElementById("quizScore").innerText = "";
}

// Read selected option
function saveCurrentAnswer() {

    const selected = document.querySelector(
        'input[name="quizOption"]:checked'
    );

    if (!selected) {
        alert("Please select an answer.");
        return false;
    }

    selectedAnswers[currentQuestionIndex] = selected.value;

    return true;
}

// Next question
function nextQuestion() {

    if (!saveCurrentAnswer()) return;

    currentQuestionIndex++;

    renderQuestion();
}

// Submit quiz
function submitQuiz() {

    if (quizSubmitted) return;

    if (!saveCurrentAnswer()) return;

    let correct = 0;

    currentQuiz.forEach((question, index) => {

        if (selectedAnswers[index] === question.correctAnswer) {
            correct++;
        }

    });

    const wrong = currentQuiz.length - correct;

    const score = Math.round((correct / currentQuiz.length) * 100);

    quizSubmitted = true;

    document.getElementById("quizScore").innerText =
        `Quiz Completed! Score: ${score}% (${correct}/${currentQuiz.length})`;

    document.getElementById("quizQuestions").innerHTML =
        `<p>Correct Answers: ${correct}</p>
         <p>Wrong Answers: ${wrong}</p>`;

    document.getElementById("nextQuestionBtn").style.display = "none";
    document.getElementById("submitQuizBtn").style.display = "none";

    saveQuizProgress(score, correct, wrong);
}

// Save progress in browser
function saveQuizProgress(score, correct, wrong) {

    let history = [];

    try {
        history = JSON.parse(localStorage.getItem("eduagentQuizHistory")) || [];
    } catch (error) {
        history = [];
    }

    history.push({
        topic: document.getElementById("quizTopic").value.trim(),
        score: score,
        correct: correct,
        wrong: wrong,
        date: new Date().toLocaleString()
    });

    localStorage.setItem("eduagentQuizHistory", JSON.stringify(history));

    updateQuizProgress();
}

// Update dashboard statistics
function updateQuizProgress() {

    const history =
        JSON.parse(localStorage.getItem("eduagentQuizHistory")) || [];

    const total = history.length;

    const average = total
        ? Math.round(history.reduce((sum, quiz) => sum + quiz.score, 0) / total)
        : 0;

    const highest = total
        ? Math.max(...history.map(quiz => quiz.score))
        : 0;

    const correct = history.reduce((sum, quiz) => sum + quiz.correct, 0);
    const wrong = history.reduce((sum, quiz) => sum + quiz.wrong, 0);

    document.getElementById("totalQuizzes").innerText = total;
    document.getElementById("averageScore").innerText = average + "%";
    document.getElementById("highestScore").innerText = highest + "%";
    document.getElementById("correctAnswers").innerText = correct;
    document.getElementById("wrongAnswers").innerText = wrong;

    const historyBox = document.getElementById("quizHistory");

    historyBox.innerHTML = history.length
        ? history.slice().reverse().map(quiz => `
            <div style="padding:10px; border-bottom:1px solid #ccc;">
                <strong>${escapeQuizText(quiz.topic)}</strong>
                <p>Score: ${quiz.score}%</p>
                <p>Correct: ${quiz.correct} | Wrong: ${quiz.wrong}</p>
                <small>${escapeQuizText(quiz.date)}</small>
            </div>
        `).join("")
        : "<p>No quiz history available.</p>";
}

// Escape text before displaying
function escapeQuizText(value) {

    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);

}

// Load saved progress when dashboard opens
document.addEventListener("DOMContentLoaded", function () {

    if (document.getElementById("totalQuizzes")) {
        updateQuizProgress();
    }

});
