
from datetime import datetime, timezone
from sqlalchemy import (
    Boolean, Column, Date, DateTime, ForeignKey,
    Integer, String, JSON, UniqueConstraint
)
from sqlalchemy.orm import relationship
from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(50), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    initial_reflection_completed = Column(
        Boolean,
        nullable=False,
        default=False,
        server_default="false"
    )



#stores a complete reflection with all answers in one row
class Reflection(Base):
    __tablename__ = "reflections"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        unique=True,
        nullable=False
    )
# Entire json containing all questions answers, removed and new added stuff are store with json
    prompts = Column(JSON, nullable=False)

    updated_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False
    )



# Stores individual goals belonging to users
class Goal(Base):
    __tablename__ = "goals"

    id = Column(Integer, primary_key=True, index=True)
# one user can have many goals
    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    life_area = Column(String(50), nullable=False)

    title = Column(String(150), nullable=False)
    description = Column(String, nullable=False)
    why_it_matters = Column(String, nullable=False)
    action_plan = Column(String, nullable=False)

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    updated_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False
    )
    habits = relationship(
        "Habit",
        back_populates="goal",
        cascade="all, delete-orphan"
    )
# we added relationship so now Goal.habits lets us access all habits of that goal


class Habit(Base):
    __tablename__ = "habits"

    id = Column(Integer, primary_key=True, index=True)

    # Owner of the habit, whether standalone or linked to a goal.
    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    # Optional: a habit does not have to belong to a goal.
    goal_id = Column(
        Integer,
        ForeignKey("goals.id"),
        nullable=True,
        index=True
    )

    name = Column(String(150), nullable=False)
    description = Column(String, nullable=True)

    # Number of times the habit is intended to be done each week.
    frequency_target = Column(
        Integer,
        nullable=False,
        default=7,
        server_default="7"
    )

    created_at = Column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc)
    )

    updated_at = Column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc)
    )

    archived_at = Column(DateTime(timezone=True), nullable=True)

    # Keep the Goal relationship. Do not add a User relationship.
    goal = relationship("Goal", back_populates="habits")

    completions = relationship(
        "HabitCompletion",
        back_populates="habit",
        cascade="all, delete-orphan"
    )


class HabitCompletion(Base):
    __tablename__ = "habit_completions"

    id = Column(Integer, primary_key=True, index=True)

    habit_id = Column(
        Integer,
        ForeignKey("habits.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    completion_date = Column(Date, nullable=False)

    completed_at = Column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc)
    )

    habit = relationship("Habit", back_populates="completions")

    __table_args__ = (
        UniqueConstraint(
            "habit_id",
            "completion_date",
            name="uq_habit_completion_date"
        ),
    )

    # Habit.goal lets us access the goal of that habit
    # We have a relationship between habits and goals
