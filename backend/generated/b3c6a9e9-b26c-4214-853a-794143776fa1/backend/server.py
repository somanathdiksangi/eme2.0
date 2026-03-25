from fastapi import FastAPI, Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from pydantic import BaseModel
from typing import List
from sqlalchemy import create_engine, Column, Integer, String
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from jose import jwt, JWTError
from datetime import datetime, timedelta
from passlib.context import CryptContext

# Define the FastAPI application
app = FastAPI()

# Define the database connection
SQLALCHEMY_DATABASE_URL = "sqlite:///fitness.db"

engine = create_engine(SQLALCHEMY_DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

# Define the user model
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    hashed_password = Column(String)

Base.metadata.create_all(bind=engine)

# Define the token model
class Token(BaseModel):
    access_token: str
    token_type: str

# Define the user response model
class UserResponse(BaseModel):
    id: int
    username: str

# Define the token data model
class TokenData(BaseModel):
    username: str | None = None

# Define the password context
pwd_context = CryptContext(schemes=["bcrypt"], default="bcrypt")

# Define the OAuth2 scheme
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")

# Define the secret key and algorithm for JWT
SECRET_KEY = "09d25e094faa6ca2556c818166b7a9563b93f7099f6f0f4caa6cf63b88e8d3e7"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

# Function to verify password
def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

# Function to get password hash
def get_password_hash(password):
    return pwd_context.hash(password)

# Function to get user
def get_user(db, username: str):
    return db.query(User).filter(User.username == username).first()

# Function to authenticate user
def authenticate_user(db, username: str, password: str):
    user = get_user(db, username)
    if not user:
        return False
    if not verify_password(password, user.hashed_password):
        return False
    return user

# Function to create access token
def create_access_token(data: dict, expires_delta: timedelta | None = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

# Function to get current user
async def get_current_user(token: str = Depends(oauth2_scheme)):
    credentials_exception = HTTPException(
        status_code=401,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise credentials_exception
        token_data = TokenData(username=username)
    except JWTError:
        raise credentials_exception
    db = SessionLocal()
    user = get_user(db, token_data.username)
    if user is None:
        raise credentials_exception
    return user

# Function to get current active user
async def get_current_active_user(current_user: UserResponse = Depends(get_current_user)):
    return current_user

# Route for user registration
@app.post("/register")
async def register(username: str, password: str):
    db = SessionLocal()
    user = get_user(db, username)
    if user:
        raise HTTPException(status_code=400, detail="Username already exists")
    hashed_password = get_password_hash(password)
    new_user = User(username=username, hashed_password=hashed_password)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return {"message": "User created successfully"}

# Route for user login
@app.post("/login", response_model=Token)
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    db = SessionLocal()
    user = authenticate_user(db, form_data.username, form_data.password)
    if not user:
        raise HTTPException(
            status_code=401,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

# Route for getting current user
@app.get("/me", response_model=UserResponse)
async def read_users_me(current_user: UserResponse = Depends(get_current_active_user)):
    return current_user

# Define the premium membership plan model
class PremiumMembershipPlan(BaseModel):
    id: int
    name: str
    price: float
    description: str

# Define the premium membership plans
premium_membership_plans = [
    PremiumMembershipPlan(id=1, name="Basic", price=9.99, description="Basic plan"),
    PremiumMembershipPlan(id=2, name="Premium", price=19.99, description="Premium plan"),
    PremiumMembershipPlan(id=3, name="Elite", price=29.99, description="Elite plan"),
]

# Route for getting premium membership plans
@app.get("/premium-membership-plans", response_model=List[PremiumMembershipPlan])
async def get_premium_membership_plans():
    return premium_membership_plans

# Define the workout plan model
class WorkoutPlan(BaseModel):
    id: int
    name: str
    description: str
    exercises: List[str]

# Define the workout plans
workout_plans = [
    WorkoutPlan(id=1, name="Beginner", description="Beginner workout plan", exercises=["push-ups", "squats", "lunges"]),
    WorkoutPlan(id=2, name="Intermediate", description="Intermediate workout plan", exercises=["deadlifts", "bench press", "rows"]),
    WorkoutPlan(id=3, name="Advanced", description="Advanced workout plan", exercises=["leg press", "shoulder press", "bicep curls"]),
]

# Route for getting workout plans
@app.get("/workout-plans", response_model=List[WorkoutPlan])
async def get_workout_plans():
    return workout_plans

# Define the training session model
class TrainingSession(BaseModel):
    id: int
    name: str
    description: str
    date: str
    time: str

# Define the training sessions
training_sessions = [
    TrainingSession(id=1, name="Monday", description="Monday training session", date="2024-09-16", time="10:00 AM"),
    TrainingSession(id=2, name="Tuesday", description="Tuesday training session", date="2024-09-17", time="11:00 AM"),
    TrainingSession(id=3, name="Wednesday", description="Wednesday training session", date="2024-09-18", time="12:00 PM"),
]

# Route for getting training sessions
@app.get("/training-sessions", response_model=List[TrainingSession])
async def get_training_sessions():
    return training_sessions

# Define the progress model
class Progress(BaseModel):
    id: int
    user_id: int
    workout_plan_id: int
    training_session_id: int
    progress: str

# Define the progress
progress = [
    Progress(id=1, user_id=1, workout_plan_id=1, training_session_id=1, progress="25%"),
    Progress(id=2, user_id=1, workout_plan_id=1, training_session_id=2, progress="50%"),
    Progress(id=3, user_id=1, workout_plan_id=1, training_session_id=3, progress="75%"),
]

# Route for getting progress
@app.get("/progress", response_model=List[Progress])
async def get_progress():
    return progress