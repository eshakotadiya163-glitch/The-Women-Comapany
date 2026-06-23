import React, { useState, useEffect } from 'react';
import { FiSmartphone, FiLock, FiClock, FiAlertCircle } from 'react-icons/fi';
import './FirebaseOtpComponents.css';

/**
 * PhoneNumberScreen Component
 * @param {object} props
 * @param {function} props.onOtpSent - Callback function when OTP is successfully sent
 * @param {boolean} props.loading - Parent loading state
 * @param {string} props.initialPhone - Initial phone number if any
 */
export const PhoneNumberScreen = ({ onOtpSent, loading, initialPhone = '' }) => {
  const [phoneNumber, setPhoneNumber] = useState(initialPhone);
  const [error, setError] = useState('');

  const validatePhone = (num) => {
    // Basic mobile validation for 10 digits
    const cleaned = num.replace(/\D/g, '');
    return cleaned.length === 10;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const cleaned = phoneNumber.replace(/\D/g, '');
    if (!validatePhone(cleaned)) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    // Add +91 country code (India) as requested
    const fullPhoneNumber = `+91${cleaned}`;
    try {
      await onOtpSent(fullPhoneNumber);
    } catch (err) {
      setError(err.message || 'Failed to send OTP. Please try again.');
    }
  };

  return (
    <div className="otp-component phone-number-screen">
      <div className="otp-icon-header">
        <FiSmartphone className="otp-header-icon" />
      </div>
      <h3 className="otp-component-title">Verify Your Mobile</h3>
      <p className="otp-component-subtitle">
        We will send a 6-digit secure verification OTP to your phone number via Firebase.
      </p>

      <form onSubmit={handleSubmit} className="otp-component-form">
        <div className="otp-form-group">
          <label htmlFor="phoneNumberInput">Mobile Number</label>
          <div className="phone-input-wrapper">
            <span className="phone-country-code">+91</span>
            <input
              type="tel"
              id="phoneNumberInput"
              placeholder="98765 43210"
              maxLength={10}
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ''))}
              required
              disabled={loading}
              autoComplete="tel"
            />
          </div>
        </div>

        {error && (
          <div className="otp-error-alert">
            <FiAlertCircle />
            <span>{error}</span>
          </div>
        )}

        <div id="recaptcha-container" className="recaptcha-wrapper"></div>

        <button 
          type="submit" 
          className="otp-submit-btn premium-btn" 
          disabled={loading}
        >
          {loading ? (
            <div className="otp-spinner-row">
              <span className="otp-mini-spinner"></span>
              <span>Sending OTP...</span>
            </div>
          ) : (
            'Send Verification OTP'
          )}
        </button>
      </form>
    </div>
  );
};

/**
 * OTPVerificationScreen Component
 * @param {object} props
 * @param {function} props.onVerify - Callback function when user submits 6-digit OTP
 * @param {function} props.onResend - Callback function to resend OTP
 * @param {boolean} props.loading - Parent loading state
 * @param {number} props.timer - Seconds left on countdown timer
 * @param {string} props.phoneNumber - The phone number OTP was sent to (for display)
 */
export const OTPVerificationScreen = ({ onVerify, onResend, loading, timer, phoneNumber }) => {
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (otp.length !== 6) {
      setError('Please enter the 6-digit verification code.');
      return;
    }

    try {
      await onVerify(otp);
    } catch (err) {
      setError(err.message || 'OTP verification failed. Please try again.');
    }
  };

  const maskedPhone = phoneNumber ? phoneNumber.slice(0, 6) + 'XXXX' + phoneNumber.slice(10) : '';

  return (
    <div className="otp-component otp-verification-screen">
      <div className="otp-icon-header">
        <FiLock className="otp-header-icon" />
      </div>
      <h3 className="otp-component-title">Enter Verification Code</h3>
      <p className="otp-component-subtitle text-highlight">
        Enter the 6-digit OTP code sent to <strong>{maskedPhone || phoneNumber}</strong>
      </p>

      <form onSubmit={handleSubmit} className="otp-component-form">
        <div className="otp-form-group">
          <input
            type="text"
            className="otp-digit-input"
            placeholder="123456"
            maxLength={6}
            pattern="\d{6}"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
            disabled={loading}
            required
            autoFocus
          />
        </div>

        {error && (
          <div className="otp-error-alert">
            <FiAlertCircle />
            <span>{error}</span>
          </div>
        )}

        <div className="otp-timer-info-row">
          <FiClock className="timer-icon" />
          {timer > 0 ? (
            <span>Resend code in <strong>{timer}s</strong></span>
          ) : (
            <button 
              type="button" 
              className="resend-otp-trigger" 
              onClick={onResend}
              disabled={loading}
            >
              Resend OTP Code
            </button>
          )}
        </div>

        <button 
          type="submit" 
          className="otp-submit-btn premium-btn" 
          disabled={loading || otp.length !== 6}
        >
          {loading ? (
            <div className="otp-spinner-row">
              <span className="otp-mini-spinner"></span>
              <span>Verifying...</span>
            </div>
          ) : (
            'Verify & Confirm'
          )}
        </button>
      </form>
    </div>
  );
};
