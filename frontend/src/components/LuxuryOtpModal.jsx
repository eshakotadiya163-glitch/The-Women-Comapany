import React, { useState, useRef, useEffect, useCallback } from 'react';
import './LuxuryOtpModal.css';

// ─── SVG Icons (inline, no external library dependency) ───────────────────────

const ShieldIcon = () => (
  <svg width="14" height="16" viewBox="0 0 14 16" fill="none" aria-hidden="true">
    <path
      d="M7 0L0.5 2.5V7.5C0.5 11.25 3.3 14.73 7 15.5C10.7 14.73 13.5 11.25 13.5 7.5V2.5L7 0Z"
      fill="currentColor"
    />
    <path d="M5 8L6.5 9.5L9.5 6.5" stroke="white" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const CloseIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
    <path d="M1 1L17 17M17 1L1 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const CheckIcon = () => (
  <svg width="36" height="36" viewBox="0 0 36 36" fill="none" aria-hidden="true">
    <path
      className="twc-check-path"
      d="M6 18L14 26L30 10"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const RefreshIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <path
      d="M12.5 2.5A6.5 6.5 0 1 0 13 7"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <path d="M13 2.5V5.5H10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// ─── TWC Monogram ──────────────────────────────────────────────────────────────

const TWCMonogram = () => (
  <div className="twc-monogram" aria-label="The Women Company">
    <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
      <circle cx="24" cy="24" r="23" stroke="#C9A86A" strokeWidth="1" opacity="0.5" />
      <circle cx="24" cy="24" r="19" stroke="#C9A86A" strokeWidth="0.5" opacity="0.3" />
      <text
        x="50%"
        y="55%"
        dominantBaseline="middle"
        textAnchor="middle"
        fontFamily="'Playfair Display', serif"
        fontSize="14"
        fontWeight="700"
        fill="#C9A86A"
        letterSpacing="1"
      >
        TWC
      </text>
    </svg>
  </div>
);

// ─── Main Component ────────────────────────────────────────────────────────────

const LuxuryOtpModal = ({
  isOpen,
  formattedPhone,
  timer,
  loading,
  onVerify,
  onResend,
  onCancel,
}) => {
  const [digits, setDigits] = useState(Array(6).fill(''));
  const [activeIndex, setActiveIndex] = useState(-1);
  const [phase, setPhase] = useState('idle'); // 'idle' | 'verifying' | 'success' | 'closing'
  const refs = useRef([]);

  // Reset on every open
  useEffect(() => {
    if (isOpen) {
      setDigits(Array(6).fill(''));
      setPhase('idle');
      setActiveIndex(-1);
      // Defer focus until animation completes
      const t = setTimeout(() => refs.current[0]?.focus(), 200);
      return () => clearTimeout(t);
    }
  }, [isOpen]);

  // ── Keyboard & input handling ────────────────────────────────────────────────

  const focusAt = (idx) => {
    const el = refs.current[Math.max(0, Math.min(5, idx))];
    if (el) el.focus();
  };

  const handleInput = useCallback((idx, value) => {
    // Filter non-digits
    const clean = value.replace(/\D/g, '');
    if (!clean && value !== '') return;

    // Paste handling: distribute across boxes
    if (clean.length > 1) {
      const next = Array(6).fill('');
      clean.slice(0, 6).split('').forEach((ch, i) => { if (idx + i < 6) next[idx + i] = ch; });
      setDigits(next);
      const lastFilled = Math.min(idx + clean.length - 1, 5);
      const nextEmpty = next.indexOf('', idx);
      focusAt(nextEmpty === -1 ? lastFilled : nextEmpty);
      return;
    }

    // Single digit
    const next = [...digits];
    next[idx] = clean;
    setDigits(next);
    if (clean && idx < 5) focusAt(idx + 1);
  }, [digits]);

  const handleKeyDown = useCallback((idx, e) => {
    if (e.key === 'Backspace') {
      if (!digits[idx] && idx > 0) {
        const next = [...digits];
        next[idx - 1] = '';
        setDigits(next);
        focusAt(idx - 1);
      } else if (digits[idx]) {
        const next = [...digits];
        next[idx] = '';
        setDigits(next);
      }
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      focusAt(idx - 1);
    } else if (e.key === 'ArrowRight' && idx < 5) {
      focusAt(idx + 1);
    } else if (e.key === 'Enter') {
      handleVerify();
    }
  }, [digits]);

  // Trap focus inside modal when open
  const handleOverlayKeyDown = (e) => {
    if (e.key === 'Escape') handleClose();
  };

  // ── Actions ──────────────────────────────────────────────────────────────────

  const code = digits.join('');
  const isComplete = code.length === 6;

  const handleVerify = async () => {
    if (!isComplete || loading) return;
    setPhase('verifying');
    try {
      await onVerify(code);
      setPhase('success');
      setTimeout(() => handleClose(), 2800);
    } catch {
      setPhase('idle'); // Reset to allow retry
    }
  };

  const handleClose = () => {
    setPhase('closing');
    setTimeout(() => {
      onCancel();
      setPhase('idle');
    }, 420);
  };

  // ── Format helpers ────────────────────────────────────────────────────────────

  const maskedPhone = (() => {
    if (!formattedPhone) return '+91 ••••••9999';
    const parts = formattedPhone.trim().split(' ');
    const code = parts.length > 1 ? parts[0] : '';
    const num = parts.length > 1 ? parts.slice(1).join('') : parts[0];
    const masked = num.length > 4 ? '•'.repeat(num.length - 4) + num.slice(-4) : num;
    return `${code} ${masked}`.trim();
  })();

  const mm = String(Math.floor(timer / 60)).padStart(2, '0');
  const ss = String(timer % 60).padStart(2, '0');
  const timerProgress = Math.max(0, Math.min(1, timer / 60));

  // ── Render guard ─────────────────────────────────────────────────────────────

  if (!isOpen && phase !== 'closing') return null;

  const isClosing = phase === 'closing';
  const isSuccess = phase === 'success';

  return (
    <div
      className={`twc-overlay ${isClosing ? 'twc-overlay--out' : 'twc-overlay--in'}`}
      onClick={(e) => e.target === e.currentTarget && handleClose()}
      onKeyDown={handleOverlayKeyDown}
      role="dialog"
      aria-modal="true"
      aria-label="OTP Verification"
    >
      <div className={`twc-card ${isClosing ? 'twc-card--out' : 'twc-card--in'}`}>

        {/* ── Decorative corner accent ─────────────────────────────── */}
        <div className="twc-corner-glow" aria-hidden="true" />

        {/* ── Close button ─────────────────────────────────────────── */}
        {!isSuccess && (
          <button
            className="twc-close"
            onClick={handleClose}
            disabled={loading}
            aria-label="Close verification"
          >
            <CloseIcon />
          </button>
        )}

        {/* ══════════════════════ SUCCESS STATE ══════════════════════ */}
        {isSuccess ? (
          <div className="twc-success" role="status" aria-live="polite">
            <div className="twc-success__ring">
              <div className="twc-success__ring-outer" />
              <div className="twc-success__ring-inner">
                <CheckIcon />
              </div>
            </div>
            <p className="twc-success__label">Verification Successful</p>
            <p className="twc-success__sub">Your order is being processed securely.</p>
          </div>

        ) : (
        /* ══════════════════════ MAIN STATE ════════════════════════ */
          <>
            {/* ── Brand Header ────────────────────────────────────────── */}
            <header className="twc-header">
              <TWCMonogram />

              <div className="twc-badge">
                <ShieldIcon />
                <span>Secure Checkout Verification</span>
              </div>

              <h1 className="twc-title">Verify Your Mobile Number</h1>

              <div className="twc-gold-rule" aria-hidden="true">
                <span className="twc-gold-rule__line" />
                <span className="twc-gold-rule__diamond" />
                <span className="twc-gold-rule__line" />
              </div>

              <p className="twc-subtitle">
                For your security, please confirm the verification code sent to your registered mobile number.
              </p>

              <div className="twc-phone-pill" aria-label={`Phone number: ${maskedPhone}`}>
                <span className="twc-phone-pill__dot" aria-hidden="true" />
                {maskedPhone}
              </div>
            </header>

            {/* ── OTP Inputs ──────────────────────────────────────────── */}
            <div className="twc-otp" role="group" aria-label="Enter 6-digit verification code">
              {digits.map((d, i) => (
                <div
                  key={i}
                  className={`twc-otp__cell ${d ? 'twc-otp__cell--filled' : ''} ${activeIndex === i ? 'twc-otp__cell--active' : ''}`}
                >
                  <input
                    ref={(el) => (refs.current[i] = el)}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={6}
                    value={d}
                    autoComplete={i === 0 ? 'one-time-code' : 'off'}
                    disabled={loading || phase === 'verifying'}
                    onChange={(e) => handleInput(i, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(i, e)}
                    onFocus={() => setActiveIndex(i)}
                    onBlur={() => setActiveIndex(-1)}
                    aria-label={`Digit ${i + 1}`}
                  />
                  {d && <span className="twc-otp__filled-dot" aria-hidden="true" />}
                </div>
              ))}
            </div>

            {/* ── Timer / Resend ───────────────────────────────────────── */}
            <div className="twc-timer-zone" aria-live="polite" aria-atomic="true">
              {timer > 0 ? (
                <div className="twc-countdown">
                  <svg className="twc-countdown__ring" viewBox="0 0 20 20" aria-hidden="true">
                    <circle cx="10" cy="10" r="8" fill="none" stroke="#E8E0D8" strokeWidth="2" />
                    <circle
                      cx="10" cy="10" r="8"
                      fill="none"
                      stroke="#C9A86A"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * 8}`}
                      strokeDashoffset={`${2 * Math.PI * 8 * (1 - timerProgress)}`}
                      transform="rotate(-90 10 10)"
                      style={{ transition: 'stroke-dashoffset 1s linear' }}
                    />
                  </svg>
                  <span>
                    Resend available in <strong aria-live="off">{mm}:{ss}</strong>
                  </span>
                </div>
              ) : (
                <div className="twc-resend">
                  <p className="twc-resend__prompt">Didn't receive the code?</p>
                  <button
                    className="twc-resend__btn"
                    onClick={onResend}
                    disabled={loading}
                    type="button"
                  >
                    <RefreshIcon />
                    <span>Resend Verification Code</span>
                  </button>
                </div>
              )}
            </div>

            {/* ── Actions ─────────────────────────────────────────────── */}
            <div className="twc-actions">
              <button
                className={`twc-btn-primary ${!isComplete ? 'twc-btn-primary--disabled' : ''}`}
                onClick={handleVerify}
                disabled={!isComplete || loading || phase === 'verifying'}
                type="button"
                aria-busy={phase === 'verifying'}
              >
                {phase === 'verifying' ? (
                  <span className="twc-spinner" aria-hidden="true" />
                ) : (
                  <>
                    <span className="twc-btn-primary__shimmer" aria-hidden="true" />
                    Verify &amp; Place Order
                  </>
                )}
              </button>

              <button
                className="twc-btn-secondary"
                onClick={handleClose}
                disabled={loading || phase === 'verifying'}
                type="button"
              >
                Cancel
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default LuxuryOtpModal;
