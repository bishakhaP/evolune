import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from '../../config';
import './Reflection.css';

// The four sections and their initial prompts
const initialPrompts = [
    // Understanding my present
    { id: 1, section: 'Understanding my present', text: 'What does a typical day in my life look like?', answer: '' },
    { id: 2, section: 'Understanding my present', text: 'When do I feel happiest and most like myself? Who am I with? What am I doing?', answer: '' },
    { id: 3, section: 'Understanding my present', text: 'When do I feel at my lowest? Who am I with? What am I doing?', answer: '' },
    { id: 4, section: 'Understanding my present', text: 'What are some moments in my everyday life that I genuinely enjoy?', answer: '' },
    { id: 5, section: 'Understanding my present', text: 'Who are the people I feel most comfortable being myself around?', answer: '' },

    // Understanding my life
    { id: 6, section: 'Understanding my life', text: 'What parts of my current life make me happy and satisfied?', answer: '' },
    { id: 7, section: 'Understanding my life', text: 'What tends to drain my energy?', answer: '' },
    { id: 8, section: 'Understanding my life', text: 'What have my experiences taught me about myself?', answer: '' },
    { id: 9, section: 'Understanding my life', text: 'How am I taking care of my body, mind and emotional well-being?', answer: '' },
    { id: 10, section: 'Understanding my life', text: 'What would I like to spend more or less time doing?', answer: '' },

    // Imagining my dream life
    { id: 11, section: 'Imagining my dream life', text: 'When I imagine my dream life, what does it look like?', answer: '' },
    { id: 12, section: 'Imagining my dream life', text: 'How am I spending my time? How am I feeling while living that life?', answer: '' },
    { id: 13, section: 'Imagining my dream life', text: 'Who am I with? What kind of people am I spending my time with?', answer: '' },
    { id: 14, section: 'Imagining my dream life', text: 'What does my ideal ordinary day look like? How do I feel?', answer: '' },

    // Looking ahead
    { id: 15, section: 'Looking ahead', text: 'What does financial freedom mean to me?', answer: '' },
    { id: 16, section: 'Looking ahead', text: "What would I do if I knew I couldn't fail? Is there something I've always wanted to try?", answer: '' },
    { id: 17, section: 'Looking ahead', text: 'Who inspires me? Why?', answer: '' },
    { id: 18, section: 'Looking ahead', text: 'How do I want to feel moving forward in life?', answer: '' },
    { id: 19, section: 'Looking ahead', text: 'What do I want more (and less) of in my life?', answer: '' },
    { id: 20, section: 'Looking ahead', text: 'What are some things on my bucket list that I want to experience?', answer: '' },
    { id: 21, section: 'Looking ahead', text: 'What is something I’ve been putting off that I would really like to make time for?', answer: '' },
    { id: 22, section: 'Looking ahead', text: 'What does a fulfilling life mean to me?', answer: '' },
];

const sections = [
    'Understanding my present',
    'Understanding my life',
    'Imagining my dream life',
    'Looking ahead',
];

