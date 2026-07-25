const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// POST /api/auth/login -> UC-01 Login to System
router.post('/login', authController.login);

module.exports = router;
