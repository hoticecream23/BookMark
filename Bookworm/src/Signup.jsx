import React, { useState } from 'react';
import logo from './logo.svg';
import './Login.css';
import { Link } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

function Signup() {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [passwordValidation, setPasswordValidation] = useState({
    minLength: false,
    hasUpperCase: false,
    hasLowerCase: false,
    hasNumber: false
  });
  const navigate = useNavigate();

  const validatePassword = (pwd) => {
    setPasswordValidation({
      minLength: pwd.length >= 8,
      hasUpperCase: /[A-Z]/.test(pwd),
      hasLowerCase: /[a-z]/.test(pwd),
      hasNumber: /\d/.test(pwd)
    });
  };

  const handlePasswordChange = (e) => {
    const pwd = e.target.value;
    setPassword(pwd);
    validatePassword(pwd);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Client-side validation
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (!passwordValidation.minLength || !passwordValidation.hasUpperCase ||
        !passwordValidation.hasLowerCase || !passwordValidation.hasNumber) {
      setError('Please meet all password requirements');
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(`${API_URL}/signup`, { name, email, password });

      if (response.data.success) {
        // Store JWT token in localStorage
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));

        // Navigate to Reader with success message
        navigate('/Reader');
      } else {
        setError(response.data.message || 'Signup failed');
      }
    } catch (err) {
      console.error('Signup error:', err);

      if (err.response) {
        // Server responded with an error
        if (err.response.status === 429) {
          setError('Too many signup attempts. Please try again later.');
        } else if (err.response.status === 409) {
          setError('An account with this email already exists. Please login instead.');
        } else if (err.response.data && err.response.data.message) {
          setError(err.response.data.message);
        } else if (err.response.data && err.response.data.errors) {
          // Validation errors
          const errorMessages = err.response.data.errors.map(e => e.msg).join(', ');
          setError(errorMessages);
        } else {
          setError('Signup failed. Please try again.');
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
            <label className='label-login'>Username</label>
            <br />
            <input
              type='text'
              className='textbox'
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              minLength={2}
              maxLength={50}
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
              onChange={handlePasswordChange}
              required
              disabled={loading}
            />
            {password && (
              <div style={{ fontSize: '12px', marginTop: '8px', color: '#666' }}>
                <div style={{ color: passwordValidation.minLength ? 'green' : 'red' }}>
                  {passwordValidation.minLength ? '✓' : '✗'} At least 8 characters
                </div>
                <div style={{ color: passwordValidation.hasUpperCase ? 'green' : 'red' }}>
                  {passwordValidation.hasUpperCase ? '✓' : '✗'} One uppercase letter
                </div>
                <div style={{ color: passwordValidation.hasLowerCase ? 'green' : 'red' }}>
                  {passwordValidation.hasLowerCase ? '✓' : '✗'} One lowercase letter
                </div>
                <div style={{ color: passwordValidation.hasNumber ? 'green' : 'red' }}>
                  {passwordValidation.hasNumber ? '✓' : '✗'} One number
                </div>
              </div>
            )}
          </div>
          <br />
          <div>
            <label className='label-login'>Confirm Password</label>
            <br />
            <input
              type='password'
              className='textbox'
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              disabled={loading}
            />
            {confirmPassword && (
              <div style={{ fontSize: '12px', marginTop: '8px' }}>
                <div style={{ color: password === confirmPassword ? 'green' : 'red' }}>
                  {password === confirmPassword ? '✓ Passwords match' : '✗ Passwords do not match'}
                </div>
              </div>
            )}
          </div>
          <br />
          {error && <p className="error-message" style={{ color: 'red' }}>{error}</p>}
          <br />
          <button
            type='submit'
            className='login-button'
            disabled={loading}
          >
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>
        <br />
        <div className='create-account'>
          <Link to='/Login'>
            <p className='label-login'>Have an account?</p>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Signup;