function Reflection({ onReflectionSaved }) {
    //stores the current list of prompts
    const [prompts, setPrompts] = useState(initialPrompts);
    const [newQuestion, setNewQuestion] = useState('');
    const [nextQuestionId, setNextQuestionId] = useState(23);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [saveMessage, setSaveMessage] = useState('');



    useEffect(() => {
        const loadReflection = async () => {
            try {
                const response = await fetch(`${API_BASE_URL}/reflection`, {
                    credentials: 'include',
                    // credentials tells browser to use session cookie
                });

                if (!response.ok) {
                    throw new Error('Could not load your reflection.');
                }

                const data = await response.json();

                if (data.prompts !== null) {
                    setPrompts(data.prompts);
                }
            } catch (error) {
                console.error('Reflection loading failed:', error);
                setSaveMessage('Could not load your saved reflection.');
            } finally {
                setIsLoading(false);
            }
        };

        loadReflection();
    }, []);

    // Update the answer of one particular question, everything is same
    const handleAnswerChange = (id, newAnswer) => {
        setPrompts(
            prompts.map((prompt) =>
                prompt.id === id
                    ? { ...prompt, answer: newAnswer }
                    : prompt
            )
        );
    };

    const handleAnswerInput = (id, event) => {
        handleAnswerChange(id, event.target.value);

        event.target.style.height = 'auto';
        event.target.style.height = `${event.target.scrollHeight}px`;
    };

    // Remove a question without affecting the others
    const handleRemoveQuestion = (id) => {
        setPrompts(prompts.filter((prompt) => prompt.id !== id));
    };

    // Add a custom question at the end
    const handleAddQuestion = () => {
        const cleanQuestion = newQuestion.trim();

        if (!cleanQuestion) return;

        const customPrompt = {
            id: nextQuestionId,
            section: 'Your own questions',
            text: cleanQuestion,
            answer: '',
        };

        setPrompts([...prompts, customPrompt]);
        setNewQuestion('');
        setNextQuestionId(nextQuestionId + 1);
    };



    const handleSaveReflection = async () => {
        setIsSaving(true);
        setSaveMessage('');

        try {
            const response = await fetch(`${API_BASE_URL}/reflection`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify({
                    prompts: prompts,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || 'Could not save your reflection.');
            }

            setSaveMessage('Your reflection has been saved!');

            if (onReflectionSaved) {
                onReflectionSaved();
            }

        } catch (error) {
            console.error('Reflection saving failed:', error);
            setSaveMessage(error.message);
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return <div className="reflection-loading">Opening your reflection...</div>;
    }
    return (
        <div className="reflection-page">

            {/* Introduction */}
            <section className="reflection-intro">
                <p className="reflection-eyebrow">YOUR SPACE TO BEGIN</p>

                <h1>A moment with yourself.</h1>

                <p>
                    Before you begin, take a little time to pause and look at your
                    life as it is today, and the life you'd like to create.
                </p>

                <p>
                    These prompts are here to help you explore your thoughts.
                    Take them at your own pace. Skip anything that doesn't resonate,
                    remove questions you don't need, or add your own whenever
                    something comes to mind.
                </p>

                <p className="reflection-reassurance">
                    There are no right answers here. Just be honest with yourself.
                </p>

                <a href="#reflection-content" className="begin-reflection-button">
                    Begin reflection <span aria-hidden="true">↓</span>
                </a>
            </section>

            {/* Reflection prompts */}
            <section id="reflection-content" className="reflection-content">

                {sections.map((section) => {
                    const sectionPrompts = prompts.filter(
                        (prompt) => prompt.section === section
                    );

                    // Don't show a heading if all questions in that section were removed
                    if (sectionPrompts.length === 0) return null;

                    return (
                        <div className="reflection-section" key={section}>
                            <h2>{section}</h2>

                            {sectionPrompts.map((prompt) => (
                                <div className="reflection-prompt" key={prompt.id}>
                                    <div className="prompt-heading">
                                        <label htmlFor={`answer-${prompt.id}`}>
                                            {prompt.text}
                                        </label>

                                        <button
                                            type="button"
                                            className="remove-prompt-button"
                                            onClick={() => handleRemoveQuestion(prompt.id)}
                                            aria-label={`Remove question: ${prompt.text}`}
                                            title="Remove question"
                                        >
                                            ×
                                        </button>
                                    </div>

                                    <textarea
                                        id={`answer-${prompt.id}`}
                                        value={prompt.answer}
                                        onChange={(event) => handleAnswerInput(prompt.id, event)}
                                        placeholder="Write whatever comes to mind..."
                                        rows="3"
                                    />
                                </div>
                            ))}
                        </div>
                    );
                })}

                {/* Custom questions 
                .some() checks whether at least one element in the array satisfies a particular condition. */}
                {prompts.some(
                    (prompt) => prompt.section === 'Your own questions'
                ) && (
                        <div className="reflection-section">
                            <h2>Your own questions</h2>
                            {/* displays the additional questions on the page by filterning and mapping through those questions */}
                            {prompts
                                .filter((prompt) => prompt.section === 'Your own questions')
                                .map((prompt) => (
                                    <div className="reflection-prompt" key={prompt.id}>
                                        <div className="prompt-heading">
                                            <label htmlFor={`answer-${prompt.id}`}>
                                                {/* prompt.text this displays the new question to the site */}
                                                {prompt.text}
                                            </label>

                                            <button
                                                type="button"
                                                className="remove-prompt-button"
                                                onClick={() => handleRemoveQuestion(prompt.id)}
                                                aria-label={`Remove question: ${prompt.text}`}
                                                title="Remove question"
                                            >
                                                ×
                                            </button>
                                        </div>

                                        <textarea
                                            id={`answer-${prompt.id}`}
                                            value={prompt.answer}
                                            onChange={(event) =>
                                                handleAnswerChange(prompt.id, event.target.value)
                                            }
                                            placeholder="Write whatever comes to mind..."
                                            rows="3"
                                        />
                                    </div>
                                ))}
                        </div>
                    )}

                {/* Add your own question */}
                <div className="add-question-area">
                    <h2>Something else on your mind?</h2>
                    <p>Add a question of your own whenever you need to.</p>

                    <div className="add-question-controls">
                        <input
                            type="text"
                            value={newQuestion}
                            onChange={(event) => setNewQuestion(event.target.value)}
                            onKeyDown={(event) => {
                                if (event.key === 'Enter') handleAddQuestion();
                            }}
                            placeholder="Write your own question..."
                        />

                        <button type="button" onClick={handleAddQuestion}>
                            + Add question
                        </button>
                    </div>
                </div>
                <div className="save-reflection-area">
                    <button
                        type="button"
                        onClick={handleSaveReflection}
                        disabled={isSaving}
                    >
                        {isSaving ? 'Saving...' : 'Save Reflection'}
                    </button>

                    {saveMessage && <p>{saveMessage}</p>}
                </div>
            </section>
        </div>
    );
}

export default Reflection;
