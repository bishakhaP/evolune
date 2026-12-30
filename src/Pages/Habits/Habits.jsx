
import React, { useEffect, useState } from 'react';
import { API_BASE_URL } from '../../config';
import './Habits.css';

const emptyHabit = {
    name: '',
    description: '',
    goal_id: '',
    frequency_target: 7,
};

const frequencyOptions = [
    { value: 7, label: 'Daily' },
    { value: 6, label: '6 times a week' },
    { value: 5, label: '5 times a week' },
    { value: 4, label: '4 times a week' },
    { value: 3, label: '3 times a week' },
    { value: 2, label: '2 times a week' },
    { value: 1, label: 'Once a week' },
];

// Keep these aligned with the life-area definitions in Goals.jsx.
const lifeAreaStyles = {
    'health-wellbeing': {
        icon: '✿',
        theme: 'sage',
        title: 'Health & Well-being',
    },
    'career-studies': {
        icon: '✧',
        theme: 'peach',
        title: 'Career & Studies',
    },
    'personal-growth': {
        icon: '✦',
        theme: 'lavender',
        title: 'Personal Growth',
    },
    relationships: {
        icon: '♡',
        theme: 'rose',
        title: 'Relationships',
    },
    finance: {
        icon: '◈',
        theme: 'blue',
        title: 'Finance',
    },
    'experiences-lifestyle': {
        icon: '☼',
        theme: 'pink',
        title: 'Experiences & Lifestyle',
    },
};

const standaloneStyle = {
    icon: '✿',
    theme: 'standalone',
};

function getLocalDateString(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

function getMonday(date) {
    const monday = new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate()
    );

    const day = monday.getDay();
    const difference = day === 0 ? -6 : 1 - day;

    monday.setDate(monday.getDate() + difference);
    return monday;
}

function getWeekDates() {
    const monday = getMonday(new Date());

    return Array.from({ length: 7 }, (_, index) => {
        const date = new Date(monday);
        date.setDate(monday.getDate() + index);

        return {
            date: getLocalDateString(date),
            weekday: date.toLocaleDateString('en-US', {
                weekday: 'short',
            }),
            dayNumber: date.getDate(),
            isToday: getLocalDateString(date) === getLocalDateString(new Date()),
        };
    });
}

