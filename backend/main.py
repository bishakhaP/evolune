import os
import re
from fastapi import Depends, FastAPI, HTTPException, Request, status
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.sessions import SessionMiddleware
from pydantic import BaseModel, Field, field_validator
from sqlalchemy.orm import Session

import models
from database import Base, engine, get_db
from security import hash_password, verify_password

# Creates tables that do not exist. Existing tables need migrations for new columns.
Base.metadata.create_all(bind=engine)

EMAIL_REGEX = r"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$"
app = FastAPI(title="Evolune API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Signed cookie session. Set a private SESSION_SECRET in backend/.env before deployment.
app.add_middleware(
    SessionMiddleware,
    secret_key=os.getenv("SESSION_SECRET", "evolune-local-development-secret-change-before-deploying"),
    session_cookie="evolune_session",
    max_age=60 * 60 * 24 * 14,
    same_site="lax",
    https_only=False,  # Local HTTP development; enable HTTPS-only in production.
)

# These classes define what kind of data fastapi excepts to receive from backend
class SignupRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=50)
    email: str
    password: str = Field(..., min_length=6)

    @field_validator("email")
    @classmethod
    def validate_email(cls, value: str) -> str:
        clean_email = value.strip().lower()
        if not re.match(EMAIL_REGEX, clean_email):
            raise ValueError("Please provide a valid email address.")
        return clean_email


class LoginRequest(BaseModel):
    email: str
    password: str = Field(..., min_length=1)

    @field_validator("email")
    @classmethod
    def validate_email(cls, value: str) -> str:
        clean_email = value.strip().lower()
        if not re.match(EMAIL_REGEX, clean_email):
            raise ValueError("Please provide a valid email address.")
        return clean_email


class ReflectionPrompt(BaseModel):
    id: int
    section: str
    text: str
    answer: str

# It means prompts should be a list containing ReflectionPrompt objects.
class ReflectionRequest(BaseModel):
    prompts: list[ReflectionPrompt]

class HabitRequest(BaseModel):
    id: int | None = None
    name: str = Field(..., min_length=1, max_length=150)
    description: str = ""


class GoalRequest(BaseModel):
    life_area: str = Field(..., min_length=1, max_length=50)
    title: str = Field(..., min_length=1, max_length=150)
    description: str
    why_it_matters: str
    action_plan: str
    habits: list[HabitRequest] = Field(default_factory=list)
    # A goal can contain a list of habits and each habit must follow structure of defined in HabitRequest else that list is empty

def user_response(user: models.User):
    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "initial_reflection_completed": user.initial_reflection_completed,
    }

# goal is a sqlalchemy object so we need to only send relevant info to send it to the react frontend.
def goal_response(goal: models.Goal):
    return {
        "id": goal.id,
        "life_area": goal.life_area,
        "title": goal.title,
        "description": goal.description,
        "why_it_matters": goal.why_it_matters,
        "action_plan": goal.action_plan,
        "created_at": goal.created_at,
        "updated_at": goal.updated_at,
        "habits": [
            {
                "id": habit.id,
                "name": habit.name,
                "description": habit.description or ""
            }
            for habit in goal.habits
        ]
    }
# goal.habits give all the habits associated with that goal
# goal_response() converts the database relationship into a nested JSON structure that the frontend can understand.

@app.get("/")
def read_root():
    return {"status": "online", "message": "Welcome to Evolune API!"}


@app.post("/signup", status_code=status.HTTP_201_CREATED)
def signup(request: SignupRequest, http_request: Request, db: Session = Depends(get_db)):
    user_email = request.email
    existing_user = db.query(models.User).filter(models.User.email == user_email).first()
    if existing_user:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST,
                            detail="An account with this email already exists.")

    new_user = models.User(
        name=request.name.strip(),
        email=user_email,
        password_hash=hash_password(request.password),
        initial_reflection_completed=False,
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    # A new account is signed in immediately, then sent to its homepage.
    http_request.session["user_id"] = new_user.id
    return {"message": "User registered successfully!", "user": user_response(new_user)}


@app.post("/login", status_code=status.HTTP_200_OK)
def login(request: LoginRequest, http_request: Request, db: Session = Depends(get_db)):
    # Checks if user exists in the database or not
    user = db.query(models.User).filter(models.User.email == request.email).first()
    if not user or not verify_password(request.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED,
                            detail="Invalid email or password.")
# provides a session to a logined user
    http_request.session["user_id"] = user.id
    return {"message": "Login successful!", "user": user_response(user)}


@app.get("/me")
def get_current_user(http_request: Request, db: Session = Depends(get_db)):
    user_id = http_request.session.get("user_id")
    if not user_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated.")

    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        http_request.session.clear()
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User account not found.")
    return {"user": user_response(user)}


@app.post("/logout")
def logout(http_request: Request):
    http_request.session.clear()
    return {"message": "Logged out successfully."}


@app.get("/reflection")
def get_reflection(
    http_request: Request,
    db: Session = Depends(get_db)
):
    user_id = http_request.session.get("user_id")

    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated."
        )

    reflection = db.query(models.Reflection).filter(
        models.Reflection.user_id == user_id
    ).first()

    if not reflection:
        return {"prompts": None}

    return {"prompts": reflection.prompts}


