import React, { useState, useEffect, useRef } from 'react';
import { API_BASE_URL } from '../../config';
import './Reflection.css';

// The four sections and their initial prompts

const initialPrompts = [
    // Understanding my present
    {
        id: 1,
        section: 'Understanding my present',
        text: 'Walk me through an ordinary day in my life, from the moment I wake up to when I go to bed.',
        answer: ''
    },
    {
        id: 2,
        section: 'Understanding my present',
        text: 'When was the last time I felt completely like myself? What was I doing, and who was I with?',
        answer: ''
    },
    {
        id: 3,
        section: 'Understanding my present',
        text: 'When was the last time I felt really low or unlike myself? What was happening around me?',
        answer: ''
    },
    {
        id: 4,
        section: 'Understanding my present',
        text: 'What is something I do simply because I love it, without expecting anything from it?',
        answer: ''
    },
    {
        id: 5,
        section: 'Understanding my present',
        text: "Who makes me feel like I don't have to pretend or explain myself?",
        answer: ''
    },
    {
        id: 6,
        section: 'Understanding my life',
        text: 'If my life right now were a type of weather, what would it be? Why?',
        answer: ''
    },
    {
        id: 7,
        section: 'Understanding my life',
        text: "What's something you used to love doing as a child that you rarely make time for now?",
        answer: ''
    },

    // Understanding my life
    {
        id: 8,
        section: 'Understanding my life',
        text: 'What am I constantly giving my energy to that rarely gives anything back?',
        answer: ''
    },
    {
        id: 9,
        section: 'Understanding my life',
        text: "What's a lesson I didn't realise I was learning until much later?",
        answer: ''
    },
    {
        id: 10,
        section: 'Understanding my life',
        text: 'If I could get a few extra hours every week, where would I want them to go?',
        answer: ''
    },

    // Imagining my dream life
    {
        id: 11,
        section: 'Imagining my dream life',
        text: "Imagine waking up one day and realising you're living a life you absolutely love. What does it look like?",
        answer: ''
    },
    {
        id: 12,
        section: 'Imagining my dream life',
        text: 'What would my days be filled with if I had more freedom to choose?',
        answer: ''
    },
    {
        id: 13,
        section: 'Imagining my dream life',
        text: 'Who would I want to share the little and big moments of this life with?',
        answer: ''
    },
    {
        id: 14,
        section: 'Imagining my dream life',
        text: 'What is something you hope never changes about you, no matter how much your life changes?',
        answer: ''
    },

    // Looking ahead
    {
        id: 15,
        section: 'Looking ahead',
        text: 'What would having enough money actually allow me to do, experience or stop worrying about?',
        answer: ''
    },
    {
        id: 16,
        section: 'Looking ahead',
        text: 'If I knew things would work out, what would I be brave enough to try?',
        answer: ''
    },
    {
        id: 17,
        section: 'Looking ahead',
        text: 'Whose life, choices or qualities make me think, "I’d love to have a little of that in my own life"?',
        answer: ''
    },
    {
        id: 18,
        section: 'Looking ahead',
        text: 'When I think about the life ahead of me, how do I want my everyday life to feel?',
        answer: ''
    },
    {
        id: 19,
        section: 'Looking ahead',
        text: 'What are some experiences I really want to have at least once in my lifetime?',
        answer: ''
    },
    {
        id: 20,
        section: 'Looking ahead',
        text: 'If you could see one photograph from your life ten years from now, what would you hope it showed?',
        answer: ''
    },
    {
        id: 21,
        section: 'Looking ahead',
        text: 'If you could make one promise to your future self, what would it be?',
        answer: ''
    },
    { id: 22, section: 'Looking ahead', text: 'What does a fulfilling life mean to me?', answer: '' },
];


const sections = [
    'Understanding my present',
    'Understanding my life',
    'Imagining my dream life',
    'Looking ahead',
];

