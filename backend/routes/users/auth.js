import express from 'express';
import crypto from 'crypto';
import { redisAuthLimiter } from '../../middleware/redisRateLimiter.js';
import { UserService } from '../../services/userService.js';
import { sendWelcomeEmail } from '../../services/emailService.js';
import logger from '../../config/logger.js';
import { logFailedLogin, logSuccessfulLogin, logAccountLockout } from '../../middleware/securityLogger.js';

const router = express.Router();

router.post('/register', redisAuthLimiter, async (req, res, next) => {
  try {
    const { username, email, password, first_name, last_name, country, phone } = req.body;

    if (!email || !password || !username) {
      return res.status(400).json({
        success: false,
        error: 'Email, password, and username are required'
      });
    }

    if (!phone) {
      return res.status(400).json({
        success: false,
        error: 'Phone number is required'
      });
    }

    // Validate phone number format
    if (!/^\+?[0-9\s\-\(\)]{10,30}$/.test(phone.replace(/\s/g, ''))) {
      return res.status(400).json({
        success: false,
        error: 'Invalid phone number format'
      });
    }

    // Password validation - check for minimum requirements
    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        error: 'Password must be at least 8 characters'
      });
    }

    // Check for at least one uppercase and one lowercase
    if (!/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
      return res.status(400).json({
        success: false,
        error: 'Password must contain both uppercase and lowercase letters'
      });
    }

    // Check for at least one number
    if (!/\d/.test(password)) {
      return res.status(400).json({
        success: false,
        error: 'Password must contain at least one number'
      });
    }

    // Check for at least one special character (optional but recommended)
    // Not strictly required to match frontend behavior

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedUsername = username.trim();


    const existingEmailUser = await UserService.findUserByEmail(normalizedEmail);
    if (existingEmailUser) {
      return res.status(409).json({
        success: false,
        error: 'User with this email already exists'
      });
    }


    const existingUsernameUser = await UserService.findUserByUsername(normalizedUsername);
    if (existingUsernameUser) {
      return res.status(409).json({
        success: false,
        error: 'Username already taken'
      });
    }


    const userData = await UserService.createUser({
      username: normalizedUsername,
      email: normalizedEmail,
      password,
      first_name,
      last_name,
      country: country || 'KE',
      phone
    });


    const token = UserService.generateToken(userData);

    const isProduction = process.env.NODE_ENV === 'production';
    const isCrossDomain = process.env.FRONTEND_URL && !process.env.FRONTEND_URL.includes('localhost');

    res.cookie('token', token, {
      httpOnly: true,
      secure: isProduction,
      sameSite: isCrossDomain ? 'none' : (isProduction ? 'strict' : 'lax'),
      maxAge: 30 * 24 * 60 * 60 * 1000,
      path: '/'
    });

    sendWelcomeEmail(normalizedEmail, userData.first_name || userData.username)
      .then((result) => {
        if (!result?.success) logger.warn('[auth] Welcome email not sent for new user', { email: normalizedEmail, reason: result?.error });
      })
      .catch((err) => logger.error('[auth] Welcome email failed for new user', { email: normalizedEmail, error: err.message }));

    res.status(201).json({
      success: true,
      data: userData,
      token: token, // Include token in response for cross-domain scenarios
      message: 'User registered successfully'
    });
  } catch (error) {
    console.error('Registration error:', error.message);
    console.error('Error stack:', error.stack);
    next(error);
  }
});

