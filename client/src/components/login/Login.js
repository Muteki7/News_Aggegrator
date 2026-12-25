import React, { useState } from 'react';
import api, { clearToken, errorMessage, saveToken } from '../../api';
import './style.css';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const Login = ({ setLoginUser }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState(null);
  // Set by the register page after a successful registration.
  const notice = location.state?.message;
  const [user, setUser] = useState({
    email: '',
    password: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUser({
      ...user,
      [name]: value,
    });
  };

  const login = async () => {
    try {
      const response = await api.post('/user/login', user);
      saveToken(response.data.token);
      setLoginUser(response.data.user);
      navigate('/All');
    } catch (error) {
      console.error('Login failed:', error.message);
      clearToken();
      setLoginUser(null);
      setError(errorMessage(error, 'Login failed. Please try again.'));
    }
  };

  return (
    <div className="login-body">
      <div className="login-center-container">
        <div className="login-form-container">
          <div className="login-header">
            Login To Your Account
          </div>
          {notice && !error && <p role="status" className="text-success text-center">{notice}</p>}
          {error && <p role="alert" className="text-danger text-center">{error}</p>}
          <div className="login-form">
            <form action="#" autoComplete="off">
              <div className="login-form-group">
                <div className="login-form-relative">
                  <input
                    type="text"
                    id="login-sign-in-email"
                    className="login-form-input"
                    name="email"
                    value={user.email}
                    onChange={handleChange}
                    placeholder="Your email"
                    autoComplete='username'
                  />
                </div>
              </div>
              <div className="login-form-group">
                <div className="login-form-relative">
                  <input
                    type="password"
                    id="login-sign-in-password"
                    className="login-form-input"
                    name="password"
                    value={user.password}
                    onChange={handleChange}
                    placeholder="Your password"
                    autoComplete='current-password'
                  />
                </div>
              </div>
              <div className="login-form-group">
                <button
                  type="button"
                  className="login-button"
                  onClick={login}
                >
                  Login
                </button>
              </div>
            </form>
          </div>
          <div className="login-form-group login-flex items-center justify-center mt-6">
            <Link to="/Register" className="login-register-link text-gray-300">
              <span className="login-ml-2">You don't have an account?</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
