
import os
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from agents.coordinator import EduAgentCoordinator

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOCS_DIR = os.path.join(BASE_DIR, "docs")

app = Flask(__name__, static_folder=DOCS_DIR)
CORS(app)

coordinator = EduAgentCoordinator()


# Frontend Home Page
@app.route("/")
def home():
    return send_from_directory(DOCS_DIR, "index.html")


# Frontend HTML, CSS, JavaScript files
@app.route("/<path:filename>")
def frontend(filename):
    return send_from_directory(DOCS_DIR, filename)


# Save Student Profile
@app.route("/profile", methods=["POST"])
def profile():
    data = request.get_json() or {}

    name = data.get("name")
    email = data.get("email")

    if not name or not email:
        return jsonify({"error": "Name and email are required"}), 400

    student = coordinator.save_student(name, email)

    return jsonify({
        "message": "Profile saved successfully",
        "student": student
    })


# AI Tutor
@app.route("/tutor", methods=["POST"])
def tutor():
    data = request.get_json() or {}
    question = data.get("question", "").strip()

    if not question:
        return jsonify({"error": "Please enter a question"}), 400

    answer = coordinator.teach(question)

    return jsonify({"answer": answer})


# Study Planner
@app.route("/planner", methods=["POST"])
def planner():
    data = request.get_json() or {}

    subject = data.get("subject", "").strip()
    hours = data.get("hours")
    goal = data.get("goal", "").strip()

    if not subject or not hours or not goal:
        return jsonify({"error": "Please provide all details"}), 400

    try:
        hours = int(hours)
        if hours < 1 or hours > 24:
            raise ValueError()
    except (ValueError, TypeError):
        return jsonify({"error": "Hours must be between 1 and 24"}), 400

    plan = coordinator.create_study_plan(subject, hours, goal)

    return jsonify({"plan": plan})


# AI Assessment
@app.route("/assess", methods=["POST"])
def assess():
    data = request.get_json() or {}
    topic = data.get("topic", "").strip()

    if not topic:
        return jsonify({"error": "Please enter a topic"}), 400

    questions = coordinator.assess(topic)

    return jsonify({"questions": questions})


if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=int(os.environ.get("PORT", 5000)),
        debug=False
    )
