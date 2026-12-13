const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User.js');
const { jwtSecret, jwtExpiresIn } = require('../config/config.js');
const {
  validateEmail,
  validateUsername,
  validatePassword,
  duplicateKeyMessage,
} = require('../utils/validation.js');

const SALT_ROUNDS = 10;

const signToken = (user) => jwt.sign({ id: user._id }, jwtSecret, { expiresIn: jwtExpiresIn });

const toPublicUser = (user) => ({ id: user._id, username: user.username, email: user.email });

// POST /register
const register = async (req, res) => {
  const { username, email, password, confirmpassword } = req.body || {};

  const validationError =
    validateUsername(username) ||
    validateEmail(email) ||
    validatePassword(password) ||
    (password !== confirmpassword ? 'Passwords do not match' : null);

  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  const normalizedUsername = username.trim();
  const normalizedEmail = email.trim().toLowerCase();

  try {
    if (await User.exists({ username: normalizedUsername })) {
      return res.status(409).json({ message: 'Username is already taken' });
    }
    if (await User.exists({ email: normalizedEmail })) {
      return res.status(409).json({ message: 'Email is already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await User.create({
      username: normalizedUsername,
      email: normalizedEmail,
      password: hashedPassword,
    });

    return res.status(201).json({
      message: 'User registered successfully',
      token: signToken(user),
      user: toPublicUser(user),
    });
  } catch (error) {
    const duplicate = duplicateKeyMessage(error);
    if (duplicate) {
      return res.status(409).json({ message: duplicate });
    }
    console.error('Registration failed:', error.message);
    return res.status(500).json({ message: 'Server error' });
  }
};

// POST /login
const login = async (req, res) => {
  const { email, password } = req.body || {};

  if (validateEmail(email) || typeof password !== 'string' || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  try {
    const user = await User.findOne({ email: email.trim().toLowerCase() });
    const passwordMatches = user ? await bcrypt.compare(password, user.password) : false;

    if (!passwordMatches) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    return res.status(200).json({
      message: 'Login successful',
      token: signToken(user),
      user: toPublicUser(user),
    });
  } catch (error) {
    console.error('Login failed:', error.message);
    return res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { register, login };
