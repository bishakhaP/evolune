import os
import re
from fastapi import Depends, FastAPI, HTTPException, Request, status
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.sessions import SessionMiddleware
from pydantic import BaseModel, Field, field_validator
from sqlalchemy.orm import Session
from datetime import date
from sqlalchemy.exc import IntegrityError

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
    frequency_target: int = Field(default=7, ge=1, le=7)


class GoalRequest(BaseModel):
    life_area: str = Field(..., min_length=1, max_length=50)
    title: str = Field(..., min_length=1, max_length=150)
    description: str
    why_it_matters: str
    action_plan: str
    habits: list[HabitRequest] = Field(default_factory=list)

    # A goal can contain a list of habits and each habit must follow structure of defined in HabitRequest else that list is empty

class CreateHabitRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=150)
    description: str = ""
    goal_id: int | None = None
    frequency_target: int = Field(..., ge=1, le=7)

class HabitCompletionRequest(BaseModel):
    completion_date: date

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
                "description": habit.description or "",
                "frequency_target": habit.frequency_target
            }
            for habit in goal.habits
        ]
    }

# goal.habits give all the habits associated with that goal
# goal_response() converts the database relationship into a nested JSON structure that the frontend can understand.

# This uses a helper function to convert each SQLAlchemy object into a dictionary that FastAPI can return as JSON.
def habit_response(habit: models.Habit):
    return {
        "id": habit.id,
        "name": habit.name,
        "description": habit.description or "",
        "frequency_target": habit.frequency_target,
        "goal_id": habit.goal_id,
        "goal_title": habit.goal.title if habit.goal else None,
        "created_at": habit.created_at,
        "updated_at": habit.updated_at
    }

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

# Retrieve goals. If life_area is provided, filter by that area.
@app.get("/goals")
def get_goals(
    http_request: Request,
    life_area: str | None = None,
    db: Session = Depends(get_db)
):
    user_id = http_request.session.get("user_id")

    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated."
        )

    query = db.query(models.Goal).filter(
        models.Goal.user_id == user_id
    )

    if life_area:
        query = query.filter(models.Goal.life_area == life_area)

    goals = query.order_by(models.Goal.created_at.desc()).all()

    return [goal_response(goal) for goal in goals]


# Create a goal and its associated habits.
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

    for habit_data in request.habits:
        new_habit = models.Habit(
            user_id=user_id,
            name=habit_data.name.strip(),
            description=habit_data.description.strip(),
            frequency_target=habit_data.frequency_target
        )

        new_goal.habits.append(new_habit)

    db.add(new_goal)
    db.commit()
    db.refresh(new_goal)

    return {
        "message": "Goal created successfully!",
        "goal": goal_response(new_goal)
    }


# Update a goal and synchronise its habits.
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

    existing_habits = {
        habit.id: habit for habit in goal.habits
    }

    updated_habits = []
    submitted_ids = set()

    for habit_data in request.habits:

        if habit_data.id:
            if habit_data.id in submitted_ids:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="A habit was submitted more than once."
                )

            submitted_ids.add(habit_data.id)

        if habit_data.id and habit_data.id in existing_habits:
            habit = existing_habits[habit_data.id]
            habit.name = habit_data.name.strip()
            habit.description = habit_data.description.strip()
            habit.frequency_target = habit_data.frequency_target

        else:
            # A supplied ID that does not belong to this goal is rejected.
            if habit_data.id:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Invalid habit for this goal."
                )

            habit = models.Habit(
                user_id=user_id,
                name=habit_data.name.strip(),
                description=habit_data.description.strip(),
                frequency_target=habit_data.frequency_target
            )

        updated_habits.append(habit)

    # Existing habits omitted from the submitted list are removed.
    # Goal.habits has delete-orphan cascade configured.
    goal.habits = updated_habits

    db.commit()
    db.refresh(goal)

    return {
        "message": "Goal updated successfully!",
        "goal": goal_response(goal)
    }


# Delete a goal.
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


# Retrieve all active habits belonging to the logged-in user.
@app.get("/habits")
def get_habits(
    http_request: Request,
    db: Session = Depends(get_db)
):
    user_id = http_request.session.get("user_id")

    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated."
        )

    habits = db.query(models.Habit).filter(
        models.Habit.user_id == user_id,
        models.Habit.archived_at.is_(None)
    ).order_by(models.Habit.created_at.desc()).all()

    return [habit_response(habit) for habit in habits]


