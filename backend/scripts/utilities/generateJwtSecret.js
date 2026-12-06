import crypto from 'crypto';

// Generate a secure random JWT secret
const generateSecret = () => {
  return crypto.randomBytes(64).toString('hex');
};

const secret = generateSecret();
console.log(`JWT_SECRET=${secret}`);
