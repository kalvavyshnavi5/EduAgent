
from flask import Flask, request, jsonify
from flask_cors import CORS
from agents.coordinator import EduAgentCoordinator

app = Flask(__name__)
CORS(app)

coordinator = EduAgentCoordinator()


@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "Welcome to EduAgent AI Learning System"
    })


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


@app.route("/tutor", methods=["POST"])
def tutor():
    data = request.get_json() or {}
    question = data.get("question", "").strip()

    if not question:
        return jsonify({"error": "Please enter a question"}), 400

    answer = coordinator.teach(question)

    return jsonify({"answer": answer})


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


@app.route("/assess", methods=["POST"])
def assess():
    data = request.get_json() or {}
    topic = data.get("topic", "").strip()

    if not topic:
        return jsonify({"error": "Please enter a topic"}), 400

    questions = coordinator.assess(topic)

    return jsonify({"questions": questions})


if __name__ == "__main__":
    import os
    app.run(
        host="0.0.0.0",
        port=int(os.environ.get("PORT", 5000)),
        debug=False
    )