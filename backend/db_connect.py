# db_connect.py
from pymongo import MongoClient
import os
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/badminton_app")
client = MongoClient(MONGO_URI)

# Get database (from URI or default)
db = client.get_database()

# Collections
users_collection = db["users"]
sessions_collection = db["sessions"]
videos_collection = db["videos"]
analysis_collection = db["analysis"]
professional_actions_collection = db["professional_actions"]

