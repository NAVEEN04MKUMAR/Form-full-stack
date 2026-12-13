const express = require('express');
const { register, login } = require('../controllers/authController.js');
const { getUserDetails, updateUserDetails } = require('../controllers/userController.js');
const { authenticateToken } = require('../middleware/auth.js');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/userdetails', authenticateToken, getUserDetails);
router.put('/modifydetails', authenticateToken, updateUserDetails);

module.exports = router;