function Habits() {
    // habits store the habits that will appear in the list
    // goals stores the goals that appear inside the forms dropdown
    const [habits, setHabits] = useState([]);
    const [goals, setGoals] = useState([]);
    const [completions, setCompletions] = useState({});

    const [habitForm, setHabitForm] = useState(emptyHabit);
    const [showForm, setShowForm] = useState(false);

    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [message, setMessage] = useState('');
    const [trackingHabitId, setTrackingHabitId] = useState(null);

    // Calculate the current week using local calendar dates.
    const weekDates = getWeekDates();
    const weekStart = weekDates[0].date;

    // Load habits, goals and their existing completion records.
    useEffect(() => {
        const loadPageData = async () => {
            setIsLoading(true);
            setMessage('');

            try {
                const [
                    habitsResponse,
                    goalsResponse,
                    completionsResponse,
                ] = await Promise.all([
                    fetch(`${API_BASE_URL}/habits`, {
                        credentials: 'include',
                    }),
                    fetch(`${API_BASE_URL}/goals`, {
                        credentials: 'include',
                    }),
                    fetch(
                        `${API_BASE_URL}/habits/weekly-completions?week_start=${weekStart}`,
                        { credentials: 'include' }
                    ),
                ]);

                const [habitsData, goalsData, completionsData] =
                    await Promise.all([
                        habitsResponse.json(),
                        goalsResponse.json(),
                        completionsResponse.json(),
                    ]);

                if (!habitsResponse.ok) {
                    throw new Error(
                        habitsData.detail || 'Could not load your habits.'
                    );
                }

                if (!goalsResponse.ok) {
                    throw new Error(
                        goalsData.detail || 'Could not load your goals.'
                    );
                }

                if (!completionsResponse.ok) {
                    throw new Error(
                        completionsData.detail ||
                        'Could not load your weekly progress.'
                    );
                }

                setHabits(habitsData);
                setGoals(goalsData);
                setCompletions(completionsData.completions || {});
            } catch (error) {
                console.error('Habits page loading failed:', error);
                setMessage(error.message);
            } finally {
                setIsLoading(false);
            }
        };

        loadPageData();
    }, [weekStart]);

    const handleFormChange = (event) => {
        const { name, value } = event.target;

        setHabitForm((current) => ({
            ...current,
            [name]: name === 'frequency_target'
                ? Number(value)
                : value,
        }));
    };

    const handleOpenForm = () => {
        setHabitForm(emptyHabit);
        setMessage('');
        setShowForm(true);
    };

    const handleCloseForm = () => {
        setHabitForm(emptyHabit);
        setMessage('');
        setShowForm(false);
    };

    const handleSaveHabit = async (event) => {
        event.preventDefault();

        if (!habitForm.name.trim()) {
            setMessage('Please give your habit a name.');
            return;
        }

        setIsSaving(true);
        setMessage('');

        const habitData = {
            name: habitForm.name.trim(),
            description: habitForm.description.trim(),
            goal_id: habitForm.goal_id
                ? Number(habitForm.goal_id)
                : null,
            frequency_target: Number(habitForm.frequency_target),
        };

        try {
            const response = await fetch(`${API_BASE_URL}/habits`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify(habitData),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || 'Could not save your habit.');
            }

            setHabits((current) => [data.habit, ...current]);
            setHabitForm(emptyHabit);
            setShowForm(false);
            setMessage('');
        } catch (error) {
            console.error('Habit saving failed:', error);
            setMessage(error.message);
        } finally {
            setIsSaving(false);
        }
    };

    const getFrequencyLabel = (frequency) => {
        return frequencyOptions.find(
            (option) => option.value === frequency
        )?.label || 'Daily';
    };

    const getHabitStyle = (habit) => {
        if (!habit.goal_id) {
            return standaloneStyle;
        }

        const goal = goals.find(
            (item) => item.id === habit.goal_id
        );

        return lifeAreaStyles[goal?.life_area] || standaloneStyle;
    };

    const isCompleted = (habitId, date) => {
        return (completions[String(habitId)] || []).includes(date);
    };

    const handleToggleCompletion = async (habit, date) => {
        if (trackingHabitId !== null) return;

        const habitId = habit.id;
        const currentlyCompleted = isCompleted(habitId, date);

        setTrackingHabitId(habitId);
        setMessage('');

        // Update the interface immediately, then reconcile with the server.
        setCompletions((current) => {
            const updated = { ...current };
            const dates = [...(updated[String(habitId)] || [])];

            if (currentlyCompleted) {
                updated[String(habitId)] = dates.filter(
                    (item) => item !== date
                );
            } else {
                updated[String(habitId)] = [...dates, date];
            }

            return updated;
        });

        try {
            const response = currentlyCompleted
                ? await fetch(
                    `${API_BASE_URL}/habits/${habitId}/completions/${date}`,
                    {
                        method: 'DELETE',
                        credentials: 'include',
                    }
                )
                : await fetch(
                    `${API_BASE_URL}/habits/${habitId}/completions`,
                    {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        credentials: 'include',
                        body: JSON.stringify({
                            completion_date: date,
                        }),
                    }
                );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.detail || 'Could not update your habit.'
                );
            }
        } catch (error) {
            // Restore the previous state if the server request fails.
            setCompletions((current) => {
                const updated = { ...current };
                const dates = [...(updated[String(habitId)] || [])];

                if (currentlyCompleted) {
                    if (!dates.includes(date)) {
                        updated[String(habitId)] = [...dates, date];
                    }
                } else {
                    updated[String(habitId)] = dates.filter(
                        (item) => item !== date
                    );
                }

                return updated;
            });

            console.error('Habit tracking failed:', error);
            setMessage(error.message);
        } finally {
            setTrackingHabitId(null);
        }
    };

    return (
        <div className="habits-page">
            <section className="habits-intro">
                <p className="habits-eyebrow">
                    SMALL STEPS, GENTLY REPEATED
                </p>

                <h1>Habits that shape your days.</h1>

                <p>
                    Create routines that support your goals and make
                    space for the things that matter.
                </p>
            </section>

            <div className="habits-divider" aria-hidden="true">
                <span>· ✿ ·</span>
            </div>

            <section className="habits-section">
                <div className="habits-section-heading">
                    <div>
                        <p>The little things you want to make room for.</p>
                    </div>

                    {!showForm && (
                        <button
                            type="button"
                            className="add-habit-page-button"
                            onClick={handleOpenForm}
                        >
                            + Add a habit
                        </button>
                    )}
                </div>

                {showForm && (
                    <form
                        className="habit-page-form"
                        onSubmit={handleSaveHabit}
                    >
                        <div className="habit-page-form-header">
                            <h3>A new habit</h3>

                            <button
                                type="button"
                                onClick={handleCloseForm}
                                aria-label="Close form"
                            >
                                ×
                            </button>
                        </div>

                        <div className="habit-page-field">
                            <label htmlFor="habit-name">Habit name</label>
                            <input
                                id="habit-name"
                                name="name"
                                value={habitForm.name}
                                onChange={handleFormChange}
                                placeholder="e.g. Read for 20 minutes"
                                maxLength={150}
                                required
                            />
                        </div>

                        <div className="habit-page-field">
                            <label htmlFor="habit-description">
                                Description (optional)
                            </label>
                            <textarea
                                id="habit-description"
                                name="description"
                                value={habitForm.description}
                                onChange={handleFormChange}
                                placeholder="Add a little more detail..."
                                rows="3"
                            />
                        </div>

                        <div className="habit-page-field">
                            <label htmlFor="habit-goal">
                                Associated goal (optional)
                            </label>
                            <select
                                id="habit-goal"
                                name="goal_id"
                                value={habitForm.goal_id}
                                onChange={handleFormChange}
                            >
                                <option value="">
                                    No associated goal — standalone habit
                                </option>

                                {goals.map((goal) => (
                                    <option key={goal.id} value={goal.id}>
                                        {goal.title}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="habit-page-field">
                            <label htmlFor="habit-frequency">
                                How often would you like to do this?
                            </label>
                            <select
                                id="habit-frequency"
                                name="frequency_target"
                                value={habitForm.frequency_target}
                                onChange={handleFormChange}
                                required
                            >
                                {frequencyOptions.map((option) => (
                                    <option
                                        key={option.value}
                                        value={option.value}
                                    >
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {message && (
                            <p className="habit-page-message error">
                                {message}
                            </p>
                        )}

                        <div className="habit-page-form-actions">
                            <button
                                type="button"
                                className="cancel-habit-button"
                                onClick={handleCloseForm}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="save-habit-button"
                                disabled={isSaving}
                            >
                                {isSaving ? 'Saving...' : 'Save habit'}
                            </button>
                        </div>
                    </form>
                )}

                {isLoading && (
                    <p className="habits-status-message">
                        Gathering your habits...
                    </p>
                )}

                {!isLoading && habits.length > 0 && (
                    <div className="habits-tracker">
                        {/* One shared header for the entire habit list */}
                        <div className="habits-tracker-header">
                            <div className="tracker-habit-heading">
                                <h2>Your habits</h2>
                            </div>

                            <div className="tracker-days-heading">
                                {weekDates.map((day) => (
                                    <div
                                        className={`tracker-day ${day.isToday ? 'is-today' : ''}`}
                                        key={day.date}
                                    >
                                        <strong>{day.dayNumber}</strong>
                                    </div>
                                ))}
                            </div>

                            <div className="tracker-count-heading">
                                <span>DONE</span>
                            </div>
                        </div>
                        <div className="habits-list">
                            {habits.map((habit) => {
                                const habitStyle = getHabitStyle(habit);

                                const associatedGoal = goals.find(
                                    (goal) => goal.id === habit.goal_id
                                );

                                const completedDates =
                                    completions[String(habit.id)] || [];

                                const completedCount = completedDates.length;
                                return (
                                    <article
                                        className={`habit-list-item theme-${habitStyle.theme}`}
                                        key={habit.id}
                                    >
                                        <div className="habit-info">
                                            <div className="habit-list-marker">
                                                {habitStyle.icon}
                                            </div>

                                            <div className="habit-list-content">
                                                <h3>{habit.name}</h3>

                                                {associatedGoal && (
                                                    <p className="habit-goal-title">
                                                        {associatedGoal.title}
                                                    </p>
                                                )}

                                                {habit.description && (
                                                    <p className="habit-description">
                                                        {habit.description}
                                                    </p>
                                                )}

                                                <div className="habit-list-meta">
                                                    <span>
                                                        {getFrequencyLabel(
                                                            habit.frequency_target
                                                        )}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="habit-week-circles">
                                            {weekDates.map((day) => {
                                                const completed = isCompleted(
                                                    habit.id,
                                                    day.date
                                                );

                                                return (

                                                    <button
                                                        type="button"
                                                        key={day.date}
                                                        className={`habit-day-circle ${completed ? 'completed' : ''}`}
                                                        onClick={() =>
                                                            handleToggleCompletion(
                                                                habit,
                                                                day.date
                                                            )
                                                        }
                                                        disabled={trackingHabitId !== null}
                                                        aria-label={`${habit.name}: ${completed ? 'Undo completion' : 'Mark complete'} for ${day.weekday}, ${day.date}`}
                                                        aria-pressed={completed}
                                                    >
                                                        {completed ? '✓' : day.weekday.charAt(0)}
                                                    </button>

                                                );
                                            })}
                                        </div>

                                        <div className="habit-week-count">
                                            <strong>{completedCount}</strong>
                                            <span>
                                                / {habit.frequency_target}
                                            </span>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    </div>
                )}

                {!isLoading && habits.length === 0 && !showForm && (
                    <div className="habits-empty-state">
                        <span>✿</span>
                        <h3>A little routine begins here.</h3>
                        <p>
                            You haven't added any habits yet.
                            Choose one small thing you'd like to
                            make part of your day.
                        </p>

                        <button
                            type="button"
                            className="add-habit-page-button"
                            onClick={handleOpenForm}
                        >
                            + Create your first habit
                        </button>
                    </div>
                )}

                {message && !showForm && (
                    <p className="habit-page-message error">
                        {message}
                    </p>
                )}
            </section>
        </div>
    );
}

export default Habits;
