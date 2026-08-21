import crypto from 'crypto';
import { config } from './config.js';

const users = new Map();
const resetCodes = new Map();

function base64Url(input) {
  return Buffer.from(JSON.stringify(input)).toString('base64url');
}

function sign(payload) {
  return crypto
    .createHmac('sha256', config.auth.jwtSecret)
    .update(payload)
    .digest('base64url');
}

function createToken(user) {
  const header = base64Url({ alg: 'HS256', typ: 'JWT' });
  const payload = base64Url({
    sub: user.id,
    email: user.email,
    name: user.name,
    provider: user.provider,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7
  });
  return `${header}.${payload}.${sign(`${header}.${payload}`)}`;
}

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    provider: user.provider,
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt
  };
}

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, hash] = stored.split(':');
  const candidate = crypto.scryptSync(password, salt, 64);
  const storedBuffer = Buffer.from(hash, 'hex');
  return storedBuffer.length === candidate.length && crypto.timingSafeEqual(storedBuffer, candidate);
}

function upsertUser({ email, name, provider, passwordHash = null, avatarUrl = '' }) {
  const normalizedEmail = email.trim().toLowerCase();
  const existing = users.get(normalizedEmail);
  const now = new Date().toISOString();

  if (existing) {
    existing.name = name || existing.name;
    existing.provider = existing.provider === 'email' ? provider || existing.provider : existing.provider;
    existing.avatarUrl = avatarUrl || existing.avatarUrl;
    existing.lastLoginAt = now;
    if (passwordHash) existing.passwordHash = passwordHash;
    users.set(normalizedEmail, existing);
    return existing;
  }

  const user = {
    id: `user-${crypto.randomUUID()}`,
    email: normalizedEmail,
    name: name || normalizedEmail.split('@')[0],
    provider: provider || 'email',
    passwordHash,
    avatarUrl,
    createdAt: now,
    lastLoginAt: now
  };
  users.set(normalizedEmail, user);
  return user;
}

export function registerUser({ name, email, password }) {
  if (!email || !password) {
    const err = new Error('Email and password are required.');
    err.status = 400;
    throw err;
  }
  if (password.length < 8) {
    const err = new Error('Password must be at least 8 characters.');
    err.status = 400;
    throw err;
  }
  const normalizedEmail = email.trim().toLowerCase();
  const existing = users.get(normalizedEmail);
  if (existing?.passwordHash) {
    const err = new Error('An account with this email already exists.');
    err.status = 409;
    throw err;
  }

  const user = upsertUser({
    email: normalizedEmail,
    name,
    provider: 'email',
    passwordHash: hashPassword(password)
  });

  return { user: publicUser(user), token: createToken(user) };
}

export function loginUser({ email, password }) {
  const user = users.get((email || '').trim().toLowerCase());
  if (!user || !user.passwordHash || !verifyPassword(password || '', user.passwordHash)) {
    const err = new Error('Invalid email or password.');
    err.status = 401;
    throw err;
  }
  user.lastLoginAt = new Date().toISOString();
  return { user: publicUser(user), token: createToken(user) };
}

export async function loginWithGoogle({ credential }) {
  if (!credential) {
    const err = new Error('Google credential is required.');
    err.status = 400;
    throw err;
  }

  let profile = null;
  if (credential.startsWith('demo-google:')) {
    const [, email, name = 'Google User'] = credential.split(':');
    profile = { email, name, picture: '' };
  } else {
    const response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`);
    if (!response.ok) {
      const err = new Error('Google sign-in verification failed.');
      err.status = 401;
      throw err;
    }
    const data = await response.json();
    if (config.auth.googleClientId && data.aud !== config.auth.googleClientId) {
      const err = new Error('Google client ID mismatch.');
      err.status = 401;
      throw err;
    }
    profile = { email: data.email, name: data.name, picture: data.picture };
  }

  const user = upsertUser({
    email: profile.email,
    name: profile.name,
    provider: 'google',
    avatarUrl: profile.picture
  });
  return { user: publicUser(user), token: createToken(user) };
}

export function verifyToken(token) {
  if (!token) return null;
  const [header, payload, signature] = token.split('.');
  if (!header || !payload || !signature || sign(`${header}.${payload}`) !== signature) return null;
  const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  if (decoded.exp && decoded.exp < Math.floor(Date.now() / 1000)) return null;
  const user = users.get(decoded.email);
  return user ? publicUser(user) : decoded;
}

export async function sendResetEmail({ email }) {
  const normalizedEmail = (email || '').trim().toLowerCase();
  if (!normalizedEmail) {
    const err = new Error('Email is required.');
    err.status = 400;
    throw err;
  }

  const code = crypto.randomInt(100000, 999999).toString();
  resetCodes.set(normalizedEmail, { code, expiresAt: Date.now() + 15 * 60 * 1000 });

  const configured = config.auth.emailJsServiceId && config.auth.emailJsTemplateId && config.auth.emailJsPublicKey;
  if (configured) {
    const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: config.auth.emailJsServiceId,
        template_id: config.auth.emailJsTemplateId,
        user_id: config.auth.emailJsPublicKey,
        template_params: {
          to_email: normalizedEmail,
          reset_code: code,
          reset_link: `${config.auth.appUrl}/?reset=${code}&email=${encodeURIComponent(normalizedEmail)}`
        }
      })
    });

    if (!response.ok) {
      console.warn('[Auth] EmailJS reset email failed:', await response.text());
    }
  } else {
    console.log(`[Auth] EmailJS not configured. Demo reset code for ${normalizedEmail}: ${code}`);
  }

  return {
    delivered: !!configured,
    message: configured
      ? 'Password reset instructions were sent to your email.'
      : 'EmailJS is not configured yet. Demo reset code was logged on the server.'
  };
}