const sectionDetails = {
    'Understanding my present': {
        number: '01',
        accent: 'present',
        intro: 'Start by noticing what your days actually look and feel like right now.',
    },
    'Understanding my life': {
        number: '02',
        accent: 'life',
        intro: 'Look a little closer at what gives you energy, what drains you, and what has shaped you.',
    },
    'Imagining my dream life': {
        number: '03',
        accent: 'dream',
        intro: 'Let yourself picture the kind of life and everyday rhythm you truly want.',
    },
    'Looking ahead': {
        number: '04',
        accent: 'ahead',
        intro: 'Consider what matters most for your future and the direction you want to grow toward.',
    },
};

function SectionBotanical({ accent }) {
    if (accent === 'present') {
        return (
            <svg className="section-botanical" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="2.2" />
                <path d="M12 4.5c1.4 0 2.2 2.2 2.2 3.8 0 1-.9 1.6-2.2 1.6s-2.2-.6-2.2-1.6c0-1.6.8-3.8 2.2-3.8Z" />
                <path d="M12 19.5c-1.4 0-2.2-2.2-2.2-3.8 0-1 .9-1.6 2.2-1.6s2.2.6 2.2 1.6c0 1.6-.8 3.8-2.2 3.8Z" />
                <path d="M4.5 12c0-1.4 2.2-2.2 3.8-2.2 1 0 1.6.9 1.6 2.2s-.6 2.2-1.6 2.2c-1.6 0-3.8-.8-3.8-2.2Z" />
                <path d="M19.5 12c0 1.4-2.2 2.2-3.8 2.2-1 0-1.6-.9-1.6-2.2s.6-2.2 1.6-2.2c1.6 0 3.8.8 3.8 2.2Z" />
            </svg>
        );
    }

    if (accent === 'life') {
        return (
            <svg className="section-botanical" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 19c2.5-5.5 7-10.5 12-13" />
                <path d="M12 11c-3.5-.4-5.5-2.2-5.5-5 2.8 0 5.1 1.6 5.5 5Z" />
                <path d="M10.5 15c3.5.3 5.8-1.4 6.2-4.2-2.8-.2-5.3 1.3-6.2 4.2Z" />
            </svg>
        );
    }

    if (accent === 'dream') {
        return (
            <svg className="section-botanical" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M14.5 4.8a7.5 7.5 0 1 0 4.7 13.3 6.2 6.2 0 0 1-4.7-13.3Z" />
                <path d="M17.5 7.2v2.6M16.2 8.5h2.6" />
            </svg>
        );
    }

    return (
        <svg className="section-botanical" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 20V8" />
            <path d="M12 12c-3.6-.3-5.6-2.3-5.6-5.2 3 0 5.2 1.8 5.6 5.2Z" />
            <path d="M12 15c3.6-.3 5.6-2.3 5.6-5.2-3 0-5.2 1.8-5.6 5.2Z" />
        </svg>
    );
}

