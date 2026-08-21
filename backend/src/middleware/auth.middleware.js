import { supabaseAdmin } from '../config/supabase.js';
import { errorResponse, AppError } from '../utils/response.js';
import { logger } from '../utils/logger.js';

export const GUEST_USER = {
  id: 'guest-persona-001',
  auth_user_id: 'guest-persona-001',
  email: 'guest@vocalpersona.ai',
  full_name: 'Guest User',
  name: 'Guest User',
  avatar_url: null,
  is_verified: true,
};

/**
 * Authentication Middleware
 */
export const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return errorResponse(
        res,
        'Authorization token is missing or malformed. Please log in.',
        'UNAUTHORIZED',
        401
      );
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return errorResponse(res, 'Bearer token is missing', 'UNAUTHORIZED', 401);
    }

    // Support Guest Tokens seamlessly
    if (token.startsWith('guest_') || token === 'guest-token') {
      req.user = { ...GUEST_USER, token };
      return next();
    }

    // Support development tokens
    if (token.startsWith('jwt_')) {
      req.user = {
        id: '11111111-1111-1111-1111-111111111100',
        auth_user_id: '11111111-1111-1111-1111-111111111100',
        email: 'user@vocalpersona.ai',
        full_name: 'VocalPersona User',
        name: 'VocalPersona User',
        avatar_url: null,
        is_verified: true,
        token,
      };
      return next();
    }

    // Verify token with Supabase Auth
    try {
      const { data: authData, error: authError } = await supabaseAdmin.auth.getUser(token);

      if (authError || !authData?.user) {
        // Fallback gracefully for token decode if Supabase is offline
        req.user = { ...GUEST_USER, token };
        return next();
      }

      const authUser = authData.user;

      // Fetch user from internal `users` table
      let { data: dbUser } = await supabaseAdmin
        .from('users')
        .select('*')
        .eq('auth_user_id', authUser.id)
        .maybeSingle();

      if (!dbUser) {
        const { data: newUser } = await supabaseAdmin
          .from('users')
          .insert({
            auth_user_id: authUser.id,
            email: authUser.email || '',
            full_name: authUser.user_metadata?.full_name || authUser.email?.split('@')[0] || 'User',
            avatar_url: authUser.user_metadata?.avatar_url || null,
            last_login_at: new Date().toISOString(),
          })
          .select()
          .single();

        dbUser = newUser;
      }

      req.user = {
        id: dbUser?.id || authUser.id,
        auth_user_id: authUser.id,
        email: authUser.email,
        full_name: dbUser?.full_name || authUser.user_metadata?.full_name || 'User',
        name: dbUser?.full_name || authUser.user_metadata?.full_name || 'User',
        avatar_url: dbUser?.avatar_url || null,
        token,
      };

      return next();
    } catch (supaErr) {
      req.user = { ...GUEST_USER, token };
      return next();
    }
  } catch (error) {
    logger.error('Authentication middleware exception:', error);
    return errorResponse(
      res,
      'Authentication process encountered an unexpected error',
      'AUTH_ERROR',
      500
    );
  }
};

/**
 * Optional Authentication Middleware
 * Populates req.user if a token is present, else defaults to Guest User without rejecting the request.
 */
export const optionalAuthenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    req.user = GUEST_USER;
    return next();
  }
  return authenticate(req, res, next);
};
