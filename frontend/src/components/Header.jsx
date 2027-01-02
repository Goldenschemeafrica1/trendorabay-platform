import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useCart } from '../store/hooks/useCart';
import { toggleTheme } from '../store/slices/uiSlice';
import { logout } from '../store/slices/authSlice';
import api from '../services/api';
import './Header.css';

const navLinks = [
  { label: 'Latest', target: 'nl-latest' },
  { label: 'Communities', target: '/communities', isRoute: true },
  { label: 'Pricing', target: '/subscribe', isRoute: true },
  { label: 'Magazines', target: '/magazines', isRoute: true },
  { label: 'Marketplace', target: '/store', isRoute: true },
  { label: 'Business', target: '/business', isRoute: true },
  { label: 'Creators', target: '/creators', isRoute: true },
  { label: 'Podcasts', target: '/podcasts', isRoute: true },
  { label: 'Opportunities', target: '/opportunities', isRoute: true },
];

const Header = ({ hideThemeToggle = false }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const theme = useSelector((state) => state.ui.theme);
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const { totalItems } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const [hasActiveCapability, setHasActiveCapability] = useState(false);
  const [sellerActive, setSellerActive] = useState(false);

  const showDashboard = isAuthenticated && hasActiveCapability;

  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;
    const checkCapabilities = async () => {
      try {
        const response = await api.get('/users/profile');
        const userData = response.data?.data || response.data || {};
        let caps = userData.capabilities;
        if (typeof caps === 'string') {
          try { caps = JSON.parse(caps); } catch { caps = null; }
        }
        const active = caps && ['creator', 'business', 'seller'].some((k) => caps[k]?.active);
        if (!cancelled) {
          setHasActiveCapability(!!active);
          setSellerActive(!!caps?.seller?.active);
        }
      } catch {
        if (!cancelled) {
          setHasActiveCapability(false);
          setSellerActive(false);
        }
      }
    };
    checkCapabilities();
    return () => { cancelled = true; };
  }, [isAuthenticated]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest('.nl-profile-wrap')) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest('.nl-mobile-theme-wrap')) {
        setThemeOpen(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e) => {
      if (!e.target.closest('.nl-mobile-nav') && !e.target.closest('.nl-menubtn')) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [menuOpen]);

  const scrollToSection = (target) => {
    const link = navLinks.find(l => l.target === target);
    if (link?.isRoute) {
      navigate(target);
    } else if (target.startsWith('/')) {
      navigate(target);
    } else {
      if (location.pathname === '/') {
        document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' });
      } else {
        navigate('/');
      }
    }
    setMenuOpen(false);
  };

  const scrollToTop = () => {
    const start = window.scrollY;
    if (start === 0) return;
    const duration = 600;
    const startTime = performance.now();
    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      window.scrollTo(0, start * (1 - ease));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const handleLogoClick = (e) => {
    e.preventDefault();
    if (location.pathname === '/') {
      scrollToTop();
    } else {
      window.scrollTo(0, 0);
      navigate('/');
    }
  };

  return (
    <header className="nl-header">
      <div className="nl-container nl-nav">
        <Link className="nl-logo" to="/" onClick={handleLogoClick}><img src="/trendo-logo-v2.jpg" alt="Trendorabay" className="nl-logo-img" /></Link>
        <nav className="nl-navlinks">
          {navLinks.map((link) => (
            <button key={link.target} type="button" onClick={() => scrollToSection(link.target)}>
              {link.label}
              {link.badge && <span className="nl-nav-badge">{link.badge}</span>}
            </button>
          ))}
        </nav>
        <div className="nl-actions">
          {isAuthenticated ? (
            <div className={`nl-profile-wrap ${profileOpen ? 'nl-open' : ''}`}>
              <button
                type="button"
                className="nl-profile-icon"
                aria-label="Profile"
                onClick={(e) => {
                  e.stopPropagation();
                  setProfileOpen((open) => !open);
                }}
              >
                {user?.profile_image ? (
                  <img src={user.profile_image} alt={user.username || 'Profile'} />
                ) : (
                  <span className="nl-profile-avatar">
                    {(user?.first_name || user?.last_name)
                      ? `${user.first_name?.[0] || ''}${user.last_name?.[0] || ''}`.toUpperCase()
                      : (user?.username || 'U').replace(/[^a-zA-Z]/g, '').slice(0, 2).toUpperCase() || 'U'}
                  </span>
                )}
              </button>
              {profileOpen && (
                <div className="nl-profile-dropdown" role="menu">
                  <button
                    type="button"
                    className="nl-profile-item"
                    onClick={() => {
                      setProfileOpen(false);
                      navigate('/profile');
                    }}
                  >
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                    My Profile
                  </button>
                  {sellerActive && (
                    <button
                      type="button"
                      className="nl-profile-item"
                      onClick={() => {
                        setProfileOpen(false);
                        navigate('/dashboard', { state: { panel: 'store' } });
                      }}
                    >
                      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/><path d="M22 7v3a2 2 0 0 1-2 2v0a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12v0a2 2 0 0 1-2-2V7"/></svg>
                      My Store
                    </button>
                  )}
                  <button
                    type="button"
                    className="nl-profile-item"
                    onClick={() => {
                      setProfileOpen(false);
                      navigate('/billing');
                    }}
                  >
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>
                    Plans & Billing
                  </button>
                  {showDashboard && (
                    <button
                      type="button"
                      className="nl-profile-item"
                      onClick={() => {
                        setProfileOpen(false);
                        navigate('/dashboard');
                      }}
                    >
                      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>
                      Dashboard
                    </button>
                  )}
                  <button
                    type="button"
                    className="nl-profile-logout"
                    onClick={() => {
                      dispatch(logout());
                      setProfileOpen(false);
                      navigate('/');
                    }}
                  >
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>
                    Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="nl-loginbtn">LOGIN</Link>
          )}
          {!hideThemeToggle && (
            <button
              type="button"
              className="nl-iconbtn nl-theme-toggle"
              onClick={() => dispatch(toggleTheme())}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? '☀' : '☾'}
            </button>
          )}
          <button className="nl-iconbtn nl-search-toggle" onClick={() => navigate('/search')} aria-label="Search">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="7"/>
              <path d="m20 20-3.5-3.5"/>
            </svg>
          </button>
          {isAuthenticated && (
            <button className="nl-iconbtn nl-cart-toggle" onClick={() => navigate('/cart')} aria-label="Cart">
              🛒
              <span className="nl-cart-count">{totalItems}</span>
            </button>
          )}
          <button className="nl-menubtn" onClick={() => setMenuOpen((open) => !open)} aria-label="Menu">☰</button>
        </div>
      </div>
      {menuOpen && (
        <div className="nl-container nl-mobile-nav">
          {navLinks.map((link) => (
            <button
              key={`${link.target}-mobile`}
              type="button"
              onClick={() => scrollToSection(link.target)}
            >
              <span>{link.label}</span>
              {link.badge && <span className="nl-nav-badge">{link.badge}</span>}
            </button>
          ))}
          {!hideThemeToggle && (
            <div className={`nl-mobile-theme-wrap ${themeOpen ? 'nl-open' : ''}`}>
              <button
                type="button"
                className="nl-mobile-theme-trigger"
                onClick={(e) => {
                  e.stopPropagation();
                  setThemeOpen((open) => !open);
                }}
              >
                <span>Theme</span>
                <span className="nl-mobile-chevron">▼</span>
              </button>
              {themeOpen && (
                <div className="nl-mobile-theme-dropdown">
                  <button
                    type="button"
                    className="nl-mobile-theme-option"
                    onClick={() => {
                      dispatch(toggleTheme());
                      setThemeOpen(false);
                    }}
                  >
                    {theme === 'dark' ? '☀ Light Mode' : '☾ Dark Mode'}
                  </button>
                </div>
              )}
            </div>
          )}
          {isAuthenticated && (
            <button
              type="button"
              onClick={() => {
                navigate('/cart');
                setMenuOpen(false);
              }}
              className="nl-mobile-cart-btn"
            >
              🛒 Cart ({totalItems})
            </button>
          )}
        </div>
      )}
    </header>
  );
};

export default Header;
