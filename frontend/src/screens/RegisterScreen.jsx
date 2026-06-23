import React, { useState, useContext, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { toast } from 'react-toastify';
import api from '../utils/api';
import { sendOtpToPhone } from '../utils/firebase';
import { OTPVerificationScreen } from '../components/FirebaseOtpComponents';
import './AuthScreens.css';

const RegisterScreen = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // OTP and Firebase states
  const [requiresOtp, setRequiresOtp] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [timer, setTimer] = useState(0);
  const [confirmationResult, setConfirmationResult] = useState(null);
  const [formattedPhone, setFormattedPhone] = useState('');

  const { login, userInfo } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const intervalRef = useRef(null);

  const redirect = new URLSearchParams(location.search).get('redirect') || '/';

  useEffect(() => {
    if (userInfo) {
      navigate(redirect);
    }
  }, [userInfo, redirect, navigate]);

  // Timer logic for resend OTP
  useEffect(() => {
    if (timer > 0) {
      intervalRef.current = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [timer]);

  const handleInitSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    
    const cleanedPhone = phone.replace(/\D/g, '');
    if (cleanedPhone.length !== 10) {
      toast.error('Please enter a valid 10-digit mobile number.');
      return;
    }

    setLoading(true);
    const fullPhoneNumber = `+91${cleanedPhone}`;
    setFormattedPhone(fullPhoneNumber);

    try {
      // 1. Check if user already exists on the backend first to prevent duplicate registrations
      await api.post('/users/register-init', {
        name,
        email,
        password,
        phone: fullPhoneNumber
      });

      // 2. Trigger Firebase Phone Auth OTP
      const result = await sendOtpToPhone(fullPhoneNumber, 'recaptcha-container');
      setConfirmationResult(result);
      setRequiresOtp(true);
      setTimer(60);
      toast.success('Firebase OTP verification code sent to your mobile!');
    } catch (error) {
      console.error('Registration init error:', error);
      toast.error(error.response?.data?.message || error.message || 'Failed to send verification OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (code) => {
    setLoading(true);
    try {
      if (!confirmationResult) {
        throw new Error('Verification session expired. Please register again.');
      }

      // 1. Confirm code on frontend via Firebase SDK
      const userCredential = await confirmationResult.confirm(code);
      
      // 2. Obtain Firebase ID token securely
      const idToken = await userCredential.user.getIdToken();

      // 3. Submit ID token and registration details to backend for verification and account creation
      const { data } = await api.post('/auth/verify-phone', {
        idToken,
        name,
        email,
        password,
        phone: formattedPhone
      });

      login(data);
      toast.success('Registration successful! Account verified.');
      navigate(redirect);
    } catch (error) {
      console.error('OTP Verification error:', error);
      toast.error(error.response?.data?.message || error.message || 'OTP verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (timer > 0) return;
    setLoading(true);
    try {
      const result = await sendOtpToPhone(formattedPhone, 'recaptcha-container');
      setConfirmationResult(result);
      setTimer(60);
      toast.success('New OTP code sent successfully.');
    } catch (error) {
      console.error(error);
      toast.error(error.message || 'Failed to resend OTP.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1 className="auth-title">{requiresOtp ? 'Verify Mobile' : 'Create Account'}</h1>
        <p className="auth-subtitle">
          {requiresOtp 
            ? `We sent a code to your registered mobile number.`
            : 'Join The Women Company today'}
        </p>

        {!requiresOtp ? (
          <form onSubmit={handleInitSubmit} className="auth-form">
            <div className="form-group">
              <label htmlFor="name">Full Name</label>
              <input
                type="text"
                id="name"
                placeholder="Esha"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                placeholder="esha@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="phone">Mobile Number</label>
              <div className="phone-input-wrapper" style={{ margin: 0 }}>
                <span className="phone-country-code" style={{ padding: '0.65rem 0.9rem', fontSize: '0.9rem' }}>+91</span>
                <input
                  type="tel"
                  id="phone"
                  placeholder="98765 43210"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  required
                  disabled={loading}
                  style={{ padding: '0.65rem 0.9rem', fontSize: '0.95rem' }}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input
                type="password"
                id="confirmPassword"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                disabled={loading}
              />
            </div>

            <div id="recaptcha-container"></div>

            <button type="submit" className="auth-submit-btn" disabled={loading}>
              {loading ? 'Sending OTP...' : 'Register'}
            </button>
          </form>
        ) : (
          <div style={{ marginTop: '1.5rem' }}>
            <OTPVerificationScreen 
              onVerify={handleVerifyOtp} 
              onResend={handleResend} 
              loading={loading} 
              timer={timer} 
              phoneNumber={formattedPhone} 
            />
            <button 
              type="button" 
              className="auth-cancel-btn" 
              onClick={() => setRequiresOtp(false)}
              style={{ marginTop: '1.5rem', width: '100%', border: 'none', background: 'transparent', textDecoration: 'underline', color: '#6c6a69', cursor: 'pointer' }}
            >
              Back to Register
            </button>
          </div>
        )}

        {!requiresOtp && (
          <div className="auth-footer">
            Already have an account?{' '}
            <Link to={`/login?redirect=${redirect}`}>Sign In here</Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default RegisterScreen;