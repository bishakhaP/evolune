import React from 'react';
import FeatureCard from '../../Components/FeatureCard/FeatureCard';

//use this features array to create 4 different cards in our home using FeatureCard.jsx
const features = [
  {
    key: 'reflection', title: 'Reflection', icon: '✎', path: '/reflection',
    description: 'Understand yourself, your experiences, and what matters most.',
  },
  {
    key: 'goals', title: 'Goals', icon: '◎', path: '/goals',
    description: 'Shape what matters to you into meaningful, personal goals.',
  },
  {
    key: 'habits', title: 'Habits', icon: '❋', path: '/habits',
    description: 'Build small, steady actions that support your everyday life.',
  },
  {
    key: 'daily-check-in', title: 'Daily Check-in', icon: '☼', path: '/daily-check-in',
    description: 'Pause for a moment and reconnect with how you feel today.',
  },
];

//user = info about the current logged in user
//loading = tells us whether app is still checking user's login session

function Home({ user, loading }) {
  if (loading) return <div className="page-loading">Preparing your space...</div>;

  const isNewUser = Boolean(user && !user.initial_reflection_completed);
  const visibleFeatures = isNewUser
    ? features
        .filter((feature) => feature.key === 'reflection')
        .map((feature) => ({
          ...feature,
          description:
            'Take a quiet moment to check in with where you are right now, what matters most to you, and what you hope to grow toward before setting your goals.',
        }))
    : features;

  return (
    <div className="home-page">
      <section className="home-hero">
        <div className="home-welcome">
          <p className="home-greeting">{user ? `Welcome, ${user.name}.` : 'YOUR PERSONAL JOURNAL'}</p>
          <h1>A little space for becoming.</h1>
          <p className="home-intro">Reflect, dream, and grow at your own pace.</p>
        </div>

        <div className="home-hero-art" aria-hidden="true">
          <div className="hero-halo"></div>
          <div className="hero-moon"></div>
          <div className="hero-leaf hero-leaf--one"></div>
          <div className="hero-leaf hero-leaf--two"></div>
          <span className="hero-spark">✦</span>
        </div>
      </section>

      <section className="home-features" aria-labelledby="journey-heading">
        <div className="section-heading">
          <h2 id="journey-heading">{isNewUser ? 'Start with yourself' : 'Explore your space'}</h2>
        </div>
        <div className={`feature-grid${isNewUser ? ' feature-grid--single' : ''}`}>
          {visibleFeatures.map((feature) => (
            <FeatureCard key={feature.key} accent={feature.key} {...feature} />
          ))}
        </div>
        {isNewUser && (
          <p className="gentle-note">Your other spaces are here whenever you're ready. You can move through Evolune at your own pace.</p>
        )}
      </section>
    </div>
  );
}

export default Home;
