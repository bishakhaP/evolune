
import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from '../../config';
import './Goals.css';

// Initial life areas
const lifeAreas = [
    {
        id: 1,
        key: 'health-wellbeing',
        title: 'Health & Well-being',
        description: 'Take care of your body, mind and overall well-being.',
        icon: '✿',
        theme: 'sage',
    },
    {
        id: 2,
        key: 'career-studies',
        title: 'Career & Studies',
        description: 'Explore your ambitions and build the future you want.',
        icon: '✧',
        theme: 'peach',
    },
    {
        id: 3,
        key: 'personal-growth',
        title: 'Personal Growth',
        description: 'Learn new things, develop skills and discover yourself.',
        icon: '✦',
        theme: 'lavender',
    },
    {
        id: 4,
        key: 'relationships',
        title: 'Relationships',
        description: 'Nurture meaningful connections with the people in your life.',
        icon: '♡',
        theme: 'rose',
    },
    {
        id: 5,
        key: 'finance',
        title: 'Finance',
        description: 'Work towards financial stability and independence.',
        icon: '◈',
        theme: 'blue',
    },
    {
        id: 6,
        key: 'experiences-lifestyle',
        title: 'Experiences & Lifestyle',
        description: 'Make room for adventures, hobbies and things you love.',
        icon: '☼',
        theme: 'pink',
    },
];

// Empty form values
const emptyGoal = {
    title: '',
    description: '',
    why_it_matters: '',
    action_plan: '',
    habits: [],
};

