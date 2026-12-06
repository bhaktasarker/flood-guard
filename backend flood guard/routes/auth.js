import { Router } from 'express';
import { db } from '../db.js';
import { hashPassword, verifyPassword, signToken, requireAuth } from '../services/auth.js';

const router = Router();

// Lightweight in-memory rate limiter for auth endpoints
const attempts = new Map();
function authRateLimit(req, res, next) {
  const key = req.ip || 'local';
  const now = Date.now();
  const windowMs = 60 * 1000;
  const maxAttempts = 30;
  const entry = attempts.get(key) || { count: 0, resetAt: now + windowMs };
  if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + windowMs;
  }
  entry.count += 1;
  attempts.set(key, entry);
  if (entry.count > maxAttempts) {
    return res.status(429).json({ error: 'Too many requests. Please try again in a minute.' });
  }
  next();
}

router.post('/login', authRateLimit, (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  const expectedRole = req.body?.role ? String(req.body.role) : null;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const user = db
    .prepare('SELECT id, name, email, password_hash, role, created_at FROM users WHERE email = ?')
    .get(email);

  if (!user || !verifyPassword(password, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  if (expectedRole && ['user', 'authority', 'admin'].includes(expectedRole) && user.role !== expectedRole) {
    return res.status(403).json({
      error: `This account has '${user.role}' role, not '${expectedRole}'. Please select '${user.role}' or sign in with a ${expectedRole} account.`
    });
  }

  const token = signToken({ id: user.id, email: user.email, name: user.name, role: user.role });
  res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role }
  });
});

router.post('/register', authRateLimit, (req, res) => {
  const name = String(req.body?.name || '').trim();
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  const role = ['user', 'authority', 'admin'].includes(req.body?.role) ? req.body.role : 'user';

  if (!name || !email || !email.includes('@') || password.length < 6) {
    return res.status(400).json({ error: 'Name, valid email, and a 6+ character password are required.' });
  }

  const exists = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (exists) {
    return res.status(409).json({ error: 'This email is already registered.' });
  }

  const now = Date.now();
  const result = db
    .prepare('INSERT INTO users (name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)')
    .run(name, email, hashPassword(password), role, now);

  const user = { id: Number(result.lastInsertRowid), name, email, role };
  // Do NOT issue a session token on signup — require explicit login
  res.status(201).json({
    ok: true,
    message: `Account created as ${role}! Please sign in with your credentials.`,
    user
  });
});

router.get('/me', requireAuth, (req, res) => {
  const user = db.prepare('SELECT id, name, email, role, created_at FROM users WHERE id = ?').get(req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ user });
});

export default router;
