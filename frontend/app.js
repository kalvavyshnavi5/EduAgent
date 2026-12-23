

const API_URL = "https://eduagent-jchb.onrender.com";


function getStudent() {
    return {
        name: localStorage.getItem("studentName") || "Student",
        email: localStorage.getItem("studentEmail") || ""
    };
}

// Login
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const name = document.getElementById("studentName").value;
        const email = document.getElementById("studentEmail").value;

        localStorage.setItem("studentName", name);
        localStorage.setItem("studentEmail", email);

        try {
            await fetch(`${API_URL}/profile`, {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({name, email})
            });
        } catch (error) {
            console.log("Backend is not connected yet.");
        }

        window.location.href = "dashboard.html";
    });
}

// Dashboard welcome
const welcomeMessage = document.getElementById("welcomeMessage");

if (welcomeMessage) {
    welcomeMessage.textContent = `Welcome, ${getStudent().name}!`;
}

// AI Tutor
async function askTutor() {
    const question = document.getElementById("tutorQuestion").value;
    const result = document.getElementById("tutorResponse");

    if (!question.trim()) {
        result.textContent = "Please enter your question.";
        return;
    }

    result.textContent = "AI Tutor is thinking...";

    try {
        const response = await fetch(`${API_URL}/tutor`, {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({
                question,
                student: getStudent()
            })
        });

        const data = await response.json();
        result.textContent = data.answer || data.error;
    } catch (error) {
        result.textContent = "Unable to connect to backend. Please start the server.";
    }
}

// Study Planner
async function createPlan() {
    const subject = document.getElementById("studySubject").value;
    const hours = document.getElementById("studyHours").value;
    const goal = document.getElementById("studyGoal").value;
    const result = document.getElementById("planResult");

    if (!subject || !hours || !goal) {
        result.textContent = "Please fill all the fields.";
        return;
    }

    result.textContent = "Creating your personalized study plan...";

    try {
        const response = await fetch(`${API_URL}/planner`, {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({
                subject,
                hours: Number(hours),
                goal,
                student: getStudent()
            })
        });

        const data = await response.json();
        result.textContent = data.plan || data.error;
    } catch (error) {
        result.textContent = "Unable to connect to backend. Please start the server.";
    }
}



let quizData = [];

// AI Assessment
async function startAssessment() {
    const topicInput = document.getElementById("quizTopic");
    const result = document.getElementById("assessmentResult");
    const quizSection = document.getElementById("quizSection");
    const quizQuestions = document.getElementById("quizQuestions");
    const quizScore = document.getElementById("quizScore");

    if (!topicInput || !result) return;

    const topic = topicInput.value.trim();

    if (!topic) {
        result.textContent = "Please enter a topic.";
        return;
    }

    result.textContent = "Generating quiz questions...";

    if (quizSection) quizSection.style.display = "none";
    if (quizScore) quizScore.textContent = "";

    try {
        const response = await fetch(`${API_URL}/assess`, {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({ topic })
        });

        const data = await response.json();
        console.log("Assessment API Response:", data);

        if (!response.ok) {
            result.textContent = data.error || "Assessment failed.";
            return;
        }

        const text = data.questions || "";

        // Convert AI text into question objects
        const blocks = text.split(/Question\s+\d+\s*:/i).slice(1);

        quizData = blocks.map(block => {
            const getOption = letter => {
                const match = block.match(
                    new RegExp(`(?:^|\\n)\\s*${letter}\\)\\s*(.*)`, "i")
                );
                return match ? match[1].trim() : "";
            };

            const answer = block.match(
                /Correct Answer\s*:\s*([A-D])/i
            );

            const explanation = block.match(
                /Explanation\s*:\s*([\s\S]*)/i
            );

            return {
                question: block.split(/\n/)[0].trim(),
                options: {
                    A: getOption("A"),
                    B: getOption("B"),
                    C: getOption("C"),
                    D: getOption("D")
                },
                correct: answer ? answer[1].toUpperCase() : "",
                explanation: explanation ? explanation[1].trim() : ""
            };
        }).filter(q =>
            q.question &&
            q.correct &&
            Object.values(q.options).every(option => option)
        );

        if (quizData.length === 0) {
            result.textContent = "Could not format the questions. Please generate again.";
            return;
        }

        result.textContent = `Successfully generated ${quizData.length} questions!`;

        quizQuestions.innerHTML = "";

        quizData.forEach((q, index) => {
            const card = document.createElement("div");
            card.className = "quiz-question";

            const heading = document.createElement("h3");
            heading.textContent = `Question ${index + 1}: ${q.question}`;
            card.appendChild(heading);

            Object.entries(q.options).forEach(([letter, option]) => {
                const label = document.createElement("label");
                const radio = document.createElement("input");

                radio.type = "radio";
                radio.name = `question${index}`;
                radio.value = letter;

                label.appendChild(radio);
                label.appendChild(
                    document.createTextNode(` ${letter}) ${option}`)
                );

                card.appendChild(label);
                card.appendChild(document.createElement("br"));
            });

            quizQuestions.appendChild(card);
        });

        quizSection.style.display = "block";

    } catch (error) {
        result.textContent = "Unable to connect to backend.";
        console.error(error);
    }
}

