
from database.db import students_collection

def save_profile(name, email):
    student = {
        "name": name,
        "email": email
    }

    if students_collection is not None:
        students_collection.update_one(
            {"email": email},
            {"$set": student},
            upsert=True
        )

    return student
