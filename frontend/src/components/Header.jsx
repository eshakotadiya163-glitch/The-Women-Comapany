import React, { useContext, useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { useLuxuryStore } from '../context/LuxuryStoreContext';
import './Header.css';

// ─── TWC Monogram SVG (inline, brand-accurate, no image dependency) ──────────
const TWCMonogram = () => (
  <svg
    className="twc-logo-svg"
    viewBox="0 0 96 96"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="The Women Company monogram"
    role="img"
  >
    {/* Outer gold ring */}
    <circle cx="48" cy="48" r="46" stroke="#C9A86A" strokeWidth="1.2" />
    {/* Inner ring */}
    <circle cx="48" cy="48" r="40" stroke="#C9A86A" strokeWidth="0.6" strokeDasharray="2 3" />
    {/* Corner decorative dots */}
    <circle cx="48" cy="4"  r="1.5" fill="#C9A86A" />
    <circle cx="48" cy="92" r="1.5" fill="#C9A86A" />
    <circle cx="4"  cy="48" r="1.5" fill="#C9A86A" />
    <circle cx="92" cy="48" r="1.5" fill="#C9A86A" />
    {/* TWC Lettermark */}
    <text
      x="48"
      y="43"
      textAnchor="middle"
      fontFamily="'Playfair Display', Georgia, serif"
      fontSize="18"
      fontWeight="700"
      fill="#C9A86A"
      letterSpacing="2"
    >
      TWC
    </text>
    {/* Tagline under letters */}
    <line x1="30" y1="53" x2="66" y2="53" stroke="#C9A86A" strokeWidth="0.6" />
    <text
      x="48"
      y="64"
      textAnchor="middle"
      fontFamily="'Poppins', sans-serif"
      fontSize="5.5"
      fontWeight="400"
      fill="#C9A86A"
      letterSpacing="2.5"
    >
      EST. 2018
    </text>
  </svg>
);

// ─── Cart Icon ────────────────────────────────────────────────────────────────
const CartIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={1.4}
    stroke="currentColor"
    className="twc-icon"
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007Z"
    />
  </svg>
);

// ─── User Icon ────────────────────────────────────────────────────────────────
const UserIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={1.4}
    stroke="currentColor"
    className="twc-icon"
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z"
    />
  </svg>
);

// ─── Logout Icon ──────────────────────────────────────────────────────────────
const LogoutIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={1.4}
    stroke="currentColor"
    className="twc-icon"
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M8.25 9V5.25A2.25 2.25 0 0 1 10.5 3h6a2.25 2.25 0 0 1 2.25 2.25v13.5A2.25 2.25 0 0 1 16.5 21h-6a2.25 2.25 0 0 1-2.25-2.25V15m-3 0-3-3m0 0 3-3m-3 3H15"
    />
  </svg>
);

// ─── Hamburger Icon ────────────────────────────────────────────────────────────
const MenuIcon = ({ isOpen }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
    className="twc-icon"
    aria-hidden="true"
  >
    {isOpen ? (
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
    ) : (
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
    )}
  </svg>
);