// Submit Quiz and Calculate Score

function submitQuiz() {
    let score = 0;
let correctAnswers = 0;
let wrongAnswers = 0;

    quizData.forEach((q, index) => {
        const selected = document.querySelector(
            `input[name="question${index}"]:checked`
        );

        if (selected && selected.value === q.correct) {
    score++;
    correctAnswers++;
} else {
    wrongAnswers++;
}
    });

    const total = quizData.length;
    const percentage = Math.round((score / total) * 100);

    const quizScore = document.getElementById("quizScore");

    quizScore.textContent =
        `Your Score: ${score}/${total} (${percentage}%)`;

    // Save quiz result
    const student = getStudent();

    let history = JSON.parse(
        localStorage.getItem("quizHistory") || "[]"
    );

    history.push({
    student: student.name,
    topic: document.getElementById("quizTopic").value,
    score: score,
    total: total,
    percentage: percentage,
    correctAnswers: correctAnswers,
    wrongAnswers: wrongAnswers,
    date: new Date().toLocaleDateString()
});

    localStorage.setItem("quizHistory", JSON.stringify(history));
    loadProgress();

    alert("Your quiz result has been saved successfully!");
}

// Display Student Progress
function loadProgress() {
    const history = JSON.parse(
        localStorage.getItem("quizHistory") || "[]"
    );

    const totalElement = document.getElementById("totalQuizzes");
    const averageElement = document.getElementById("averageScore");
    const highestElement = document.getElementById("highestScore");
    const historyElement = document.getElementById("quizHistory");
    const correctElement = document.getElementById("correctAnswers");
    const wrongElement = document.getElementById("wrongAnswers");

    if (!totalElement) return;

    totalElement.textContent = history.length;

    if (history.length === 0) {
        averageElement.textContent = "0%";
        highestElement.textContent = "0%";
        correctElement.textContent = "0";
        wrongElement.textContent = "0";
        historyElement.textContent = "No quizzes attempted yet.";
        return;
    }

    const total = history.reduce(
        (sum, quiz) => sum + Number(quiz.percentage || 0), 0
    );

    averageElement.textContent =
        Math.round(total / history.length) + "%";

    highestElement.textContent =
        Math.max(...history.map(quiz => Number(quiz.percentage || 0))) + "%";

    const correct = history.reduce(
        (sum, quiz) => sum + Number(quiz.correctAnswers || 0), 0
    );

    const wrong = history.reduce(
        (sum, quiz) => sum + Number(quiz.wrongAnswers || 0), 0
    );

    correctElement.textContent = correct;
    wrongElement.textContent = wrong;

    historyElement.innerHTML = "";

    history.forEach((quiz, index) => {
        const item = document.createElement("p");

        item.textContent =
            `${index + 1}. ${quiz.topic} - ${quiz.score}/${quiz.total} (${quiz.percentage}%) - ${quiz.date}`;

        historyElement.appendChild(item);
    });
}