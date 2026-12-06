import React, { useState } from 'react';
import './LoginSignup.css';

import email_icon from '../Assests/email.png';
import password_icon from '../Assests/password.png';
import person_icon from '../Assests/person.png';

const LoginSignup = () => {
    const [action, setAction] = useState("Sign Up");

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [message, setMessage] = useState({ type: "", text: "" });

    const handleTabChange = (newAction) => {
        setAction(newAction);
        setMessage({ type: "", text: "" });
    };

    const handleSubmit = async (targetAction) => {
        if (action !== targetAction) {
            handleTabChange(targetAction);
            return;
        }

        setMessage({ type: "", text: "" });

        const endpoint = targetAction === "Sign Up" ? "/signup" : "/login";
        const bodyData = targetAction === "Sign Up"
            ? { name, email, password }
            : { email, password };

        try {
            const response = await fetch(`http://127.0.0.1:8000${endpoint}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(bodyData),
            });

            const data = await response.json();

            if (response.ok) {
                setMessage({ type: "success", text: data.message });
                if (targetAction === "Sign Up") {
                    setName("");
                    setEmail("");
                    setPassword("");
                }
            } else {
                // Handle single error string vs array of Pydantic validation errors
                const errorMsg = typeof data.detail === "string"
                    ? data.detail
                    : Array.isArray(data.detail)
                    ? data.detail[0]?.msg
                    : "An error occurred";
                setMessage({ type: "error", text: errorMsg });
            }
        } catch (error) {
            setMessage({
                type: "error",
                text: "Unable to connect to server. Ensure FastAPI is running.",
            });
        }
    };

    return (
        <div className="page">

            {/* Small decorative element */}
            <div className="leaf-decoration leaf-one">✦</div>
            <div className="leaf-decoration leaf-two">❋</div>

            <div className="container">

                {/* Header */}
                <div className="header">

                    <div className="brand-mark">✿</div>

                    <div className="text">
                        {action === "Login"
                            ? "Welcome back"
                            : "Create your space"}
                    </div>

                    <div className="subtitle">
                        {action === "Login"
                            ? "Take a moment to reconnect."
                            : "A quiet place for your thoughts and goals."}
                    </div>

                    <div className="underline"></div>

                </div>

                {message.text && (
                    <div className={`message-banner ${message.type}`}>
                        {message.text}
                    </div>
                )}

                {/* Inputs */}
                <div className="inputs">

                    {action === "Login" ? null : (
                        <div className="input">
                            <img src={person_icon} alt="" />
                            <input
                                type="text"
                                placeholder="Your name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                            />
                        </div>
                    )}

                    <div className="input">
                        <img src={email_icon} alt="" />
                        <input
                            type="email"
                            placeholder="Email address"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>

                    <div className="input">
                        <img src={password_icon} alt="" />
                        <input
                            type="password"
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>

                </div>


                {/* Forgot password */}
                {action === "Login" && (
                    <div className="forgot-password">
                        Forgot your password?
                        <span> Reset it</span>
                    </div>
                )}


                {/* Buttons */}
                <div className="submit-container">

                    <button
                        className={
                            action === "Sign Up"
                                ? "submit"
                                : "submit inactive"
                        }
                        onClick={() => handleSubmit("Sign Up")}
                    >
                        Sign Up
                    </button>

                    <button
                        className={
                            action === "Login"
                                ? "submit"
                                : "submit inactive"
                        }
                        onClick={() => handleSubmit("Login")}
                    >
                        Login
                    </button>

                </div>

                <div className="bottom-text">
                    Reflect · Plan · Grow
                </div>

            </div>
        </div>
    );
};

export default LoginSignup;