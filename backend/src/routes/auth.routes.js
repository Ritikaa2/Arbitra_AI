import { Router } from 'express';
import {
  authController,
  signupSchema,
  loginSchema,
  googleAuthSchema,
  appleAuthSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from '../controllers/auth.controller.js';
import { optionalAuthenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { authLimiter } from '../middleware/rateLimit.middleware.js';

const router = Router();

// Registration (Supports both /signup and /register)
router.post('/signup', authLimiter, validate({ body: signupSchema }), authController.signup);
router.post('/register', authLimiter, validate({ body: signupSchema }), authController.signup);

// Email Verification & OTP Resend
router.post('/verify-email', optionalAuthenticate, authController.verifyEmail);
router.post('/resend-verification-otp', authLimiter, authController.resendVerificationOtp);

// Login & Social Logins
router.post('/login', authLimiter, validate({ body: loginSchema }), authController.login);
router.post('/google', authController.googleLogin);
router.post('/apple', authController.appleLogin);
router.post('/guest-login', authController.guestLogin);

// User Profile
router.get('/me', optionalAuthenticate, authController.getMe);
router.post('/logout', optionalAuthenticate, authController.logout);

// Password Recovery
router.post('/forgot-password', authLimiter, validate({ body: forgotPasswordSchema }), authController.forgotPassword);
router.post('/reset-password', optionalAuthenticate, validate({ body: resetPasswordSchema }), authController.resetPassword);

export default router;
