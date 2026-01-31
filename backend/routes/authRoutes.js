const express = require('express');
const { login, getMe, register } = require('../controllers/authController');
const { getDepartments } = require('../controllers/adminController');
const { verifyToken } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/login', login);
router.post('/register', register);
router.get('/departments', getDepartments);
router.get('/me', verifyToken, getMe);

module.exports = router;
