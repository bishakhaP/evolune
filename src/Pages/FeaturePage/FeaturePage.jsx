import React from 'react';
import { Link } from 'react-router-dom';

//this file has the collection of content for our different pages
const pageContent = {
  reflection: {
    title: 'Reflection', subtitle: 'A little space to understand where you are.',
    description: 'Your guided initial reflection will live here. You will be able to take your time, skip questions and save your responses as you go.',
  },
  goals: {
    title: 'Goals', subtitle: 'Give your aspirations a place to grow.',
    description: 'This is where you will shape meaningful goals across the different areas of your life.',
  },
  habits: {
    title: 'Habits', subtitle: 'Small actions, repeated with care.',
    description: 'Your habits will connect to the goals you create and help you build supportive everyday routines.',
  },
  'daily-check-in': {
    title: 'Daily Check-in', subtitle: 'Pause and reconnect with yourself.',
    description: 'A gentle daily space to check in with your mood, habits and how you are feeling.',
  },
};

//type is prop that tells our component which page it should display
function FeaturePage({ type }) {
  const content = pageContent[type];
  return (
    <section className="placeholder-page">
      <p className="home-eyebrow">YOUR EVOLUNE SPACE</p>
      <h1>{content.title}</h1>
      <h2>{content.subtitle}</h2>
      <p>{content.description}</p>
      <p className="placeholder-note">We're building this space one thoughtful step at a time.</p>
      <Link to="/" className="back-home-link">← Back home</Link>
    </section>
  );
}

export default FeaturePage;
