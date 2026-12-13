const User = require('../models/User.js');
const { validateEmail, validateUsername, duplicateKeyMessage } = require('../utils/validation.js');

// GET /userdetails (protected)
const getUserDetails = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    return res.status(200).json(user);
  } catch (error) {
    console.error('Fetching user details failed:', error.message);
    return res.status(500).json({ message: 'Server error' });
  }
};

// PUT /modifydetails (protected)
const updateUserDetails = async (req, res) => {
  const { email, username } = req.body || {};

  const validationError = validateUsername(username) || validateEmail(email);
  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  try {
    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      { username: username.trim(), email: email.trim().toLowerCase() },
      { new: true, runValidators: true }
    ).select('-password');

    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found' });
    }
    return res.status(200).json(updatedUser);
  } catch (error) {
    const duplicate = duplicateKeyMessage(error);
    if (duplicate) {
      return res.status(409).json({ message: duplicate });
    }
    console.error('Updating user details failed:', error.message);
    return res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getUserDetails, updateUserDetails };