function Reflection({ onReflectionSaved }) {
    //stores the current list of prompts
    const [prompts, setPrompts] = useState(initialPrompts);
    const [newQuestion, setNewQuestion] = useState('');
    const [nextQuestionId, setNextQuestionId] = useState(23);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [saveMessage, setSaveMessage] = useState('');
    const contentRef = useRef(null);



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

    useEffect(() => {
        if (isLoading || !contentRef.current) return;

        const textareas = contentRef.current.querySelectorAll('textarea');
        textareas.forEach((textarea) => {
            textarea.style.height = 'auto';
            textarea.style.height = `${textarea.scrollHeight}px`;
        });
    }, [isLoading, prompts.length]);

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
            <svg className="reflection-corner reflection-corner--top" viewBox="0 0 120 120" aria-hidden="true">
                <path className="corner-sage" d="M98 16C78 28 64 46 54 68" />
                <path className="corner-sage" d="M74 36c-12-2-20-10-21-21 12 1 20 9 21 21Z" />
                <path className="corner-sage" d="M64 52c12 2 22-4 26-15-12-2-22 4-26 15Z" />
                <circle className="corner-rose" cx="102" cy="14" r="3" />
                <path className="corner-rose" d="M102 6c2.5 3.5 2.5 6.5 0 8-2.5-1.5-2.5-4.5 0-8Z" />
                <path className="corner-rose" d="M110 14c-3.5 2.5-6.5 2.5-8 0 1.5-2.5 4.5-2.5 8 0Z" />
            </svg>

            <svg className="reflection-corner reflection-corner--mid" viewBox="0 0 100 100" aria-hidden="true">
                <path className="corner-sage" d="M84 18C70 34 62 54 58 76" />
                <path className="corner-sage" d="M68 44c-10-2-17-9-18-19 10 1 17 8 18 19Z" />
                <path className="corner-rose" d="M62 60c10 1 18-4 21-13-10-1-18 4-21 13Z" />
                <circle className="corner-rose" cx="85" cy="14" r="2.2" />
            </svg>

            <svg className="reflection-corner reflection-corner--bottom" viewBox="0 0 120 120" aria-hidden="true">
                <path className="corner-sage" d="M20 104c18-16 32-34 42-56" />
                <path className="corner-sage" d="M40 82c-10-4-16-12-16-22 10 3 16 11 16 22Z" />
                <path className="corner-rose" d="M48 70c11 1 20-5 23-15-11-1-20 5-23 15Z" />
            </svg>

            {/* Introduction */}
            <section className="reflection-intro">
                <div className="intro-ornament" aria-hidden="true">
                    <svg viewBox="0 0 64 20">
                        <path d="M4 10h19" />
                        <path d="M41 10h19" />
                        <path d="M32 4c1.8 2.6 1.8 9.4 0 12-1.8-2.6-1.8-9.4 0-12Z" />
                        <path d="M26 10c2.2-1.6 4.4-1.2 6 0-1.6 1.2-3.8 1.6-6 0Z" />
                        <path d="M38 10c-2.2-1.6-4.4-1.2-6 0 1.6 1.2 3.8 1.6 6 0Z" />
                    </svg>
                </div>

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
            <section id="reflection-content" className="reflection-content" ref={contentRef}>

                {sections.map((section) => {
                    const sectionPrompts = prompts.filter(
                        (prompt) => prompt.section === section
                    );

                    // Don't show a heading if all questions in that section were removed
                    if (sectionPrompts.length === 0) return null;

                    const details = sectionDetails[section];

                    return (
                        <div className={`reflection-section reflection-section--${details.accent}`} key={section}>
                            <div className="section-header">
                                <div className="section-meta">
                                    <span className="section-number">{details.number}</span>
                                    <SectionBotanical accent={details.accent} />
                                </div>
                                <h2>{section}</h2>
                                <p className="section-intro">{details.intro}</p>
                            </div>

                            <div className="section-divider" aria-hidden="true">
                                <span>· ✿ ·</span>
                            </div>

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
                        <div className="reflection-section reflection-section--custom">
                            <div className="section-header">
                                <div className="section-meta">
                                    <span className="section-number">05</span>
                                    <SectionBotanical accent="custom" />
                                </div>
                                <h2>Your own questions</h2>
                                <p className="section-intro">
                                    Prompts you added for whatever else feels worth exploring.
                                </p>
                            </div>

                            <div className="section-divider" aria-hidden="true">
                                <span>· ✿ ·</span>
                            </div>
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
                                            onChange={(event) => handleAnswerInput(prompt.id, event)}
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
                    <div className="save-ornament" aria-hidden="true">
                        <svg viewBox="0 0 48 16">
                            <path d="M4 8h13" />
                            <path d="M31 8h13" />
                            <circle cx="24" cy="8" r="1.8" />
                            <path d="M24 3.5c1.3 1.8 1.3 3.2 0 4.5-1.3-1.3-1.3-2.7 0-4.5Z" />
                            <path d="M24 12.5c-1.3-1.8-1.3-3.2 0-4.5 1.3 1.3 1.3 2.7 0 4.5Z" />
                        </svg>
                    </div>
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
