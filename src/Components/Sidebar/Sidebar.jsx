import React from 'react';
import { NavLink, Link } from 'react-router-dom';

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
  return (
    <aside className="sidebar">
      <Link to="/" className="sidebar-brand">Evolune <span>✿</span></Link>
      <p className="sidebar-caption">YOUR PERSONAL SPACE</p>
      <nav className="sidebar-nav" aria-label="Main navigation">

        {/*for every object we create one NavLink*/}
        {navigation.map((item) => (
          <NavLink key={item.path} to={item.path} end={item.end}
            className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}>
            <span className="sidebar-icon" aria-hidden="true">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-bottom">
        {user ? (
          <>
            <div className="sidebar-user">
              <span className="sidebar-avatar">{user.name?.charAt(0)?.toUpperCase() || '✿'}</span>
              <span className="sidebar-user-name">{user.name}</span>
            </div>
            <button className="sidebar-logout" type="button" onClick={onLogout}>Log out</button>
          </>
        ) : (
          <Link className="sidebar-login" to="/auth">Sign up / Log in</Link>
        )}
      </div>
    </aside>
  );
}

export default Sidebar;
