
from agents.profile_agent import save_profile
from agents.tutor_agent import tutor_agent
from agents.planner_agent import planner_agent
from agents.assessor_agent import assessor_agent

class EduAgentCoordinator:

    def save_student(self, name, email):
        return save_profile(name, email)

    def teach(self, question):
        return tutor_agent(question)

    def create_study_plan(self, subject, hours, goal):
        return planner_agent(subject, hours, goal)

    def assess(self, topic):
        return assessor_agent(topic)
