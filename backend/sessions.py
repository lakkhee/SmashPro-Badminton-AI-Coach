from fastapi import APIRouter, HTTPException, Depends
from fastapi.security import OAuth2PasswordBearer
from pydantic import BaseModel
from datetime import datetime
from bson import ObjectId
from typing import List, Optional, Dict, Any
import jwt
from auth import SECRET_KEY, ALGORITHM, get_user_by_id
from db_connect import (
    db,
    users_collection,
    sessions_collection,
    videos_collection,
    analysis_collection,
    professional_actions_collection
)

router = APIRouter()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/signin")

# ----------------------------
# Models
# ----------------------------
class SessionCreate(BaseModel):
    title: str
    description: Optional[str] = None
    date: datetime
    duration: Optional[int] = None
    notes: Optional[str] = None

class SessionUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    date: Optional[datetime] = None
    duration: Optional[int] = None
    notes: Optional[str] = None

class SessionResponse(BaseModel):
    id: str
    title: str
    description: Optional[str] = None
    date: datetime
    duration: Optional[int] = None
    notes: Optional[str] = None
    userId: str
    createdAt: datetime
    updatedAt: datetime
    feedback: Optional[Dict[str, Any]] = None  # Optional feedback field

# ----------------------------
# Helpers
# ----------------------------
def get_current_user(token: str = Depends(oauth2_scheme)):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("user_id")
        user = get_user_by_id(user_id)
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

# ----------------------------
# Routes
# ----------------------------
@router.get("/", response_model=List[SessionResponse])
async def get_sessions(current_user: dict = Depends(get_current_user)):
    sessions = []
    for session in sessions_collection.find({"userId": current_user["_id"]}):
        session["id"] = str(session["_id"])
        session.pop("_id")
        sessions.append(session)
    return sessions

@router.post("/", response_model=SessionResponse)
async def create_session(session: SessionCreate, current_user: dict = Depends(get_current_user)):
    session_doc = session.dict()
    session_doc["userId"] = current_user["_id"]
    session_doc["createdAt"] = datetime.utcnow()
    session_doc["updatedAt"] = datetime.utcnow()
    session_doc["feedback"] = {}  # initialize empty feedback

    result = sessions_collection.insert_one(session_doc)
    session_doc["id"] = str(result.inserted_id)
    session_doc.pop("_id", None)
    return session_doc

@router.get("/{session_id}", response_model=SessionResponse)
async def get_session(session_id: str, current_user: dict = Depends(get_current_user)):
    try:
        session = sessions_collection.find_one({
            "_id": ObjectId(session_id),
            "userId": current_user["_id"]
        })
        if not session:
            raise HTTPException(status_code=404, detail="Session not found")

        session["id"] = str(session["_id"])
        session.pop("_id")
        return session
    except:
        raise HTTPException(status_code=400, detail="Invalid session ID")

@router.put("/{session_id}", response_model=SessionResponse)
async def update_session(
    session_id: str,
    session_update: SessionUpdate,
    current_user: dict = Depends(get_current_user)
):
    try:
        update_data = {k:v for k,v in session_update.dict().items() if v is not None}
        if not update_data:
            raise HTTPException(status_code=400, detail="No fields provided for update")

        update_data["updatedAt"] = datetime.utcnow()

        result = sessions_collection.update_one(
            {"_id": ObjectId(session_id), "userId": current_user["_id"]},
            {"$set": update_data}
        )

        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Session not found")

        updated_session = sessions_collection.find_one({"_id": ObjectId(session_id)})
        updated_session["id"] = str(updated_session["_id"])
        updated_session.pop("_id")
        return updated_session
    except:
        raise HTTPException(status_code=400, detail="Invalid session ID")

@router.delete("/{session_id}")
async def delete_session(session_id: str, current_user: dict = Depends(get_current_user)):
    try:
        result = sessions_collection.delete_one({
            "_id": ObjectId(session_id),
            "userId": current_user["_id"]
        })

        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Session not found")

        return {"message": "Session deleted successfully"}
    except:
        raise HTTPException(status_code=400, detail="Invalid session ID")

# ----------------------------
# Optional: Add professional feedback
# ----------------------------
def add_feedback_to_session(session_id: str, action: str):
    """
    Fetch professional action feedback and attach to session
    """
    pro_action = professional_actions_collection.find_one({"action": action})
    if not pro_action:
        return {}

    sessions_collection.update_one(
        {"_id": ObjectId(session_id)},
        {"$set": {"feedback": pro_action.get("feedback", {})}}
    )
    return pro_action.get("feedback", {})
