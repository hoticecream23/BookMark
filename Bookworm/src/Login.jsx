import React, { useState } from 'react';
import logo from './logo.svg';
import './Login.css';
import { Link } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await axios.post(`${API_URL}/login`, { email, password });

      if (response.data.success) {
        // Store JWT token in localStorage
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));

        // Navigate to Reader
        navigate('/Reader');
      } else {
        setError(response.data.message || 'Login failed');
      }
    } catch (err) {
      console.error('Login error:', err);

      if (err.response) {
        // Server responded with an error
        if (err.response.status === 429) {
          setError('Too many login attempts. Please try again later.');
        } else if (err.response.data && err.response.data.message) {
          setError(err.response.data.message);
        } else if (err.response.data && err.response.data.errors) {
          // Validation errors
          const errorMessages = err.response.data.errors.map(e => e.msg).join(', ');
          setError(errorMessages);
        } else {
          setError('Invalid email or password');
        }
      } else if (err.request) {
        // Request made but no response
        setError('Cannot connect to server. Please check your connection.');
      } else {
        setError('An unexpected error occurred. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='signup-page'>
      <div className='form'>
        <img src={logo} className='logoo' alt="Logo" />
        <form className='form-ele' onSubmit={handleSubmit}>
          <div>
            <label className='label-login'>Email</label>
            <br />
            <input
              type='email'
              className='textbox'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
            />
          </div>
          <br />
          <div>
            <label className='label-login'>Password</label>
            <br />
            <input
              type='password'
              className='textbox'
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
            />
          </div>
          <br />
          {error && <p className="error-message" style={{ color: 'red' }}>{error}</p>}
          <br />
          <button
            type='submit'
            className='login-button'
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        <br />
        <div className='create-account'>
          <Link to='/Signup' className='label-login'>
            <p>Don't have an account?</p>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Login;
