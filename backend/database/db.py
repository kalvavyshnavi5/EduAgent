from pymongo import MongoClient
from config import MONGO_URI
import certifi

client = None
db = None
students_collection = None

if MONGO_URI:
    try:
        client = MongoClient(
            MONGO_URI,
            tlsCAFile=certifi.where(),
            serverSelectionTimeoutMS=15000
        )
        client.admin.command("ping")
        db = client["EduAgentDB"]
        students_collection = db["students"]
        print("MongoDB Connected")
    except Exception as error:
        print("MongoDB connection failed:", error)