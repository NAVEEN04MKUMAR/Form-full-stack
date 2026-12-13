const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[a-zA-Z0-9_.-]{3,30}$/;
const MIN_PASSWORD_LENGTH = 6;

const isNonEmptyString = (value) => typeof value === 'string' && value.trim().length > 0;

// Returns an error message, or null when the value is valid.
const validateEmail = (email) => {
  if (!isNonEmptyString(email)) return 'Email is required';
  if (!EMAIL_REGEX.test(email.trim())) return 'Email format is invalid';
  return null;
};

const validateUsername = (username) => {
  if (!isNonEmptyString(username)) return 'Username is required';
  if (!USERNAME_REGEX.test(username.trim())) {
    return 'Username must be 3-30 characters (letters, numbers, _ . -)';
  }
  return null;
};

const validatePassword = (password) => {
  if (typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters`;
  }
  return null;
};

// Maps a MongoDB duplicate-key error (code 11000) to a readable message.
const duplicateKeyMessage = (error) => {
  if (!error || error.code !== 11000) return null;
  const field = Object.keys(error.keyPattern || error.keyValue || {})[0] || 'value';
  return `${field.charAt(0).toUpperCase()}${field.slice(1)} is already registered`;
};

module.exports = {
  validateEmail,
  validateUsername,
  validatePassword,
  duplicateKeyMessage,
};
