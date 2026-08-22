import { authService } from '../services/auth.service.js';
import { z } from 'zod';

// Strong Password Regex Pattern:
// - At least 1 uppercase letter (?=.*[A-Z])
// - At least 1 lowercase letter (?=.*[a-z])
// - At least 1 number (?=.*\d)
// - At least 1 special character (?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`])
// - Minimum 8 characters
export const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]).{8,}$/;

export const validatePasswordComplexity = (password) => {
  if (!password || password.length < 8) {
    return 'Password must be at least 8 characters long.';
  }
  if (!/[a-z]/.test(password)) {
    return 'Password must contain at least one lowercase letter (a-z).';
  }
  if (!/[A-Z]/.test(password)) {
    return 'Password must contain at least one uppercase letter (A-Z).';
  }
  if (!/\d/.test(password)) {
    return 'Password must contain at least one number (0-9).';
  }
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(password)) {
    return 'Password must contain at least one special character (!@#$%^&*...).';
  }
  return null;
};

export const signupSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  fullName: z.string().optional(),
  name: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const googleAuthSchema = z.object({
  email: z.string().email('Valid Google email is required').optional(),
  name: z.string().optional(),
  avatar_url: z.string().optional(),
  google_id: z.string().optional(),
  credential: z.string().optional(),
});

