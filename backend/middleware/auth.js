import jwt from 'jsonwebtoken';

const auth = (req, res, next) => {
  try {
    // Try to get token from httpOnly cookie first, fallback to Authorization header
    const cookieToken = req.cookies?.token;
    const headerToken = req.header('Authorization')?.replace('Bearer ', '');
    const token = cookieToken || headerToken;

    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'No authentication token, access denied'
      });
    }

    // Fail-fast if JWT_SECRET is not set
    if (!process.env.JWT_SECRET) {
      console.error('CRITICAL: JWT_SECRET not set in environment variables. Authentication cannot function.');
      return res.status(500).json({
        success: false,
        error: 'Server configuration error: JWT secret not configured'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Reject non-session tokens (e.g. password-reset tokens share the same secret)
    if (decoded.purpose && decoded.purpose !== 'auth') {
      return res.status(401).json({
        success: false,
        error: 'Token is not valid'
      });
    }

    req.userId = decoded.userId;
    req.userEmail = decoded.email;
    req.userRole = decoded.role;

    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      error: 'Token is not valid'
    });
  }
};

export default auth;
