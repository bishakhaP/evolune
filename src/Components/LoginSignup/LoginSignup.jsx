import React, { useState } from 'react';
import './LoginSignup.css';
import email_icon from '../Assests/email.png';
import password_icon from '../Assests/password.png';
import person_icon from '../Assests/person.png';
import { API_BASE_URL } from '../../config';

const LoginSignup = ({ onAuthSuccess }) => {
    const [action, setAction] = useState('Sign Up');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [message, setMessage] = useState({ type: '', text: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleTabChange = (newAction) => {
        setAction(newAction);
        setMessage({ type: '', text: '' });
    };

    const handleSubmit = async (targetAction) => {
        if (action !== targetAction) {
            handleTabChange(targetAction);
            return;
        }

        setMessage({ type: '', text: '' });
        setIsSubmitting(true);
        const endpoint = targetAction === 'Sign Up' ? '/signup' : '/login';
        const bodyData = targetAction === 'Sign Up'
            ? { name, email, password }
            : { email, password };

        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify(bodyData),
            });
            const data = await response.json();

            if (response.ok) {
                // Signup and login both establish a session on the backend.
                onAuthSuccess(data.user);
            } else {
                const errorMsg = typeof data.detail === 'string'
                    ? data.detail
                    : Array.isArray(data.detail)
                        ? data.detail[0]?.msg
                        : 'An error occurred. Please try again.';
                setMessage({ type: 'error', text: errorMsg });
            }
        } catch (error) {
            setMessage({
                type: 'error',
                text: 'Unable to connect to server. Ensure FastAPI is running.',
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="page">
            <div className="leaf-decoration leaf-one">✦</div>
            <div className="leaf-decoration leaf-two">❋</div>
            <div className="container">
                <div className="header">
                    <div className="brand-mark">✿</div>
                    <div className="text">{action === 'Login' ? 'Welcome back' : 'Create your space'}</div>
                    <div className="subtitle">
                        {action === 'Login'
                            ? 'Take a moment to reconnect.'
                            : 'A quiet place for your thoughts and goals.'}
                    </div>
                    <div className="underline"></div>
                </div>

                {message.text && (
                    <div className={`message-banner ${message.type}`} role="alert">
                        {message.text}
                    </div>
                )}

                <div className="inputs">
                    {action !== 'Login' && (
                        <div className="input">
                            <img src={person_icon} alt="" />
                            <input type="text" placeholder="Your name" value={name}
                                onChange={(event) => setName(event.target.value)} />
                        </div>
                    )}
                    <div className="input">
                        <img src={email_icon} alt="" />
                        <input type="email" placeholder="Email address" value={email}
                            onChange={(event) => setEmail(event.target.value)} />
                    </div>
                    <div className="input">
                        <img src={password_icon} alt="" />
                        <input type="password" placeholder="Password" value={password}
                            onChange={(event) => setPassword(event.target.value)} />
                    </div>
                </div>

                {action === 'Login' && (
                    <div className="forgot-password">Forgot your password? <span>Reset it</span></div>
                )}

                <div className="submit-container">
                    <button type="button" disabled={isSubmitting}
                        className={action === 'Sign Up' ? 'submit' : 'submit inactive'}
                        onClick={() => handleSubmit('Sign Up')}>
                        {isSubmitting && action === 'Sign Up' ? 'Please wait...' : 'Sign Up'}
                    </button>
                    <button type="button" disabled={isSubmitting}
                        className={action === 'Login' ? 'submit' : 'submit inactive'}
                        onClick={() => handleSubmit('Login')}>
                        {isSubmitting && action === 'Login' ? 'Please wait...' : 'Login'}
                    </button>
                </div>
                <div className="bottom-text">Reflect · Plan · Grow</div>
            </div>
        </div>
    );
};

export default LoginSignup;
