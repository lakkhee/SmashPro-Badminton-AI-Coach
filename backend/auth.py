from fastapi import APIRouter, HTTPException, Depends, Query
from fastapi.security import OAuth2PasswordBearer
from pydantic import BaseModel, EmailStr
from datetime import datetime, timedelta
from passlib.hash import bcrypt
from jose import JWTError, jwt
from bson import ObjectId

# ----------------- CONFIG -----------------
SECRET_KEY = "V7k9j#3z!eW4@qNp6RtX1bYf$8UoLmAs"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_DAYS = 30

# MongoDB setup
from db_connect import users_collection, sessions_collection

# ----------------- ROUTER -----------------
router = APIRouter()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/signin")

# ----------------- MODELS -----------------
class UserSignup(BaseModel):
    name: str
    email: EmailStr
    password: str

class UserSignin(BaseModel):
    email: EmailStr
    password: str
    deviceToken: str = None

class UserProfileUpdate(BaseModel):
    name: str = None
    location: str = None
    playingStyle: str = None
    preferredTime: str = None
    experienceLevel: str = None
    favoriteShot: str = None
    aboutMe: str = None
    profileImage: str = None

# ----------------- HELPERS -----------------
def create_access_token(data: dict, expires_delta: timedelta):
    to_encode = data.copy()
    expire = datetime.utcnow() + expires_delta
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def get_user_by_id(user_id: str):
    user = users_collection.find_one({"_id": ObjectId(user_id)})
    if user:
        user["_id"] = str(user["_id"])
        user.pop("password", None)
    return user

def verify_password(plain_password, hashed_password):
    return bcrypt.verify(plain_password, hashed_password)

# ----------------- SIGNUP -----------------
@router.post("/signup")
async def signup(user: UserSignup):
    if users_collection.find_one({"email": user.email}):
        raise HTTPException(status_code=409, detail="Email already exists")
    
    hashed_password = bcrypt.hash(user.password)
    user_doc = {
        "name": user.name,
        "email": user.email.lower(),
        "password": hashed_password,
        "profileImage": "",
        "createdAt": datetime.utcnow(),
        "lastLogin": None,
        "isActive": True,
        "deviceTokens": []
    }
    result = users_collection.insert_one(user_doc)
    token = create_access_token(
        data={"user_id": str(result.inserted_id)},
        expires_delta=timedelta(days=ACCESS_TOKEN_EXPIRE_DAYS)
    )
    return {
        "message": "User registered successfully",
        "user": {"id": str(result.inserted_id), "name": user.name, "email": user.email},
        "token": token,
        "tokenType": "Bearer"
    }

# ----------------- SIGNIN -----------------
@router.post("/signin")
async def signin(user: UserSignin):
    db_user = users_collection.find_one({"email": user.email.lower()})
    if not db_user or not verify_password(user.password, db_user["password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    if not db_user.get("isActive", True):
        raise HTTPException(status_code=401, detail="Account deactivated")

    users_collection.update_one(
        {"_id": db_user["_id"]},
        {"$set": {"lastLogin": datetime.utcnow()}}
    )

    if user.deviceToken:
        users_collection.update_one(
            {"_id": db_user["_id"]},
            {"$addToSet": {"deviceTokens": user.deviceToken}}
        )

    token = create_access_token(
        data={"user_id": str(db_user["_id"])},
        expires_delta=timedelta(days=ACCESS_TOKEN_EXPIRE_DAYS)
    )
    db_user.pop("password")
    db_user["_id"] = str(db_user["_id"])
    return {
        "message": "Login successful",
        "user": db_user,
        "token": token,
        "tokenType": "Bearer",
        "expiresIn": ACCESS_TOKEN_EXPIRE_DAYS * 24 * 60 * 60
    }

# ----------------- GET PROFILE -----------------
@router.get("/profile")
async def get_profile(token: str = Depends(oauth2_scheme)):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("user_id")
        user = get_user_by_id(user_id)
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        return {"user": user}
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

@router.put("/profile")
async def update_profile(profile: UserProfileUpdate, token: str = Depends(oauth2_scheme)):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("user_id")
        
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        # Build update document (only include fields that were provided)
        update_data = {}
        if profile.name is not None:
            update_data["name"] = profile.name
        if profile.location is not None:
            update_data["location"] = profile.location
        if profile.playingStyle is not None:
            update_data["playingStyle"] = profile.playingStyle
        if profile.preferredTime is not None:
            update_data["preferredTime"] = profile.preferredTime
        if profile.experienceLevel is not None:
            update_data["experienceLevel"] = profile.experienceLevel
        if profile.favoriteShot is not None:
            update_data["favoriteShot"] = profile.favoriteShot
        if profile.aboutMe is not None:
            update_data["aboutMe"] = profile.aboutMe
        if profile.profileImage is not None:
            update_data["profileImage"] = profile.profileImage
        
        # Update user in database
        result = users_collection.update_one(
            {"_id": ObjectId(user_id)},
            {"$set": update_data}
        )
        
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="User not found")
        
        # Get updated user
        updated_user = get_user_by_id(user_id)
        
        return {
            "message": "Profile updated successfully",
            "user": updated_user
        }
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

# ----------------- GET SESSION HISTORY -----------------
@router.get("/history")
async def get_session_history(user_id: str = Query(...)):
    try:
        sessions = list(sessions_collection.find({"user_id": user_id}).sort("timestamp", -1))
        for s in sessions:
            s["_id"] = str(s["_id"])
            s["timestamp"] = s["timestamp"].isoformat()
        return {"sessions": sessions}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    

@router.get("/session/{session_id}")
async def get_session_by_id(session_id: str):
    print(f"Looking for session: {session_id}")
    
    try:
        obj_id = ObjectId(session_id)
        print(f"Converted to ObjectId: {obj_id}")
    except Exception as e:
        print(f"Invalid ObjectId: {e}")
        raise HTTPException(status_code=400, detail="Invalid session ID")

    session = sessions_collection.find_one({"_id": obj_id})
    
    print(f"Found session: {session is not None}")
    
    if session:
        print(f"Session data: {session}")
    else:
        # Let's see what's actually in the collection
        all_sessions = list(sessions_collection.find().limit(5))
        print(f"Sample sessions in collection: {all_sessions}")

    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    # Convert ObjectId → string
    session["_id"] = str(session["_id"])

    # Convert datetime → string
    if "timestamp" in session:
        session["timestamp"] = session["timestamp"].isoformat()

    return session