// ─── Nav links config ─────────────────────────────────────────────────────────
const NAV_LINKS = [
  { to: '/',       label: 'Home'     },
  { to: '/shop',   label: 'Shop'     },
  { to: '/about',  label: 'About Us' },
  { to: '/contact',label: 'Contact'  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Main Header Component
// ─────────────────────────────────────────────────────────────────────────────
const Header = () => {
  const { userInfo, logout } = useContext(AuthContext);
  const { cartCount } = useLuxuryStore();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);
  const menuRef = useRef(null);

  // Fade-in on mount
  useEffect(() => {
    const t = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(t);
  }, []);

  // Sticky shadow on scroll
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMenuOpen(false);
  }, [location]);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [menuOpen]);

  // Close on Escape
  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  const isActive = (path) =>
    path === '/'
      ? location.pathname === '/'
      : location.pathname.startsWith(path);

  return (
    <header
      className={`twc-header ${scrolled ? 'twc-header--scrolled' : ''} ${mounted ? 'twc-header--mounted' : ''}`}
      role="banner"
    >
      {/* ── Announcement bar ──────────────────────────────────── */}
      <div className="twc-announcement" role="complementary" aria-label="Site announcement">
        <p>Free shipping on orders over ₹500 &nbsp;·&nbsp; Luxury Beauty Delivered</p>
      </div>

      {/* ── Brand Identity Block ──────────────────────────────── */}
      <div className="twc-brand-block">
        <Link to="/" className="twc-brand-link" aria-label="The Women Company — Go to homepage">
          <div className="twc-logo-wrap">
            <TWCMonogram />
          </div>

          <div className="twc-ornament" aria-hidden="true">
            <span className="twc-ornament__line" />
            <span className="twc-ornament__motif">✦</span>
            <span className="twc-ornament__line" />
          </div>

          <span className="twc-brand-name">The Women Company</span>
          <span className="twc-brand-tagline">Luxury Beauty &amp; Wellness</span>
        </Link>
      </div>

      {/* ── Navigation Row ────────────────────────────────────── */}
      <nav
        className="twc-nav-row"
        role="navigation"
        aria-label="Primary navigation"
        ref={menuRef}
      >
        {/* Nav links — desktop */}
        <ul className="twc-nav-links" role="list">
          {NAV_LINKS.map(({ to, label }) => (
            <li key={to} role="listitem">
              <Link
                to={to}
                className={`twc-nav-link ${isActive(to) ? 'twc-nav-link--active' : ''}`}
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Nav divider (desktop only) */}
        <div className="twc-nav-divider" aria-hidden="true" />

        {/* Right actions */}
        <div className="twc-nav-actions">
          {/* Cart */}
          <Link to="/cart" className="twc-action-btn" aria-label={`Cart, ${cartCount} items`}>
            <CartIcon />
            {cartCount > 0 && (
              <span className="twc-cart-badge" aria-hidden="true">{cartCount > 9 ? '9+' : cartCount}</span>
            )}
          </Link>

          {/* User block */}
          {userInfo ? (
            <div className="twc-user-block">
              <Link to="/dashboard" className="twc-action-btn twc-user-btn" aria-label={`My account: ${userInfo.name}`}>
                <UserIcon />
                <span className="twc-user-name">{userInfo?.name?.split(' ')[0] || 'User'}</span>
              </Link>
              <button
                onClick={logout}
                className="twc-action-btn twc-logout-btn"
                aria-label="Sign out"
                title="Sign out"
              >
                <LogoutIcon />
              </button>
            </div>
          ) : (
            <Link to="/login" className="twc-signin-btn" aria-label="Sign in to your account">
              Sign In
            </Link>
          )}

          {/* Mobile hamburger */}
          <button
            className="twc-hamburger"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-controls="twc-mobile-menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            <MenuIcon isOpen={menuOpen} />
          </button>
        </div>

        {/* Mobile drawer */}
        <div
          id="twc-mobile-menu"
          className={`twc-mobile-menu ${menuOpen ? 'twc-mobile-menu--open' : ''}`}
          aria-hidden={!menuOpen}
        >
          <ul className="twc-mobile-links" role="list">
            {NAV_LINKS.map(({ to, label }) => (
              <li key={to} role="listitem">
                <Link
                  to={to}
                  className={`twc-mobile-link ${isActive(to) ? 'twc-mobile-link--active' : ''}`}
                  tabIndex={menuOpen ? 0 : -1}
                >
                  {label}
                </Link>
              </li>
            ))}
            <li role="listitem" className="twc-mobile-divider" aria-hidden="true" />
            {userInfo ? (
              <>
                <li role="listitem">
                  <Link to="/dashboard" className="twc-mobile-link" tabIndex={menuOpen ? 0 : -1}>
                    My Account
                  </Link>
                </li>
                <li role="listitem">
                  <button onClick={logout} className="twc-mobile-link twc-mobile-logout" tabIndex={menuOpen ? 0 : -1}>
                    Sign Out
                  </button>
                </li>
              </>
            ) : (
              <li role="listitem">
                <Link to="/login" className="twc-mobile-link twc-mobile-signin" tabIndex={menuOpen ? 0 : -1}>
                  Sign In
                </Link>
              </li>
            )}
          </ul>
        </div>
      </nav>

      {/* Gold hairline base rule */}
      <div className="twc-header-rule" aria-hidden="true" />
    </header>
  );
};

export default Header;