@app.post("/reflection")
def save_reflection(
    request: ReflectionRequest,
    http_request: Request,
    db: Session = Depends(get_db)
):
    user_id = http_request.session.get("user_id")

    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated."
        )

    # Convert the Pydantic objects into dictionaries
    prompts_data = [
        prompt.model_dump() for prompt in request.prompts
    ]

    # Check whether this user already has a reflection
    reflection = db.query(models.Reflection).filter(
        models.Reflection.user_id == user_id
    ).first()

    if reflection:
        # Update the existing reflection
        reflection.prompts = prompts_data
    else:
        # Create a new reflection
        reflection = models.Reflection(
            user_id=user_id,
            prompts=prompts_data
        )
        db.add(reflection)

    # Mark the user's initial reflection as completed
    user = db.query(models.User).filter(
        models.User.id == user_id
    ).first()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User account not found."
        )

    user.initial_reflection_completed = True

    db.commit()

    return {
        "message": "Reflection saved successfully!",
        "initial_reflection_completed": True
    }

# retrieve a goal
@app.get("/goals")
def get_goals(
    life_area: str,
    http_request: Request,
    db: Session = Depends(get_db)
):
    user_id = http_request.session.get("user_id")

    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated."
        )

    goals = db.query(models.Goal).filter(
        models.Goal.user_id == user_id,
        models.Goal.life_area == life_area
    ).order_by(models.Goal.created_at.desc()).all()

    return [goal_response(goal) for goal in goals]

# creating a new goal
@app.post("/goals", status_code=status.HTTP_201_CREATED)
def create_goal(
    request: GoalRequest,
    http_request: Request,
    db: Session = Depends(get_db)
):
    user_id = http_request.session.get("user_id")

    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated."
        )

    new_goal = models.Goal(
        user_id=user_id,
        life_area=request.life_area,
        title=request.title.strip(),
        description=request.description.strip(),
        why_it_matters=request.why_it_matters.strip(),
        action_plan=request.action_plan.strip()
    )

    # Add the habits associated with this goal
    for habit_data in request.habits:
        new_habit = models.Habit(
            name=habit_data.name.strip(),
            description=habit_data.description.strip()
        )
        new_goal.habits.append(new_habit)

    db.add(new_goal)
    db.commit()
    db.refresh(new_goal)

    return {
        "message": "Goal created successfully!",
        "goal": goal_response(new_goal)
    }

# updating a goal with goal_id
@app.put("/goals/{goal_id}")
def update_goal(
    goal_id: int,
    request: GoalRequest,
    http_request: Request,
    db: Session = Depends(get_db)
):
    user_id = http_request.session.get("user_id")

    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated."
        )

    goal = db.query(models.Goal).filter(
        models.Goal.id == goal_id,
        models.Goal.user_id == user_id
    ).first()

    if not goal:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Goal not found."
        )

    goal.life_area = request.life_area
    goal.title = request.title.strip()
    goal.description = request.description.strip()
    goal.why_it_matters = request.why_it_matters.strip()
    goal.action_plan = request.action_plan.strip()

    # Keep existing habits where possible, update their details,
    # add new ones, and remove habits omitted from the request.
    existing_habits = {
        habit.id: habit for habit in goal.habits
    }

    updated_habits = []

    for habit_data in request.habits:
        # checks 2 things if this habit has an id and if that id beleongs to existing habit of this goal
        if habit_data.id and habit_data.id in existing_habits:
            habit = existing_habits[habit_data.id]
            habit.name = habit_data.name.strip()
            habit.description = habit_data.description.strip()
        else:
            # if habit doesnt have id then its a new habit so create new habit object
            habit = models.Habit(
                name=habit_data.name.strip(),
                description=habit_data.description.strip()
            )

        updated_habits.append(habit)

    goal.habits = updated_habits

    db.commit()
    db.refresh(goal)

    return {
        "message": "Goal updated successfully!",
        "goal": goal_response(goal)
    }

# delete operation of one goal with goal_id
@app.delete("/goals/{goal_id}")
def delete_goal(
    goal_id: int,
    http_request: Request,
    db: Session = Depends(get_db)
):
    user_id = http_request.session.get("user_id")

    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated."
        )

    goal = db.query(models.Goal).filter(
        models.Goal.id == goal_id,
        models.Goal.user_id == user_id
    ).first()

    if not goal:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Goal not found."
        )

    db.delete(goal)
    db.commit()

    return {"message": "Goal deleted successfully!"}