function Goals() {
    const [selectedArea, setSelectedArea] = useState(null);

    // Stores goals belonging to the selected life area
    const [goals, setGoals] = useState([]);

    // Stores the goal form data
    const [goalForm, setGoalForm] = useState(emptyGoal);

    // Tracks whether the form is open and which goal is being edited
    const [showForm, setShowForm] = useState(false);
    const [editingGoal, setEditingGoal] = useState(null);

    // Loading, saving and error messages
    // isLoading means the app is retriveing goal form backend
    // isSaving means the app is sending a new or updated goal to backend
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [message, setMessage] = useState('');

    // Load goals whenever a life area is selected
    useEffect(() => {
        if (!selectedArea) {
            setGoals([]);
            return;
        }

        const loadGoals = async () => {
            setIsLoading(true);
            setMessage('');

            try {
                const response = await fetch(
                    `${API_BASE_URL}/goals?life_area=${selectedArea.key}`,
                    { credentials: 'include' }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.detail || 'Could not load goals.');
                }

                setGoals(data);

            } catch (error) {
                console.error('Goal loading failed:', error);
                setMessage(error.message);
            } finally {
                setIsLoading(false);
            }
        };

        loadGoals();
    }, [selectedArea]);
    // when there is a change in selectedArea this useEffect is made to run

    // Update a field in the goal form
    const handleFormChange = (event) => {
        const { name, value } = event.target;

        setGoalForm({
            ...goalForm,
            [name]: value,
        });
    };

    // Update a particular habit's name or description
    const handleHabitChange = (index, event) => {
        const { name, value } = event.target;

        const updatedHabits = [...goalForm.habits];

        updatedHabits[index] = {
            ...updatedHabits[index],
            [name]: value,
        };

        setGoalForm({
            ...goalForm,
            habits: updatedHabits,
        });
    };

    // Add a new empty habit
    const handleAddHabit = () => {
        setGoalForm({
            ...goalForm,
            habits: [
                ...goalForm.habits,
                {
                    name: '',
                    description: '',
                    frequency_target: 7,
                },
            ],
        });
    };

    // Remove a habit from the form
    const handleRemoveHabit = (index) => {
        const updatedHabits = goalForm.habits.filter(
            (_, habitIndex) => habitIndex !== index
        );

        setGoalForm({
            ...goalForm,
            habits: updatedHabits,
        });
    };

    // Open a fresh goal form
    const handleAddGoal = () => {
        setGoalForm(emptyGoal);
        setEditingGoal(null);
        setMessage('');
        setShowForm(true);
    };

    // Open the form with an existing goal's information
    const handleEditGoal = (goal) => {
        setGoalForm({
            title: goal.title,
            description: goal.description || '',
            why_it_matters: goal.why_it_matters || '',
            action_plan: goal.action_plan || '',
            habits: (goal.habits || []).map((habit) => ({
                ...habit,
                description: habit.description || '',
                frequency_target: habit.frequency_target ?? 7,
            })),
        });

        setEditingGoal(goal);
        setMessage('');
        setShowForm(true);
    };

    // Close the form
    const handleCancelForm = () => {
        setShowForm(false);
        setEditingGoal(null);
        setGoalForm(emptyGoal);
        setMessage('');
    };

    // Create a new goal or update an existing one
    const handleSaveGoal = async (event) => {
        event.preventDefault();

        if (!goalForm.title.trim()) {
            setMessage('Please give your goal a title.');
            return;
        }

        const hasInvalidHabit = goalForm.habits.some(
            (habit) => !habit.name.trim()
        );

        if (hasInvalidHabit) {
            setMessage('Please give every habit a name, or remove the empty habit.');
            return;
        }
        setIsSaving(true);
        setMessage('');

        const goalData = {
            ...goalForm,
            life_area: selectedArea.key,
        };

        try {
            const url = editingGoal
                ? `${API_BASE_URL}/goals/${editingGoal.id}`
                : `${API_BASE_URL}/goals`;

            const response = await fetch(url, {
                method: editingGoal ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify(goalData),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || 'Could not save your goal.');
            }

            // Reload the goals after saving
            const goalsResponse = await fetch(
                `${API_BASE_URL}/goals?life_area=${selectedArea.key}`,
                { credentials: 'include' }
            );

            const updatedGoals = await goalsResponse.json();

            if (!goalsResponse.ok) {
                throw new Error('Goal saved, but could not refresh the list.');
            }

            setGoals(updatedGoals);
            setShowForm(false);
            setEditingGoal(null);
            setGoalForm(emptyGoal);
            setMessage('');

        } catch (error) {
            console.error('Goal saving failed:', error);
            setMessage(error.message);
        } finally {
            setIsSaving(false);
        }
    };

    // Delete a goal
    const handleDeleteGoal = async (goalId) => {
        const confirmed = window.confirm(
            'Are you sure you want to delete this goal?'
        );

        if (!confirmed) return;

        setMessage('');

        try {
            const response = await fetch(
                `${API_BASE_URL}/goals/${goalId}`,
                {
                    method: 'DELETE',
                    credentials: 'include',
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || 'Could not delete your goal.');
            }

            setGoals(goals.filter((goal) => goal.id !== goalId));

        } catch (error) {
            console.error('Goal deletion failed:', error);
            setMessage(error.message);
        }
    };

    // Showing one life area particularly
    if (selectedArea) {
        return (
            <div className={`goals-page goals-page--area goals-page--${selectedArea.theme}`}>
                <svg className={`goals-corner goals-corner--area ${selectedArea.theme}`} viewBox="0 0 120 120" aria-hidden="true">
                    <path d="M98 16C78 28 64 46 54 68" />
                    <path d="M74 36c-12-2-20-10-21-21 12 1 20 9 21 21Z" />
                    <path d="M64 52c12 2 22-4 26-15-12-2-22 4-26 15Z" />
                    <circle cx="102" cy="14" r="2.8" />
                </svg>

                <button
                    className="goals-back-button"
                    onClick={() => {
                        setSelectedArea(null);
                        setShowForm(false);
                        setMessage('');
                    }}
                >
                    ← Back to all areas
                </button>

                <section className={`goals-area-header goals-area-header--${selectedArea.theme}`}>
                    <div className="goals-area-title-row">
                        <span className={`goals-area-icon ${selectedArea.theme}`}>
                            {selectedArea.icon}
                        </span>

                        <h1>{selectedArea.title}</h1>
                    </div>

                    <p>{selectedArea.description}</p>
                </section>

                <section className="area-goals-section">

                    <div className="area-goals-heading">
                        <div>
                            <h2>Your goals</h2>
                            <p>The things you'd like to work towards in this area.</p>
                        </div>
                    </div>

                    {/* Goal creation and editing form */}
                    {showForm && (
                        <form className="goal-form" onSubmit={handleSaveGoal}>
                            <div className="goal-form-header">
                                <button
                                    type="button"
                                    className="goal-form-close"
                                    onClick={handleCancelForm}
                                    aria-label="Close form"
                                >
                                    ×
                                </button>
                            </div>

                            <div className="goal-form-field">
                                <label htmlFor="goal-title">
                                    What would you like to achieve?
                                </label>

                                <input
                                    id="goal-title"
                                    name="title"
                                    value={goalForm.title}
                                    onChange={handleFormChange}
                                    placeholder="Give your goal a title..."
                                    maxLength={150}
                                    required
                                />
                            </div>

                            <div className="goal-form-field">
                                <label htmlFor="goal-description">
                                    What does this goal look like for you?
                                </label>

                                <textarea
                                    id="goal-description"
                                    name="description"
                                    value={goalForm.description}
                                    onChange={handleFormChange}
                                    placeholder="Describe what you want to accomplish..."
                                    rows="4"
                                />
                            </div>

                            <div className="goal-form-row">
                                <div className="goal-form-field">
                                    <label htmlFor="goal-why">
                                        Why does this matter to you?
                                    </label>

                                    <textarea
                                        id="goal-why"
                                        name="why_it_matters"
                                        value={goalForm.why_it_matters}
                                        onChange={handleFormChange}
                                        placeholder="Write what makes this meaningful to you..."
                                        rows="4"
                                    />
                                </div>

                                <div className="goal-form-field">
                                    <label htmlFor="goal-action">
                                        How would you like to work towards it?
                                    </label>

                                    <textarea
                                        id="goal-action"
                                        name="action_plan"
                                        value={goalForm.action_plan}
                                        onChange={handleFormChange}
                                        placeholder="Think about the steps you could take..."
                                        rows="4"
                                    />
                                </div>
                            </div>



                            {/* Habits supporting this goal */}
                            <div className="goal-habits-section">

                                <div className="goal-habits-heading">
                                    <h3>Habits supporting this goal</h3>
                                    <p>
                                        Small actions that can help you move towards this goal.
                                    </p>
                                </div>

                                {goalForm.habits.map((habit, index) => (
                                    <div className="goal-habit-form-card" key={habit.id || index}>

                                        <div className="goal-habit-form-header">
                                            <span className="habit-number">
                                                {String(index + 1).padStart(2, '0')}
                                            </span>

                                            <button
                                                type="button"
                                                onClick={() => handleRemoveHabit(index)}
                                            >
                                                Remove
                                            </button>
                                        </div>

                                        <div className="goal-form-field">
                                            <label htmlFor={`habit-name-${index}`}>
                                                Habit name
                                            </label>

                                            <input
                                                id={`habit-name-${index}`}
                                                name="name"
                                                value={habit.name}
                                                onChange={(event) => handleHabitChange(index, event)}
                                                placeholder="e.g. Read for 20 minutes"
                                                maxLength={150}
                                                required
                                            />
                                        </div>

                                        <div className="goal-form-field">
                                            <label htmlFor={`habit-description-${index}`}>
                                                Description (optional)
                                            </label>

                                            <textarea
                                                id={`habit-description-${index}`}
                                                name="description"
                                                value={habit.description || ''}
                                                onChange={(event) => handleHabitChange(index, event)}
                                                placeholder="Add a little more detail..."
                                                rows="2"
                                            />
                                        </div>

                                        <div className="goal-form-field">
                                            <label htmlFor={`habit-frequency-${index}`}>
                                                How often would you like to do this?
                                            </label>

                                            <select
                                                id={`habit-frequency-${index}`}
                                                name="frequency_target"
                                                value={habit.frequency_target ?? 7}
                                                onChange={(event) => handleHabitChange(index, event)}
                                            >
                                                <option value={7}>Daily</option>
                                                <option value={6}>6 times a week</option>
                                                <option value={5}>5 times a week</option>
                                                <option value={4}>4 times a week</option>
                                                <option value={3}>3 times a week</option>
                                                <option value={2}>2 times a week</option>
                                                <option value={1}>Once a week</option>
                                            </select>
                                        </div>

                                    </div>
                                ))}

                                <button
                                    type="button"
                                    className="add-habit-button"
                                    onClick={handleAddHabit}
                                >
                                    + Add a habit
                                </button>

                            </div>



                            {message && (
                                <p className="goal-message error">{message}</p>
                            )}

                            <div className="goal-form-actions">
                                <button
                                    type="button"
                                    className="cancel-goal-button"
                                    onClick={handleCancelForm}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="save-goal-button"
                                    disabled={isSaving}
                                >
                                    {isSaving
                                        ? 'Saving...'
                                        : editingGoal
                                            ? 'Save changes'
                                            : 'Save goal'}
                                </button>
                            </div>
                        </form>
                    )}

                    {/* Loading state */}
                    {isLoading && (
                        <p className="goals-status-message">Loading your goals...</p>
                    )}




                    {/* Display saved goals */}
                    {!isLoading && goals.length > 0 && !showForm && (
                        <>
                            <div className="saved-goals-list">
                                {goals.map((goal) => (
                                    <article
                                        className={`saved-goal-card saved-goal-card--${selectedArea.theme}`}
                                        key={goal.id}
                                    >
                                        <div className="saved-goal-content">

                                            <div className="saved-goal-title-row">


                                                <h3>{goal.title}</h3>
                                            </div>

                                            <p>
                                                {goal.description || 'No description added.'}
                                            </p>
                                            {/* only display habits if atleast one habit exixts this is our condition */}
                                            {goal.habits?.length > 0 && (
                                                <div className="saved-goal-habits">

                                                    <div className="saved-goal-habits-divider" />

                                                    <span className="saved-goal-habits-label">
                                                        Habits I'm building
                                                    </span>

                                                    <div className="saved-goal-habit-tags">
                                                        {goal.habits.map((habit) => (
                                                            <span
                                                                key={habit.id}
                                                                className={`saved-goal-habit-pill ${selectedArea.theme}`}
                                                            >
                                                                <span className={`habit-chip-icon ${selectedArea.theme}`}>
                                                                    {selectedArea.icon}
                                                                </span>
                                                                {habit.name}
                                                            </span>
                                                        ))}
                                                    </div>

                                                </div>
                                            )}

                                        </div>

                                        <div className="saved-goal-actions">
                                            <button
                                                type="button"
                                                onClick={() => handleEditGoal(goal)}
                                            >
                                                View / Edit
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => handleDeleteGoal(goal.id)}
                                            >
                                                Delete
                                            </button>
                                        </div>

                                    </article>
                                ))}
                            </div>

                            <div className="area-goals-footer">
                                <button
                                    className="add-goal-button"
                                    onClick={handleAddGoal}
                                >
                                    + Add a goal
                                </button>
                            </div>
                        </>
                    )}


                    {/* Empty state no goal present yet */}
                    {!isLoading && goals.length === 0 && !showForm && (
                        <div className="goals-empty-state">
                            <span className="empty-state-decoration">✿</span>

                            <h3>Your journey starts here.</h3>

                            <p>
                                You haven't added any goals in this area yet.
                                Start with something that matters to you.
                            </p>

                            <button
                                className="add-goal-button"
                                onClick={handleAddGoal}
                            >
                                + Create your first goal
                            </button>
                        </div>
                    )}

                    {message && !showForm && (
                        <p className="goal-message error">{message}</p>
                    )}

                </section>
            </div>
        );
    }

    // Life-area overview
    return (
        <div className="goals-page">
            <svg className="goals-corner" viewBox="0 0 120 120" aria-hidden="true">
                <path className="goals-corner-sage" d="M98 16C78 28 64 46 54 68" />
                <path className="goals-corner-sage" d="M74 36c-12-2-20-10-21-21 12 1 20 9 21 21Z" />
                <path className="goals-corner-sage" d="M64 52c12 2 22-4 26-15-12-2-22 4-26 15Z" />
                <circle className="goals-corner-rose" cx="102" cy="14" r="3" />
                <path className="goals-corner-rose" d="M102 6c2.5 3.5 2.5 6.5 0 8-2.5-1.5-2.5-4.5 0-8Z" />
                <path className="goals-corner-rose" d="M110 14c-3.5 2.5-6.5 2.5-8 0 1.5-2.5 4.5-2.5 8 0Z" />
            </svg>

            <section className="goals-intro">
                <p className="goals-eyebrow">GROW AT YOUR OWN PACE</p>

                <h1>Set goals for the life you want to build.</h1>

                <p>
                    Choose the areas of your life you want to focus on, and create meaningful goals for each one.
                </p>
            </section>

            <div className="goals-divider" aria-hidden="true">
                <span>· ✿ ·</span>
            </div>

            <section className="life-areas-section">
                <div className="life-areas-heading">
                    <h2>Your life areas</h2>
                </div>

                <div className="life-areas-grid">
                    {lifeAreas.map((area) => (
                        <button
                            key={area.id}
                            className={`life-area-card life-area-card--${area.theme}`}
                            onClick={() => setSelectedArea(area)}
                        >
                            <span className={`life-area-icon ${area.theme}`}>
                                {area.icon}
                            </span>

                            <span className="life-area-title">
                                {area.title}
                            </span>

                            <span className="life-area-description">
                                {area.description}
                            </span>

                            <span className="life-area-link">
                                Explore area →
                            </span>
                        </button>
                    ))}
                </div>
            </section>

        </div>
    );
}

export default Goals;
