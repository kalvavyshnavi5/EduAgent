
const API_URL = "https://eduagent-jchb.onrender.com";

// Get elements from HTML
const questionInput = document.getElementById("question");
const askButton = document.getElementById("askButton");
const answerBox = document.getElementById("answer");

// Ask AI Tutor
async function askAITutor() {
    const question = questionInput.value.trim();

    if (!question) {
        answerBox.innerText = "Please enter a question.";
        return;
    }

    askButton.disabled = true;
    askButton.innerText = "Thinking...";
    answerBox.innerText = "Please wait. AI is preparing your answer...";

    try {
        const response = await fetch(`${API_URL}/tutor`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                question: question
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || data.message || "Backend error");
        }

        // Display AI response
        answerBox.innerText =
            data.answer ||
            data.response ||
            data.message ||
            JSON.stringify(data, null, 2);

    } catch (error) {
        console.error("AI Tutor Error:", error);

        answerBox.innerText =
            "Unable to connect to backend. Please try again.\n\n" +
            "Error: " + error.message;

    } finally {
        askButton.disabled = false;
        askButton.innerText = "Ask AI Tutor";
    }
}

// Button click event
askButton.addEventListener("click", askAITutor);

// Press Enter to ask a question
questionInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        askAITutor();
    }
});
