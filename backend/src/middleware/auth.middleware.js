import { supabaseAdmin } from '../config/supabase.js';
import { errorResponse, AppError } from '../utils/response.js';
import { logger } from '../utils/logger.js';
import { localUsers, tokenStore, authService } from '../services/auth.service.js';

export const GUEST_USER = {
  id: 'guest-persona-001',
  auth_user_id: 'guest-persona-001',
  email: 'guest@vocalpersona.ai',
  full_name: 'Arjun Sharma',
  name: 'Arjun Sharma',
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

    // 1. Guest tokens
    if (token.startsWith('guest_') || token === 'guest-token') {
      req.user = { ...GUEST_USER, token };
      return next();
    }

    // 2. Resolve token from in-memory tokenStore or localUsers
    if (tokenStore.has(token)) {
      const userId = tokenStore.get(token);
      const user = await authService.getMe(userId);
      if (user) {
        req.user = {
          id: user.id,
          auth_user_id: user.auth_user_id || user.id,
          email: user.email,
          full_name: user.full_name || user.name || 'User',
          name: user.name || user.full_name || 'User',
          avatar_url: user.avatar_url || null,
          token,
        };
        return next();
      }
    }

    // 3. Check if token contains user id in format jwt_{userId}_{timestamp}
    if (token.startsWith('jwt_')) {
      const parts = token.split('_');
      const possibleUserId = parts[1];
      if (possibleUserId) {
        const user = await authService.getMe(possibleUserId);
        if (user && user.id !== 'guest-persona-001') {
          req.user = {
            id: user.id,
            auth_user_id: user.auth_user_id || user.id,
            email: user.email,
            full_name: user.full_name || user.name || 'User',
            name: user.name || user.full_name || 'User',
            avatar_url: user.avatar_url || null,
            token,
          };
          return next();
        }
      }
    }

    // 4. Verify token with Supabase Auth
    try {
      const { data: authData, error: authError } = await supabaseAdmin.auth.getUser(token);

      if (authError || !authData?.user) {
        // Fallback for demo if Supabase offline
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
 */
export const optionalAuthenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    req.user = GUEST_USER;
    return next();
  }
  return authenticate(req, res, next);
};
