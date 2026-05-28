import React, { useState } from 'react';
import './Login.css';

function Login({ onLogin }) {
  const [username, setUsername] = useState('chalkpad_student');
  const [password, setPassword] = useState('password');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      onLogin({ username, role: 'Student', name: 'Vinay Kumar' });
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="login-container">
      <div className="login-glow"></div>
      <div className="login-card">
        <div className="login-header">
          <div className="logo-badge">CP</div>
          <h1>Chalkpad Pro</h1>
          <p className="subtitle">College Management System Clone</p>
        </div>
        
        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="username">Username / Roll No</label>
            <input 
              type="text" 
              id="username" 
              value={username} 
              onChange={(e) => setUsername(e.target.value)} 
              required 
              placeholder="Enter your username"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input 
              type="password" 
              id="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required 
              placeholder="Enter your password"
            />
          </div>

          <button type="submit" className="login-button" disabled={loading}>
            {loading ? 'Logging in...' : 'Sign In'}
          </button>
        </form>

        <div className="login-footer">
          <p>Please share your original Chalkpad Pro pages' source code.</p>
          <p className="instruction">We will replace this placeholder with your actual login and dashboard layouts!</p>
        </div>
      </div>
    </div>
  );
}

export default Login;
