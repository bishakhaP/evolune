
import React, { useState } from 'react';
import './Goals.css';

// Initial life areas
// We can easily change these categories later.
const lifeAreas = [
    {
        id: 1,
        title: 'Health & Well-being',
        description: 'Take care of your body, mind and overall well-being.',
        icon: '✿',
        theme: 'sage',
    },
    {
        id: 2,
        title: 'Career & Studies',
        description: 'Explore your ambitions and build the future you want.',
        icon: '✧',
        theme: 'rose',
    },
    {
        id: 3,
        title: 'Personal Growth',
        description: 'Learn new things, develop skills and discover yourself.',
        icon: '✦',
        theme: 'lavender',
    },
    {
        id: 4,
        title: 'Relationships',
        description: 'Nurture meaningful connections with the people in your life.',
        icon: '♡',
        theme: 'peach',
    },
    {
        id: 5,
        title: 'Finance',
        description: 'Work towards financial stability and independence.',
        icon: '◈',
        theme: 'blue',
    },
    {
        id: 6,
        title: 'Experiences & Lifestyle',
        description: 'Make room for adventures, hobbies and things you love.',
        icon: '☼',
        theme: 'pink',
    },
];

function Goals() {
    // Stores the life area currently being viewed
    const [selectedArea, setSelectedArea] = useState(null);

    // If a life area is selected, show its expanded view
    if (selectedArea) {
        return (
            <div className="goals-page">

                <button
                    className="goals-back-button"
                    onClick={() => setSelectedArea(null)}
                >
                    ← Back to all areas
                </button>

                <section className="goals-area-header">
                    <span className={`goals-area-icon ${selectedArea.theme}`}>
                        {selectedArea.icon}
                    </span>

                    <p className="goals-eyebrow">YOUR LIFE AREA</p>

                    <h1>{selectedArea.title}</h1>

                    <p>{selectedArea.description}</p>
                </section>

                <section className="area-goals-section">
                    <div className="area-goals-heading">
                        <h2>Your goals</h2>
                        <p>The things you'd like to work towards in this area.</p>
                    </div>

                    {/* Empty state for now */}
                    <div className="goals-empty-state">
                        <span className="empty-state-decoration">✿</span>
                        <h3>Your journey starts here.</h3>
                        <p>
                            You haven't added any goals in this area yet.
                            When you're ready, this is where they'll appear.
                        </p>
                    </div>
                </section>

            </div>
        );
    }

    // Otherwise, show the life-area overview
    return (
        <div className="goals-page">

            <section className="goals-intro">
                <p className="goals-eyebrow">GROW AT YOUR OWN PACE</p>

                <h1>A life you're building.</h1>

                <p>
                    Every part of your life holds room for something new.
                    Explore the areas that matter to you and think about
                    what you'd like to work towards.
                </p>
            </section>

            <section className="life-areas-section">
                <div className="life-areas-heading">
                    <h2>Explore your life areas</h2>
                    <p>Choose an area to begin.</p>
                </div>

                <div className="life-areas-grid">
                    {lifeAreas.map((area) => (
                        <button
                            key={area.id}
                            className="life-area-card"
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
