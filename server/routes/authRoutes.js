/**
 * @module routes/authRoutes
 * @description Express router for authentication, verification, and password reset endpoints.
 */
const express = require('express');
const router = express.Router();
const { signup, login, googleAuth, check, logout, forgotPassword, resetPassword, verifyEmail, resendVerification } = require('../controllers/authController');
const { createRateLimiter } = require('../middleware/rateLimit');

const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 25,
  message: 'Too many authentication attempts, please try again later.',
});

router.use(authLimiter);

router.post('/signup', signup);
router.post('/login', login);
router.post('/google', googleAuth);
router.post('/check', check);
router.post('/logout', logout);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.get('/verify-email/:token', verifyEmail);
router.post('/resend-verification', resendVerification);

module.exports = router; 