export const appleAuthSchema = z.object({
  email: z.string().email().optional(),
  name: z.string().optional(),
  apple_id: z.string().optional(),
  credential: z.string().optional(),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export const resetPasswordSchema = z.object({
  newPassword: z.string().min(8, 'Password must be at least 8 characters'),
  token: z.string().min(1, 'Verification token or OTP code is required'),
});

export const verifyEmailSchema = z.object({
  code: z.string().optional(),
  email: z.string().optional(),
});

const formatUser = (user) => {
  if (!user) return null;
  return {
    id: user.id,
    email: user.email,
    name: user.name || user.full_name || user.email?.split('@')[0] || 'User',
    full_name: user.full_name || user.name || user.email?.split('@')[0] || 'User',
    avatar_url: user.avatar_url || null,
    provider: user.provider || 'local',
    is_verified: user.is_verified ?? true,
  };
};

export const authController = {
  signup: async (req, res, next) => {
    try {
      const { email, password, fullName, name } = req.body;

      // Validate Strong Password Policy
      const passwordError = validatePasswordComplexity(password);
      if (passwordError) {
        return res.status(400).json({
          success: false,
          error: passwordError,
          message: passwordError,
          code: 'WEAK_PASSWORD',
        });
      }

      const result = await authService.signup({
        email,
        password,
        fullName: fullName || name,
      });

      const user = formatUser(result.user);
      const token = result.token;

      return res.status(201).json({
        success: true,
        token,
        user,
        otpCode: result.otpCode,
        requiresVerification: true,
        data: { token, user, otpCode: result.otpCode, session: result.session },
      });
    } catch (err) {
      return res.status(err.statusCode || 400).json({
        success: false,
        error: err.message || 'Registration failed',
        message: err.message || 'Registration failed',
        code: err.code || 'SIGNUP_ERROR',
      });
    }
  },

  verifyEmail: async (req, res, next) => {
    try {
      const { code, email } = req.body;
      const userEmail = email || req.user?.email;

      const result = await authService.verifyRegistrationEmail({
        email: userEmail,
        code,
      });

      const user = formatUser(result.user);

      return res.status(200).json({
        success: true,
        message: 'Email verified successfully',
        token: result.token,
        user,
        data: { user, token: result.token },
      });
    } catch (err) {
      return res.status(err.statusCode || 400).json({
        success: false,
        error: err.message || 'Invalid or expired verification code',
        message: err.message || 'Invalid or expired verification code',
      });
    }
  },

  resendVerificationOtp: async (req, res, next) => {
    try {
      const { email } = req.body;
      const userEmail = email || req.user?.email;

      if (!userEmail) {
        return res.status(400).json({
          success: false,
          error: 'Email is required to resend verification OTP.',
        });
      }

      const result = await authService.resendRegistrationOtp({ email: userEmail });
      return res.status(200).json({
        success: true,
        otpCode: result.otpCode,
        email: result.email,
        name: result.name,
        message: 'Verification OTP has been resent to your email.',
      });
    } catch (err) {
      return res.status(400).json({
        success: false,
        error: err.message || 'Failed to resend verification OTP.',
      });
    }
  },

  login: async (req, res, next) => {
    try {
      const { email, password } = req.body;
      const result = await authService.login({ email, password });

      const user = formatUser(result.user);
      const token = result.token;

      return res.status(200).json({
        success: true,
        token,
        user,
        data: { token, user, session: result.session },
      });
    } catch (err) {
      return res.status(err.statusCode || 401).json({
        success: false,
        error: err.message || 'Invalid email or password',
        message: err.message || 'Invalid email or password',
        code: err.code || 'LOGIN_ERROR',
      });
    }
  },

  googleLogin: async (req, res, next) => {
    try {
      const { email, name, avatar_url, google_id } = req.body;

      if (!email || !email.includes('@')) {
        return res.status(400).json({
          success: false,
          error: 'Valid Google email is required for authentication.',
          message: 'Valid Google email is required for authentication.',
        });
      }

      const result = await authService.googleLogin({
        email: email.trim().toLowerCase(),
        name: name || email.split('@')[0] || 'Google User',
        avatar_url,
        google_id,
      });

      const user = formatUser(result.user);
      const token = result.token;

      return res.status(200).json({
        success: true,
        token,
        user,
        data: { token, user, session: result.session },
      });
    } catch (err) {
      return res.status(err.statusCode || 400).json({
        success: false,
        error: err.message || 'Google sign-in failed',
        message: err.message || 'Google sign-in failed',
      });
    }
  },

  appleLogin: async (req, res, next) => {
    try {
      const { email, name, apple_id } = req.body;
      const result = await authService.appleLogin({
        email,
        name: name || 'Apple User',
        apple_id,
      });

      const user = formatUser(result.user);
      const token = result.token;

      return res.status(200).json({
        success: true,
        token,
        user,
        data: { token, user, session: result.session },
      });
    } catch (err) {
      return res.status(err.statusCode || 400).json({
        success: false,
        error: err.message || 'Apple sign-in failed',
        message: err.message || 'Apple sign-in failed',
      });
    }
  },

  guestLogin: async (req, res, next) => {
    try {
      const result = await authService.guestLogin();
      const user = formatUser(result.user);

      return res.status(200).json({
        success: true,
        token: result.token,
        user,
        data: { token, result_user: user, user },
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        error: 'Guest login failed',
        message: 'Guest login failed',
      });
    }
  },

  logout: async (req, res, next) => {
    return res.status(200).json({
      success: true,
      message: 'Logged out successfully',
      data: { message: 'Logged out successfully' },
    });
  },

  getMe: async (req, res, next) => {
    try {
      const userId = req.user?.id;
      const user = formatUser(await authService.getMe(userId));

      return res.status(200).json({
        success: true,
        user,
        data: user,
      });
    } catch (err) {
      const fallback = {
        id: 'guest-persona-001',
        email: 'guest@vocalpersona.ai',
        name: 'Guest User',
        is_verified: true,
      };
      return res.status(200).json({
        success: true,
        user: fallback,
        data: fallback,
      });
    }
  },

  forgotPassword: async (req, res, next) => {
    try {
      const { email } = req.body;
      if (!email || !email.includes('@')) {
        return res.status(400).json({
          success: false,
          error: 'Please enter a valid email address.',
        });
      }

      const result = await authService.forgotPassword({ email });
      return res.status(200).json({
        success: true,
        message: result.message || 'Password reset code has been dispatched to your email.',
        resetToken: result.resetToken,
        resetCode: result.resetCode,
        name: result.name,
        email: result.email,
        expiresAt: result.expiresAt,
        data: result,
      });
    } catch (err) {
      return res.status(400).json({
        success: false,
        error: err.message || 'Failed to process forgot password request',
      });
    }
  },

  resetPassword: async (req, res, next) => {
    try {
      const { newPassword, token } = req.body;

      // Validate Strong Password Policy on Reset
      const passwordError = validatePasswordComplexity(newPassword);
      if (passwordError) {
        return res.status(400).json({
          success: false,
          error: passwordError,
          message: passwordError,
          code: 'WEAK_PASSWORD',
        });
      }

      const result = await authService.resetPassword({
        newPassword,
        token,
      });

      return res.status(200).json({
        success: true,
        message: 'Password has been updated successfully.',
        data: result,
      });
    } catch (err) {
      return res.status(err.statusCode || 400).json({
        success: false,
        error: err.message || 'Failed to reset password.',
      });
    }
  },
};