router.post('/login', redisAuthLimiter, async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const ip = req.ip || req.connection.remoteAddress;
    const userAgent = req.get('user-agent') || 'unknown';


    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Email and password are required'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const lockStatus = await UserService.isAccountLocked(normalizedEmail);
    if (lockStatus.locked) {
      logAccountLockout(normalizedEmail, ip, userAgent);
      return res.status(423).json({
        success: false,
        error: `Account locked due to too many failed attempts. Try again in ${lockStatus.remainingTime} minutes.`
      });
    }

    const user = await UserService.findUserByEmail(normalizedEmail);

    if (!user) {
      await UserService.recordFailedLoginAttempt(normalizedEmail);
      logFailedLogin(normalizedEmail, ip, userAgent);
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password'
      });
    }

    const isPasswordValid = await UserService.comparePassword(password, user.password);

    if (!isPasswordValid) {
      const shouldLock = await UserService.recordFailedLoginAttempt(normalizedEmail);
      logFailedLogin(normalizedEmail, ip, userAgent);

      if (shouldLock) {
        logAccountLockout(normalizedEmail, ip, userAgent);
        return res.status(423).json({
          success: false,
          error: 'Too many failed login attempts. Account locked for 15 minutes.'
        });
      }

      return res.status(401).json({
        success: false,
        error: 'Invalid email or password'
      });
    }

    await UserService.clearFailedLoginAttempts(normalizedEmail);
    logSuccessfulLogin(user.id, normalizedEmail, ip, userAgent);

    const token = UserService.generateToken(user);

    const userWithoutPassword = UserService.sanitizeUser(user);

    const isProduction = process.env.NODE_ENV === 'production';
    const isCrossDomain = process.env.FRONTEND_URL && !process.env.FRONTEND_URL.includes('localhost');

    res.cookie('token', token, {
      httpOnly: true,
      secure: isProduction,
      sameSite: isCrossDomain ? 'none' : (isProduction ? 'strict' : 'lax'),
      maxAge: 30 * 24 * 60 * 60 * 1000,
      path: '/'
    });

    res.json({
      success: true,
      data: {
        user: userWithoutPassword,
        token: token // Include token in response for cross-domain scenarios
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({
      success: false,
      error: 'Login failed',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Sign in / sign up with Google — verifies the GIS ID token, then
// logs into the existing account or creates one for the Google email.
router.post('/google', redisAuthLimiter, async (req, res, next) => {
  try {
    const { credential } = req.body || {};
    const clientId = process.env.GOOGLE_CLIENT_ID;

    if (!clientId) {
      return res.status(503).json({ success: false, error: 'Google sign-in is not configured' });
    }
    if (!credential) {
      return res.status(400).json({ success: false, error: 'Missing Google credential' });
    }

    const tokenInfo = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
    ).then(r => r.json());

    if (!tokenInfo.sub || tokenInfo.aud !== clientId || tokenInfo.email_verified === 'false' || !tokenInfo.email) {
      return res.status(401).json({ success: false, error: 'Google sign-in failed. Please try again.' });
    }

    const email = String(tokenInfo.email).trim().toLowerCase();
    let user = await UserService.findUserByEmail(email);
    let isNewUser = false;

    if (!user) {
      isNewUser = true;
      // Derive a unique username from the email local part
      const base = email.split('@')[0].replace(/[^a-zA-Z0-9_]/g, '').toLowerCase() || 'user';
      let username = base.slice(0, 20);
      if (username.length < 3) username = `${username}user`;
      let suffix = 0;
      while (await UserService.findUserByUsername(username)) {
        suffix += 1;
        username = `${base.slice(0, 16)}${suffix}`.slice(0, 20);
      }

      const randomPassword = crypto.randomBytes(24).toString('hex');
      user = await UserService.createUser({
        username,
        email,
        password: randomPassword,
        first_name: tokenInfo.given_name || null,
        last_name: tokenInfo.family_name || null,
        country: null,
        phone: null
      });
    }

    if (isNewUser) {
      sendWelcomeEmail(email, user.first_name || user.username)
        .then((result) => {
          if (!result?.success) logger.warn('[auth] Welcome email not sent for new Google user', { email, reason: result?.error });
        })
        .catch((err) => logger.error('[auth] Welcome email failed for new Google user', { email, error: err.message }));
    }

    const token = UserService.generateToken(user);
    const userWithoutPassword = UserService.sanitizeUser(user);

    const isProduction = process.env.NODE_ENV === 'production';
    const isCrossDomain = process.env.FRONTEND_URL && !process.env.FRONTEND_URL.includes('localhost');

    res.cookie('token', token, {
      httpOnly: true,
      secure: isProduction,
      sameSite: isCrossDomain ? 'none' : (isProduction ? 'strict' : 'lax'),
      maxAge: 30 * 24 * 60 * 60 * 1000,
      path: '/'
    });

    res.json({
      success: true,
      data: {
        user: userWithoutPassword,
        token
      }
    });
  } catch (error) {
    console.error('Google auth error:', error);
    next(error);
  }
});

router.post('/logout', (req, res) => {
  try {
    res.clearCookie('token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
      path: '/'
    });

    res.json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    console.error('Logout error:', error);
    return res.status(500).json({
      success: false,
      error: 'Logout failed'
    });
  }
});

export default router;
