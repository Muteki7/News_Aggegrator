import { BrowserRouter as Router, Routes, Route, Navigate} from 'react-router-dom';
import { useEffect, useState } from 'react';
import './App.css';
import api, { clearToken, getToken } from './api';
import Login from './components/login/Login';
import Register from './components/register/Register';
import NewsPage from './components/NewsPage';
import Header from './components/Header';
import Footer from './components/Footer';
import Headlines from './components/Headlines';
import Profile from './components/Profile'; 

import { ErrorBoundary } from 'react-error-boundary';

function ErrorFallback({ error, resetErrorBoundary }) {
  return (
    <div role="alert">
      <p>Something went wrong:</p>
      <pre>{error.message}</pre>
      <button onClick={resetErrorBoundary}>Try again</button>
    </div>
  );
}

// Shows a page only to logged-in users, and sends everyone else to the login page.
function RequireLogin({ user, checkingSession, children }) {
  if (checkingSession) return <p>Loading...</p>;
  if (!user) return <Navigate to="/Login" replace />;
  return children;
}

function App() {
  // null means nobody is logged in.
  const [user, setLoginUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(() => Boolean(getToken()));

  const logOut = () => {
    clearToken();
    setLoginUser(null);
  };

  useEffect(() => {
    // Log out when the server rejects the current token, for example once it expires.
    const interceptor = api.interceptors.response.use(undefined, (error) => {
      const sentToken = error.config?.headers?.Authorization;
      if (error.response?.status === 401 && sentToken === `Bearer ${getToken()}`) {
        logOut();
      }
      return Promise.reject(error);
    });

    // After a page refresh, use the saved token to load the user again.
    const token = getToken();
    if (token) {
      api.get('/user/me')
        .then((response) => {
          if (getToken() === token) setLoginUser(response.data.user);
        })
        .catch((error) => console.error('Could not restore the session:', error.message))
        .finally(() => setCheckingSession(false));
    }

    return () => api.interceptors.response.eject(interceptor);
  }, []);

  return (
    <div className="body">
      <Router>
        <Header isLoggedIn={Boolean(user)} onLogOut={logOut} />
        <ErrorBoundary FallbackComponent={ErrorFallback}>
        <Routes>
          <Route
            path="/"
            element={
              <div className="blur-container">
                <Navigate to="/Login" />
              </div>
            }
          />
          <Route
            path="/Login"
            element={
              <div className="blur-container">
                {user ? <Navigate to="/All" replace /> : <Login setLoginUser={setLoginUser} />}
              </div>
            }
          />
          <Route
            path="/All"
            element={<Headlines />}
          />
          <Route
            path="/Register"
            element={<div className="blur-container"><Register /></div>}
          />
          <Route
            path="/news"
            element={
              <RequireLogin user={user} checkingSession={checkingSession}>
                <NewsPage />
              </RequireLogin>
            }
          />
          <Route
            path="/profile" 
            element={
              <RequireLogin user={user} checkingSession={checkingSession}>
                <Profile user={user} setLoginUser={setLoginUser} />
              </RequireLogin>
            }
          />

        </Routes>
        </ErrorBoundary>
        <Footer />
      </Router>
    </div>
  );
}

export default App;