# Create a standalone habit or a habit associated with a goal.
@app.post("/habits", status_code=status.HTTP_201_CREATED)
def create_habit(
    request: CreateHabitRequest,
    http_request: Request,
    db: Session = Depends(get_db)
):
    user_id = http_request.session.get("user_id")

    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated."
        )

    selected_goal = None

    # If a goal was selected, verify that it belongs to this user.
    if request.goal_id is not None:
        selected_goal = db.query(models.Goal).filter(
            models.Goal.id == request.goal_id,
            models.Goal.user_id == user_id
        ).first()

        if not selected_goal:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Selected goal not found."
            )

    new_habit = models.Habit(
        user_id=user_id,
        goal_id=request.goal_id,
        name=request.name.strip(),
        description=request.description.strip(),
        frequency_target=request.frequency_target
    )

    db.add(new_habit)
    db.commit()
    db.refresh(new_habit)

    return {
        "message": "Habit created successfully!",
        "habit": habit_response(new_habit)
    }

# Retrieve the completion dates for all of the user's habits
# within the selected Monday-to-Sunday week.
@app.get("/habits/weekly-completions")
def get_weekly_completions(
    week_start: date,
    http_request: Request,
    db: Session = Depends(get_db)
):
    user_id = http_request.session.get("user_id")

    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated."
        )

    # The frontend must provide Monday as the start of the week.
    if week_start.weekday() != 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="week_start must be a Monday."
        )

    week_end = date.fromordinal(week_start.toordinal() + 7)

    records = (
        db.query(models.HabitCompletion)
        .join(
            models.Habit,
            models.HabitCompletion.habit_id == models.Habit.id
        )
        .filter(
            models.Habit.user_id == user_id,
            models.Habit.archived_at.is_(None),
            models.HabitCompletion.user_id == user_id,
            models.HabitCompletion.completion_date >= week_start,
            models.HabitCompletion.completion_date < week_end
        )
        .all()
    )

    # Group the dates by habit ID for convenient frontend lookup.
    completions = {}

    for record in records:
        habit_key = str(record.habit_id)

        if habit_key not in completions:
            completions[habit_key] = []

        completions[habit_key].append(
            record.completion_date.isoformat()
        )

    return {
        "week_start": week_start.isoformat(),
        "completions": completions
    }


# Mark a habit as completed on a particular calendar date.
@app.post(
    "/habits/{habit_id}/completions",
    status_code=status.HTTP_201_CREATED
)
def complete_habit(
    habit_id: int,
    request: HabitCompletionRequest,
    http_request: Request,
    db: Session = Depends(get_db)
):
    user_id = http_request.session.get("user_id")

    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated."
        )

    habit = db.query(models.Habit).filter(
        models.Habit.id == habit_id,
        models.Habit.user_id == user_id,
        models.Habit.archived_at.is_(None)
    ).first()

    if not habit:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Habit not found."
        )

    # Avoid creating a duplicate if the date is already completed.
    existing = db.query(models.HabitCompletion).filter(
        models.HabitCompletion.habit_id == habit_id,
        models.HabitCompletion.user_id == user_id,
        models.HabitCompletion.completion_date == request.completion_date
    ).first()

    if existing:
        return {
            "message": "Habit already completed for this date.",
            "completion_date": existing.completion_date.isoformat()
        }

    completion = models.HabitCompletion(
        habit_id=habit_id,
        user_id=user_id,
        completion_date=request.completion_date
    )

    db.add(completion)

    try:
        db.commit()
    except IntegrityError:
        # The unique constraint also protects against simultaneous requests.
        db.rollback()

        existing = db.query(models.HabitCompletion).filter(
            models.HabitCompletion.habit_id == habit_id,
            models.HabitCompletion.user_id == user_id,
            models.HabitCompletion.completion_date == request.completion_date
        ).first()

        if not existing:
            raise

    return {
        "message": "Habit marked as completed.",
        "completion_date": request.completion_date.isoformat()
    }


# Undo a habit completion for a particular calendar date.
@app.delete("/habits/{habit_id}/completions/{completion_date}")
def undo_habit_completion(
    habit_id: int,
    completion_date: date,
    http_request: Request,
    db: Session = Depends(get_db)
):
    user_id = http_request.session.get("user_id")

    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated."
        )

    # Verify that the habit belongs to the logged-in user.
    habit = db.query(models.Habit).filter(
        models.Habit.id == habit_id,
        models.Habit.user_id == user_id,
        models.Habit.archived_at.is_(None)
    ).first()

    if not habit:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Habit not found."
        )

    completion = db.query(models.HabitCompletion).filter(
        models.HabitCompletion.habit_id == habit_id,
        models.HabitCompletion.user_id == user_id,
        models.HabitCompletion.completion_date == completion_date
    ).first()

    if not completion:
        return {"message": "Completion was already removed."}

    db.delete(completion)
    db.commit()

    return {"message": "Habit completion removed."}