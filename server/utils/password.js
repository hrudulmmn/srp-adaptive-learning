import crypto from 'crypto';

export function generateTemporaryPassword() {
  // 10 chars, URL-safe, readable enough to copy once.
  return crypto.randomBytes(8).toString('base64url').slice(0, 10);
}

export function validatePassword(password) {
  if (!password || password.length < 8) {
    return 'Password must be at least 8 characters.';
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return 'Password must include at least one letter and one number.';
  }
  return '';
}
