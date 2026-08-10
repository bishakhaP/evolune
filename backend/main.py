import re
from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator
from typing import Dict

# Simple regex for basic email format verification (user@example.com)
EMAIL_REGEX = r"^[^@]+@[^@]+\.[^@]+$"

# -----------------------------------------------------------------------------
# 1. Initialize FastAPI Application & Configure CORS
# -----------------------------------------------------------------------------
app = FastAPI(
    title="Evolune API",
    description="Minimal FastAPI backend for Evolune (Signup & Login)",
    version="1.0.0",
)

# CORS (Cross-Origin Resource Sharing) middleware allows your React frontend
# (running on http://localhost:3000) to communicate with this FastAPI server.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],  # Allow all HTTP methods (GET, POST, OPTIONS, etc.)
    allow_headers=["*"],  # Allow all request headers
)

# -----------------------------------------------------------------------------
# 2. In-Memory Database (Temporary Storage)
# -----------------------------------------------------------------------------
# Dictionary structure: { "user@example.com": { "name": "...", "email": "...", "password": "..." } }
# Note: Data in this dictionary is stored in memory and will reset if the server restarts.
users_db: Dict[str, dict] = {}


# -----------------------------------------------------------------------------
# 3. Pydantic Schemas for Request Validation & Responses
# -----------------------------------------------------------------------------
class SignupRequest(BaseModel):
    """
    Schema for user signup requests.
    Pydantic automatically validates input fields and data types.
    """
    name: str = Field(..., min_length=1, max_length=50, description="User's full name")
    email: str = Field(..., description="User's email address")
    password: str = Field(..., min_length=6, description="Password (must be at least 6 characters)")

    @field_validator("email")
    @classmethod
    def validate_email(cls, v: str) -> str:
        clean_email = v.strip().lower()
        if not re.match(EMAIL_REGEX, clean_email):
            raise ValueError("Please provide a valid email address.")
        return clean_email


class LoginRequest(BaseModel):
    """
    Schema for user login requests.
    """
    email: str = Field(..., description="User's email address")
    password: str = Field(..., min_length=1, description="User's password")

    @field_validator("email")
    @classmethod
    def validate_email(cls, v: str) -> str:
        clean_email = v.strip().lower()
        if not re.match(EMAIL_REGEX, clean_email):
            raise ValueError("Please provide a valid email address.")
        return clean_email



# -----------------------------------------------------------------------------
# 4. API Endpoints
# -----------------------------------------------------------------------------
@app.get("/", summary="Health Check")
def read_root():
    """
    Root health check endpoint to confirm the server is running.
    """
    return {"status": "online", "message": "Welcome to Evolune API!"}


@app.post(
    "/signup",
    status_code=status.HTTP_201_CREATED,
    response_model=dict,
    summary="Register a new user",
)
def signup(request: SignupRequest):
    """
    Endpoint for user registration:
    1. Validates input format via Pydantic (name, email, password min length).
    2. Checks if email already exists in `users_db`.
    3. If email exists, returns HTTP 400 Bad Request error.
    4. If new, stores user in memory and returns HTTP 201 Created.
    """
    # Normalize email to lowercase for consistent dictionary keys
    user_email = request.email.lower()

    # Check if user already exists
    if user_email in users_db:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email already exists."
        )

    # Save user to in-memory database
    users_db[user_email] = {
        "name": request.name.strip(),
        "email": user_email,
        "password": request.password,  # Stored directly for initial simple setup
    }

    # Return success response with HTTP 201 status code
    return {
        "message": "User registered successfully!",
        "user": {
            "name": users_db[user_email]["name"],
            "email": users_db[user_email]["email"],
        }
    }


@app.post(
    "/login",
    status_code=status.HTTP_200_OK,
    response_model=dict,
    summary="Authenticate an existing user",
)
def login(request: LoginRequest):
    """
    Endpoint for user authentication:
    1. Looks up user by email in `users_db`.
    2. Verifies that the password matches.
    3. Returns HTTP 200 OK on success, or HTTP 401 Unauthorized on failure.
    """
    user_email = request.email.lower()

    # Look up user in in-memory database
    user = users_db.get(user_email)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password."
        )

    # Validate password match
    if user["password"] != request.password:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password."
        )

    # Return success response with HTTP 200 status code
    return {
        "message": "Login successful!",
        "user": {
            "name": user["name"],
            "email": user["email"]
        }
    }
