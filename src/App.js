import React, { useEffect, useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import './App.css';
import LoginSignup from './Components/LoginSignup/LoginSignup';
import Sidebar from './Components/Sidebar/Sidebar';
import Home from './Pages/Home/Home';
import FeaturePage from './Pages/FeaturePage/FeaturePage';
import Reflection from './Pages/Reflection/Reflection';
import Goals from './Pages/Goals/Goals';
import Habits from './Pages/Habits/Habits';
import { API_BASE_URL } from './config';

//used to know if the user is authorized or not
//user = info about authentication of user
//loading = to know if we are checking users authentication
function ProtectedRoute({ user, loading }) { //this function checks if user is logged in else it redirects them to login page
  const location = useLocation();

  if (loading) return <div className="app-loading">Opening your space...</div>;
  if (!user) return <Navigate to="/auth" replace state={{ from: location }} />;
  return <Outlet />;
}

//add the sidebar to all the pages except login page
function AppLayout({ user, onLogout }) {
  const location = useLocation();
  const isAuthPage = location.pathname === '/auth';

  if (isAuthPage) return <Outlet />;

  return (
    <div className="app-shell">
      <Sidebar user={user} onLogout={onLogout} />
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}

function AppRoutes() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    let isMounted = true;

    fetch(`${API_BASE_URL}/me`, { credentials: 'include' })
      .then(async (response) => {
        if (response.status === 401) return null;
        if (!response.ok) throw new Error('Could not load your account.');
        return response.json();
      })
      .then((data) => {
        if (isMounted) setUser(data?.user ?? null);
      })
      .catch((error) => {
        console.error('Session check failed:', error);
        if (isMounted) setUser(null);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => { isMounted = false; };
  }, []);

  const handleAuthSuccess = (authenticatedUser) => {
    setUser(authenticatedUser);
    const destination = location.state?.from?.pathname || '/';
    navigate(destination, { replace: true });
  };

  const handleLogout = async () => {
    try {
      await fetch(`${API_BASE_URL}/logout`, {
        method: 'POST',
        credentials: 'include',
      });
    } catch (error) {
      console.error('Logout request failed:', error);
    } finally {
      setUser(null);
      navigate('/');
    }
  };

  const handleReflectionSaved = () => {
    setUser((currentUser) =>
      currentUser
        ? { ...currentUser, initial_reflection_completed: true }
        : currentUser
    );
  };

  return (
    <Routes>
      <Route element={<AppLayout user={user} onLogout={handleLogout} />}>
        <Route path="/" element={<Home user={user} loading={loading} />} />
        <Route path="/auth" element={
          user ? <Navigate to="/" replace /> : <LoginSignup onAuthSuccess={handleAuthSuccess} />
        } />

        <Route element={<ProtectedRoute user={user} loading={loading} />}>
          <Route
            path="/reflection"
            element={<Reflection onReflectionSaved={handleReflectionSaved} />}
          />
          <Route path="/goals" element={<Goals />} />
          <Route path="/habits" element={<Habits />} />
          <Route path="/daily-check-in" element={<FeaturePage type="daily-check-in" />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;
