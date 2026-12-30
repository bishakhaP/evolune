import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import evoluneLogo from '../Assests/evolune-logo.png';

const navigation = [
  { label: 'Home', path: '/', icon: '⌂', end: true },
  { label: 'Reflection', path: '/reflection', icon: '✎' },
  { label: 'Goals', path: '/goals', icon: '◎' },
  { label: 'Habits', path: '/habits', icon: '❋' },
  { label: 'Daily Check-in', path: '/daily-check-in', icon: '☼' },
];

//2 props user and onLogout
//user = info about currently logged in user
//onLogout = a function that parent component passes to sidebar
function Sidebar({ user, onLogout }) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <aside className={`sidebar${isCollapsed ? ' sidebar--collapsed' : ''}`}>
      <div className="sidebar-top">
        <Link to="/" className="sidebar-brand">
          Evolune
          <img
            src={evoluneLogo}
            alt=""
            className="sidebar-brand-icon"
          />
        </Link>
        <button
          type="button"
          className="sidebar-toggle"
          onClick={() => setIsCollapsed((prev) => !prev)}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!isCollapsed}
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <span aria-hidden="true">{isCollapsed ? '›' : '‹'}</span>
        </button>
      </div>

      <p className="sidebar-caption">YOUR PERSONAL SPACE</p>

      <nav className="sidebar-nav" aria-label="Main navigation">
        {/*for every object we create one NavLink*/}
        {navigation.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.end}
            title={isCollapsed ? item.label : undefined}
            aria-label={item.label}
            className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
          >
            <span className="sidebar-icon" aria-hidden="true">{item.icon}</span>
            <span className="sidebar-label">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-bottom">
        {user ? (
          <>
            <div className="sidebar-user" title={isCollapsed ? user.name : undefined}>
              <span className="sidebar-avatar">{user.name?.charAt(0)?.toUpperCase() || '✿'}</span>
              <span className="sidebar-user-name">{user.name}</span>
            </div>
            <button
              className="sidebar-logout"
              type="button"
              onClick={onLogout}
              title={isCollapsed ? 'Log out' : undefined}
              aria-label="Log out"
            >
              <span className="sidebar-action-icon" aria-hidden="true">↪</span>
              <span className="sidebar-action-label">Log out</span>
            </button>
          </>
        ) : (
          <Link
            className="sidebar-login"
            to="/auth"
            title={isCollapsed ? 'Sign up / Log in' : undefined}
            aria-label="Sign up / Log in"
          >
            <span className="sidebar-action-icon" aria-hidden="true">→</span>
            <span className="sidebar-action-label">Sign up / Log in</span>
          </Link>
        )}
      </div>
    </aside>
  );
}

export default Sidebar;
