import React from 'react';
import { Link } from 'react-router-dom';
import FeatureCard from '../../Components/FeatureCard/FeatureCard';

//use this features array to create 4 different cards in our home using FeatureCard.jsx
const features = [
  {
    key: 'reflection', title: 'Reflection', icon: '✎', path: '/reflection',
    description: 'Make space to understand yourself, your experiences and what matters to you.',
  },
  {
    key: 'goals', title: 'Goals', icon: '◎', path: '/goals',
    description: 'Turn the things that matter to you into meaningful, personal goals.',
  },
  {
    key: 'habits', title: 'Habits', icon: '❋', path: '/habits',
    description: 'Build small, consistent actions that support the life you want to create.',
  },
  {
    key: 'daily-check-in', title: 'Daily Check-in', icon: '☼', path: '/daily-check-in',
    description: 'Pause for a moment and reconnect with how you are feeling today.',
  },
];

//user = info about the current logged in user
//loading = tells us whether app is still checking user's login session

function Home({ user, loading }) {
  if (loading) return <div className="page-loading">Preparing your space...</div>;

  const isNewUser = Boolean(user && !user.initial_reflection_completed);
  const visibleFeatures = isNewUser ? features.filter((feature) => feature.key === 'reflection') : features;

  return (
    <div className="home-page">
      <header className="home-header">
        <p className="home-eyebrow">A SPACE TO REFLECT, GROW & BECOME</p>
        <Link to="/" className="home-brand">Evolune <span>✿</span></Link>
      </header>

      <section className="home-welcome">
        <p className="home-greeting">{user ? `Welcome, ${user.name}.` : 'Welcome to Evolune.'}</p>
        <h1>{user && isNewUser
          ? 'Let’s begin with a moment for yourself.'
          : 'Let’s reflect, plan and grow towards your dream life.'}</h1>
        <p className="home-intro">{user && isNewUser
          ? 'There is no rush. Take your time to explore where you are, what matters to you and what you hope for.'
          : 'A quiet space to understand yourself, make room for what matters, and grow at your own pace.'}</p>
      </section>

      <section className="home-features" aria-labelledby="journey-heading">
        <div className="section-heading">
          <p className="home-eyebrow">YOUR JOURNEY</p>
          <h2 id="journey-heading">{isNewUser ? 'Start with yourself' : 'Explore your space'}</h2>
        </div>
        <div className="feature-grid">
          {visibleFeatures.map((feature) => (
            <FeatureCard key={feature.key} {...feature} />
          ))}
        </div>
        {isNewUser && (
          <p className="gentle-note">Your other spaces are here whenever you're ready. You can move through Evolune at your own pace.</p>
        )}
      </section>

      {!user && (
        <section className="visitor-invitation">
          <p>Ready to make this space your own?</p>
          <Link to="/auth" className="visitor-auth-link">Create your space <span>→</span></Link>
        </section>
      )}

      <footer className="home-footer">Growth isn't always linear. Give yourself room to grow.</footer>
    </div>
  );
}

export default Home;
