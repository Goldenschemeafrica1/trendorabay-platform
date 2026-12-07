import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { apiRequest } from '../../services/api';
import { loginSuccess } from '../../store/slices/authSlice';
import { toast } from 'react-toastify';
import './AuthPage.css';

// [name, dial code] — used for the country dropdown and phone prefix
const COUNTRIES = [
  ['Afghanistan', '+93'], ['Albania', '+355'], ['Algeria', '+213'], ['Andorra', '+376'],
  ['Angola', '+244'], ['Antigua and Barbuda', '+1268'], ['Argentina', '+54'], ['Armenia', '+374'],
  ['Australia', '+61'], ['Austria', '+43'], ['Azerbaijan', '+994'], ['Bahamas', '+1242'],
  ['Bahrain', '+973'], ['Bangladesh', '+880'], ['Barbados', '+1246'], ['Belarus', '+375'],
  ['Belgium', '+32'], ['Belize', '+501'], ['Benin', '+229'], ['Bhutan', '+975'],
  ['Bolivia', '+591'], ['Bosnia and Herzegovina', '+387'], ['Botswana', '+267'], ['Brazil', '+55'],
  ['Brunei', '+673'], ['Bulgaria', '+359'], ['Burkina Faso', '+226'], ['Burundi', '+257'],
  ['Cambodia', '+855'], ['Cameroon', '+237'], ['Canada', '+1'], ['Cape Verde', '+238'],
  ['Central African Republic', '+236'], ['Chad', '+235'], ['Chile', '+56'], ['China', '+86'],
  ['Colombia', '+57'], ['Comoros', '+269'], ['Congo', '+242'], ['Costa Rica', '+506'],
  ['Croatia', '+385'], ['Cuba', '+53'], ['Cyprus', '+357'], ['Czechia', '+420'],
  ['Democratic Republic of the Congo', '+243'], ['Denmark', '+45'], ['Djibouti', '+253'],
  ['Dominica', '+1767'], ['Dominican Republic', '+1809'], ['Ecuador', '+593'], ['Egypt', '+20'],
  ['El Salvador', '+503'], ['Equatorial Guinea', '+240'], ['Eritrea', '+291'], ['Estonia', '+372'],
  ['Eswatini', '+268'], ['Ethiopia', '+251'], ['Fiji', '+679'], ['Finland', '+358'],
  ['France', '+33'], ['Gabon', '+241'], ['Gambia', '+220'], ['Georgia', '+995'],
  ['Germany', '+49'], ['Ghana', '+233'], ['Greece', '+30'], ['Grenada', '+1473'],
  ['Guatemala', '+502'], ['Guinea', '+224'], ['Guinea-Bissau', '+245'], ['Guyana', '+592'],
  ['Haiti', '+509'], ['Honduras', '+504'], ['Hungary', '+36'], ['Iceland', '+354'],
  ['India', '+91'], ['Indonesia', '+62'], ['Iran', '+98'], ['Iraq', '+964'],
  ['Ireland', '+353'], ['Israel', '+972'], ['Italy', '+39'], ['Jamaica', '+1876'],
  ['Japan', '+81'], ['Jordan', '+962'], ['Kazakhstan', '+7'], ['Kenya', '+254'],
  ['Kiribati', '+686'], ['Kosovo', '+383'], ['Kuwait', '+965'], ['Kyrgyzstan', '+996'],
  ['Laos', '+856'], ['Latvia', '+371'], ['Lebanon', '+961'], ['Lesotho', '+266'],
  ['Liberia', '+231'], ['Libya', '+218'], ['Liechtenstein', '+423'], ['Lithuania', '+370'],
  ['Luxembourg', '+352'], ['Madagascar', '+261'], ['Malawi', '+265'], ['Malaysia', '+60'],
  ['Maldives', '+960'], ['Mali', '+223'], ['Malta', '+356'], ['Marshall Islands', '+692'],
  ['Mauritania', '+222'], ['Mauritius', '+230'], ['Mexico', '+52'], ['Micronesia', '+691'],
  ['Moldova', '+373'], ['Monaco', '+377'], ['Mongolia', '+976'], ['Montenegro', '+382'],
  ['Morocco', '+212'], ['Mozambique', '+258'], ['Myanmar', '+95'], ['Namibia', '+264'],
  ['Nauru', '+674'], ['Nepal', '+977'], ['Netherlands', '+31'], ['New Zealand', '+64'],
  ['Nicaragua', '+505'], ['Niger', '+227'], ['Nigeria', '+234'], ['North Korea', '+850'],
  ['North Macedonia', '+389'], ['Norway', '+47'], ['Oman', '+968'], ['Pakistan', '+92'],
  ['Palau', '+680'], ['Palestine', '+970'], ['Panama', '+507'], ['Papua New Guinea', '+675'],
  ['Paraguay', '+595'], ['Peru', '+51'], ['Philippines', '+63'], ['Poland', '+48'],
  ['Portugal', '+351'], ['Qatar', '+974'], ['Romania', '+40'], ['Russia', '+7'],
  ['Rwanda', '+250'], ['Samoa', '+685'], ['San Marino', '+378'], ['Saudi Arabia', '+966'],
  ['Senegal', '+221'], ['Serbia', '+381'], ['Seychelles', '+248'], ['Sierra Leone', '+232'],
  ['Singapore', '+65'], ['Slovakia', '+421'], ['Slovenia', '+386'], ['Solomon Islands', '+677'],
  ['Somalia', '+252'], ['South Africa', '+27'], ['South Korea', '+82'], ['South Sudan', '+211'],
  ['Spain', '+34'], ['Sri Lanka', '+94'], ['Sudan', '+249'], ['Suriname', '+597'],
  ['Sweden', '+46'], ['Switzerland', '+41'], ['Syria', '+963'], ['Taiwan', '+886'],
  ['Tajikistan', '+992'], ['Tanzania', '+255'], ['Thailand', '+66'], ['Timor-Leste', '+670'],
  ['Togo', '+228'], ['Tonga', '+676'], ['Trinidad and Tobago', '+1868'], ['Tunisia', '+216'],
  ['Turkey', '+90'], ['Turkmenistan', '+993'], ['Tuvalu', '+688'], ['Uganda', '+256'],
  ['Ukraine', '+380'], ['United Arab Emirates', '+971'], ['United Kingdom', '+44'],
  ['United States', '+1'], ['Uruguay', '+598'], ['Uzbekistan', '+998'], ['Vanuatu', '+678'],
  ['Vatican City', '+379'], ['Venezuela', '+58'], ['Vietnam', '+84'], ['Yemen', '+967'],
  ['Zambia', '+260'], ['Zimbabwe', '+263']
];

