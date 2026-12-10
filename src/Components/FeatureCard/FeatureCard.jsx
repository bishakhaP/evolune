import React from 'react';
import { Link } from 'react-router-dom';

//creates one reusable feature care that can be used for different features
//it receives 4 different props to know which card to display

function FeatureCard({ title, description, icon, path, accent }) {
  return (
    //this returns to actual path ex:/reflection
    <Link to={path} className={`feature-card${accent ? ` feature-card--${accent}` : ''}`}>
      <span className="feature-card-icon" aria-hidden="true">{icon}</span>
      <span className="feature-card-title">{title}</span>
      <span className="feature-card-description">{description}</span>
      <span className="feature-card-link">Explore <span aria-hidden="true">→</span></span>
    </Link>
  );
}

export default FeatureCard;