// country name -> dial code, for the phone prefix logic
const COUNTRY_DIAL_CODES = Object.fromEntries(COUNTRIES);

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

const AuthPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const googleLoginRef = useRef(null);
  const googleSignupRef = useRef(null);
  const [isSignup, setIsSignup] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [passwordStrength, setPasswordStrength] = useState(0);

  // Login form state
  const [loginData, setLoginData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });

  // Signup form state
  const [signupData, setSignupData] = useState({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    phone: '',
    country: 'Kenya',
    password: '',
    agreeToTerms: false
  });

  // Check URL hash to determine initial mode
  useEffect(() => {
    if (location.hash === '#signup') {
      setIsSignup(true);
    }
  }, [location.hash]);

  // Auth pages always render in light mode — suspend the dark-mode class
  // while mounted and restore it on leave.
  useEffect(() => {
    const had = document.body.classList.contains('dark-mode');
    if (had) document.body.classList.remove('dark-mode');
    return () => { if (had) document.body.classList.add('dark-mode'); };
  }, []);

  // Country change handler — the phone field shows this country's dial code as a prefix
  const handleCountryChange = (e) => {
    setSignupData(prev => ({ ...prev, country: e.target.value }));
  };

  // Password strength calculation
  useEffect(() => {
    const password = signupData.password;
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
    if (/\d/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    setPasswordStrength(score);
  }, [signupData.password]);

  const handleLoginChange = (e) => {
    const { name, value, type, checked } = e.target;
    setLoginData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    setErrors(prev => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  };

  const handleSignupChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSignupData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    setErrors(prev => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  };

  const validateLoginForm = () => {
    const newErrors = {};
    if (!loginData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(loginData.email)) {
      newErrors.email = 'Email is invalid';
    }
    if (!loginData.password) {
      newErrors.password = 'Password is required';
    }
    return newErrors;
  };

  const validateSignupForm = () => {
    const newErrors = {};
    if (!signupData.username) {
      newErrors.username = 'Please choose a username';
    } else if (signupData.username.length < 3) {
      newErrors.username = 'Username must be at least 3 characters';
    } else if (!/^[a-zA-Z0-9_]+$/.test(signupData.username)) {
      newErrors.username = 'Username can only contain letters, numbers, and underscores';
    }
    if (!signupData.email) {
      newErrors.email = 'Please enter your email address';
    } else if (!/\S+@\S+\.\S+/.test(signupData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    const phoneDigits = signupData.phone.replace(/[^\d]/g, '');
    if (!phoneDigits) {
      newErrors.phone = 'Please enter your phone number';
    } else if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      newErrors.phone = 'Please enter a valid phone number';
    }
    if (!signupData.password) {
      newErrors.password = 'Please create a password';
    } else if (signupData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }
    if (!signupData.agreeToTerms) {
      newErrors.agreeToTerms = 'You must agree to the Terms of Service and Privacy Policy to continue';
    }
    return newErrors;
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validateLoginForm();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsLoading(true);
    setErrors({});

    try {
      const response = await apiRequest.post('/users/login', {
        email: loginData.email,
        password: loginData.password
      });

      if (response.data.success) {
        dispatch(loginSuccess(response.data.data));
        if (response.data.data?.token) {
          localStorage.setItem('authToken', response.data.data.token);
        }

        const redirectUrl = localStorage.getItem('redirectAfterLogin');
        if (redirectUrl) {
          localStorage.removeItem('redirectAfterLogin');
          navigate(redirectUrl);
        } else {
          navigate('/');
        }
        toast.success('Signed in successfully. Welcome back!');
      }
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Login failed. Please try again.';
      setErrors({ general: errorMessage });
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // Google sign-in — GIS credential callback
  const handleGoogleCredential = async (response) => {
    if (!response?.credential) return;
    setIsLoading(true);
    setErrors({});
    try {
      const res = await apiRequest.post('/users/google', { credential: response.credential });
      if (res.data?.success) {
        dispatch(loginSuccess(res.data.data));
        if (res.data.data?.token) {
          localStorage.setItem('authToken', res.data.data.token);
        }
        const redirectUrl = localStorage.getItem('redirectAfterLogin');
        if (redirectUrl) {
          localStorage.removeItem('redirectAfterLogin');
          navigate(redirectUrl);
        } else {
          navigate('/');
        }
        toast.success('Signed in with Google. Welcome!');
      }
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Google sign-in failed. Please try again.';
      setErrors({ general: errorMessage });
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validateSignupForm();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      // Scroll to first error
      const firstErrorField = Object.keys(newErrors)[0];
      const errorElement = document.getElementById(firstErrorField)
        || document.querySelector(`[name="${firstErrorField}"]`);
      if (errorElement) {
        errorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        errorElement.focus();
      }
      // Show toast notification
      toast.error('Please fill in all required fields correctly');
      return;
    }

    setIsLoading(true);
    setErrors({});

    const dialCode = COUNTRY_DIAL_CODES[signupData.country] || '';
    const phoneValue = signupData.phone.trim().startsWith('+')
      ? signupData.phone.trim()
      : `${dialCode}${signupData.phone.replace(/[^\d]/g, '')}`;

    try {
      const response = await apiRequest.post('/users/register', {
        username: signupData.username,
        email: signupData.email,
        password: signupData.password,
        first_name: signupData.firstName,
        last_name: signupData.lastName,
        country: signupData.country,
        phone: phoneValue
      });

      if (response?.data?.success === true) {
        dispatch(loginSuccess({ user: response.data.data }));
        if (response.data.token) {
          localStorage.setItem('authToken', response.data.token);
        }
        toast.success('Welcome to Trendorabay! Check your inbox to confirm your email.');
        setTimeout(() => {
          navigate('/');
        }, 1500);
      } else {
        setErrors({ general: response?.data?.error || 'Registration failed' });
        toast.error(response?.data?.error || 'Registration failed');
      }
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.message || 'Registration failed. Please try again.';
      setErrors({ general: errorMessage });
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const switchPanel = (target) => {
    setIsSignup(target === 'signup');
    setErrors({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Keep the latest Google credential handler accessible to the GIS callback
  const googleHandlerRef = useRef(null);
  googleHandlerRef.current = handleGoogleCredential;

  // Load Google Identity Services and render the sign-in buttons
  const googleInitializedRef = useRef(false);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || googleInitializedRef.current) return;
    googleInitializedRef.current = true;

    const renderButtons = () => {
      if (!window.google?.accounts?.id) return;
      // GIS only allows one initialize() per page — guard at window level so
      // remounts (navigation, StrictMode) don't re-initialize
      if (!window.__gisInitialized) {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: (res) => googleHandlerRef.current?.(res)
        });
        window.__gisInitialized = true;
      }
      const opts = { theme: 'outline', size: 'large', width: 280 };
      if (googleLoginRef.current) {
        googleLoginRef.current.innerHTML = '';
        window.google.accounts.id.renderButton(googleLoginRef.current, opts);
      }
      if (googleSignupRef.current) {
        googleSignupRef.current.innerHTML = '';
        window.google.accounts.id.renderButton(googleSignupRef.current, opts);
      }
    };

    if (window.google?.accounts?.id) {
      renderButtons();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = renderButtons;
    document.head.appendChild(script);
  }, []);

  const getPasswordStrengthColor = (index) => {
    const colors = ['#e05252', '#e8a33d', '#c9c93a', '#3fae5a'];
    return index < passwordStrength ? colors[Math.max(0, passwordStrength - 1)] : '#e6e6e6';
  };

  const getPasswordHint = () => {
    if (!signupData.password) {
      return { text: 'Use 8+ characters with a mix of letters, numbers and symbols.', color: '#999' };
    } else if (passwordStrength <= 2) {
      return { text: 'Weak — add uppercase letters, numbers or symbols.', color: '#d16a6a' };
    } else if (passwordStrength === 3) {
      return { text: 'Good — a symbol would make it stronger.', color: '#c99a2e' };
    } else {
      return { text: 'Strong password. Nice work.', color: '#3fae5a' };
    }
  };

  const visualData = {
    signin: {
      label: 'Sign in',
      title: 'Welcome back.',
      desc: 'Sign in to continue reading stories, managing your profile and staying up to date with African creativity.',
      badge: 'Welcome back',
      quote: 'Every story you\'ve saved, every creator you\'ve followed — right where you left them.',
      images: [
        '/road-to-1m-followers.jpg'
      ]
    },
    signup: {
      label: 'Sign up',
      title: 'Create your account.',
      desc: 'Join 85,000+ readers discovering the best of African creativity — stories, creators and culture, delivered weekly.',
      badge: 'New members welcome',
      quote: 'The stories that shape Africa deserve an audience that shows up.',
      images: [
        '/road-to-1m-followers.jpg'
      ]
    }
  };

  const currentVisual = isSignup ? visualData.signup : visualData.signin;

  return (
    <main className="auth-wrap">
      {/* LEFT: FORMS */}
      <section className="auth-form-panel">
        <div className="auth-inner">
          {/* HEADER ROW — logo + heading text */}
          <div className="auth-header">
            <Link to="/" className="brand">
              <div className="tb-logo-badge">
                <img src="/auth-logo.jpg" alt="Trendorabay" />
              </div>
            </Link>

            <div className="auth-head">
              <span className="brand-label">{currentVisual.label}</span>
              <h1>{currentVisual.title}</h1>
              <p>{currentVisual.desc}</p>
            </div>
          </div>

          {/* SIGN IN PANEL */}
          <div className={`panel ${!isSignup ? 'active' : ''}`}>
            <form onSubmit={handleLoginSubmit} noValidate>
              {errors.general && (
                <div className="error-message general-error">
                  {errors.general}
                </div>
              )}

              <div className="field">
                <label htmlFor="signin-email">Email address</label>
                <input
                  id="signin-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="yangmani@company.com"
                  value={loginData.email}
                  onChange={handleLoginChange}
                  disabled={isLoading}
                  className={errors.email ? 'error' : ''}
                />
                {errors.email && <span className="error-text">{errors.email}</span>}
              </div>

              <div className="field">
                <label htmlFor="signin-password">Password</label>
                <div className="pw-wrap">
                  <input
                    id="signin-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    placeholder="Enter your password"
                    value={loginData.password}
                    onChange={handleLoginChange}
                    disabled={isLoading}
                    className={errors.password ? 'error' : ''}
                  />
                  <button
                    type="button"
                    className="pw-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                {errors.password && <span className="error-text">{errors.password}</span>}
              </div>

              <div className="options-row">
                <div className="remember">
                  <input
                    id="remember"
                    name="rememberMe"
                    type="checkbox"
                    checked={loginData.rememberMe}
                    onChange={handleLoginChange}
                    disabled={isLoading}
                  />
                  <label htmlFor="remember">Remember me</label>
                </div>
                <Link to="/forgot-password" className="forgot">Forgot password?</Link>
              </div>

              <button className="submit-btn" type="submit" disabled={isLoading}>
                {isLoading ? 'Signing in…' : 'Sign in'}
              </button>

              {GOOGLE_CLIENT_ID && (
                <>
                  <div className="divider">or</div>
                  <div className="google-btn-wrap" ref={googleLoginRef} />
                </>
              )}
            </form>

            <p className="switch-line">Don't have an account? <button type="button" onClick={() => switchPanel('signup')}>Create one</button></p>
          </div>

          {/* SIGN UP PANEL */}
          <div className={`panel ${isSignup ? 'active' : ''}`}>
            <form onSubmit={handleSignupSubmit} noValidate>
              {errors.general && (
                <div className="error-message general-error">
                  {errors.general}
                </div>
              )}

              <div className="field">
                <label htmlFor="username">Username</label>
                <input
                  id="username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  required
                  placeholder="janedoe"
                  pattern="[a-zA-Z0-9_]{3,20}"
                  value={signupData.username}
                  onChange={handleSignupChange}
                  disabled={isLoading}
                  className={errors.username ? 'error' : ''}
                />
                {errors.username && <span className="error-text">{errors.username}</span>}
                <div className="pw-hint">3–20 characters. Letters, numbers and underscores only.</div>
              </div>

              <div className="field">
                <label htmlFor="country">Country</label>
                <select
                  id="country"
                  name="country"
                  required
                  value={signupData.country}
                  onChange={handleCountryChange}
                  disabled={isLoading}
                >
                  {COUNTRIES.map(([name, dial]) => (
                    <option key={name} value={name}>{name} ({dial})</option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="signup-email">Email address</label>
                <input
                  id="signup-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="jane@company.com"
                  value={signupData.email}
                  onChange={handleSignupChange}
                  disabled={isLoading}
                  className={errors.email ? 'error' : ''}
                />
                {errors.email && <span className="error-text">{errors.email}</span>}
              </div>

              <div className="field">
                <label htmlFor="phone">Phone number</label>
                <div className="phone-wrap">
                  <span className="phone-prefix">{COUNTRY_DIAL_CODES[signupData.country] || '+'}</span>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel-national"
                    required
                    placeholder="712 345 678"
                    inputMode="tel"
                    value={signupData.phone}
                    onChange={handleSignupChange}
                    disabled={isLoading}
                    className={errors.phone ? 'error' : ''}
                  />
                </div>
                {errors.phone && <span className="error-text">{errors.phone}</span>}
                <div className="pw-hint">Country code is added automatically from your selected country</div>
              </div>

              <div className="field">
                <label htmlFor="signup-password">Password</label>
                <div className="pw-wrap">
                  <input
                    id="signup-password"
                    name="password"
                    type={showSignupPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    placeholder="At least 8 characters"
                    value={signupData.password}
                    onChange={handleSignupChange}
                    disabled={isLoading}
                    className={errors.password ? 'error' : ''}
                  />
                  <button
                    type="button"
                    className="pw-toggle"
                    onClick={() => setShowSignupPassword(!showSignupPassword)}
                    aria-label={showSignupPassword ? 'Hide password' : 'Show password'}
                  >
                    {showSignupPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                <div className="pw-strength" aria-hidden="true">
                  <i style={{ background: getPasswordStrengthColor(0) }}></i>
                  <i style={{ background: getPasswordStrengthColor(1) }}></i>
                  <i style={{ background: getPasswordStrengthColor(2) }}></i>
                  <i style={{ background: getPasswordStrengthColor(3) }}></i>
                </div>
                <div className="pw-hint" style={{ color: getPasswordHint().color }}>
                  {getPasswordHint().text}
                </div>
                {errors.password && <span className="error-text">{errors.password}</span>}
              </div>

              <div className="check-row">
                <input
                  id="terms"
                  name="agreeToTerms"
                  type="checkbox"
                  required
                  checked={signupData.agreeToTerms}
                  onChange={handleSignupChange}
                  disabled={isLoading}
                  className={errors.agreeToTerms ? 'error' : ''}
                />
                <label htmlFor="terms">
                  I agree to the <Link to="/terms">Terms of Service</Link> and <Link to="/privacy">Privacy Policy</Link>, and consent to receiving occasional emails from Trendorabay.
                </label>
              </div>
              {errors.agreeToTerms && <span className="error-text terms-error">{errors.agreeToTerms}</span>}

              <button className="submit-btn" type="submit" disabled={isLoading}>
                {isLoading ? 'Creating account…' : 'Create account'}
              </button>

              {GOOGLE_CLIENT_ID && (
                <>
                  <div className="divider">or</div>
                  <div className="google-btn-wrap" ref={googleSignupRef} />
                </>
              )}
            </form>

            <p className="switch-line">Already have an account? <button type="button" onClick={() => switchPanel('signin')}>Sign in</button></p>
          </div>
        </div>
      </section>

      {/* RIGHT: VISUAL + QUOTE STACKED */}
      <aside className="auth-visual">
        <div className="visual-top">
          <div className="visual-badge"><i></i> <span>{currentVisual.badge}</span></div>
        </div>

        <div className="visual-mosaic">
          <div className="vm-tile vm-1"><img src={currentVisual.images[0]} alt="Team meeting" /></div>
        </div>

        <div className="visual-quote-card">
          <p className="visual-quote" dangerouslySetInnerHTML={{ __html: `"${currentVisual.quote}"` }}></p>
        </div>
      </aside>
    </main>
  );
};

export default AuthPage;
