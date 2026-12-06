import { Router } from 'express';
import { db, DEFAULT_MODEL_CONFIG, getModelConfig, saveModelConfig } from '../db.js';
import { hashPassword, requireAuth, requireRole } from '../services/auth.js';

const router = Router();

// Public/auth-accessible custom languages endpoint
router.get('/languages', (_req, res) => {
  const rows = db.prepare('SELECT code, name, translations_json FROM custom_languages ORDER BY created_at ASC').all();
  const languages = {};
  for (const row of rows) {
    try {
      languages[row.code] = { name: row.name, t: JSON.parse(row.translations_json) };
    } catch {
      // skip invalid
    }
  }
  res.json({ languages });
});

router.post('/languages', requireAuth, requireRole('admin'), (req, res) => {
  const { code, name, t } = req.body || {};
  if (!code || !name || !t || typeof t !== 'object') {
    return res.status(400).json({ error: 'Invalid language payload. Expect { code, name, t }.' });
  }
  db.prepare(
    'INSERT OR REPLACE INTO custom_languages (code, name, translations_json, created_at) VALUES (?, ?, ?, ?)'
  ).run(String(code).trim(), String(name).trim(), JSON.stringify(t), Date.now());
  res.status(201).json({ ok: true });
});

router.delete('/languages/:code', requireAuth, requireRole('admin'), (req, res) => {
  db.prepare('DELETE FROM custom_languages WHERE code = ?').run(req.params.code);
  res.json({ ok: true });
});

// Model config
router.get('/config', requireAuth, (_req, res) => {
  res.json({ config: getModelConfig() });
});

router.put('/config', requireAuth, requireRole('admin'), (req, res) => {
  const keys = ['b', 'r', 'f', 'd', 'h', 'th', 'min'];
  const next = {};
  for (const k of keys) {
    if (req.body[k] !== undefined && Number.isFinite(Number(req.body[k]))) {
      next[k] = Number(req.body[k]);
    }
  }
  const saved = saveModelConfig(next);
  res.json({ config: saved });
});

router.post('/config/reset', requireAuth, requireRole('admin'), (_req, res) => {
  const saved = saveModelConfig(DEFAULT_MODEL_CONFIG);
  res.json({ config: saved });
});

// Users management
router.get('/users', requireAuth, requireRole('admin'), (_req, res) => {
  const users = db.prepare('SELECT id, name, email, role, created_at FROM users ORDER BY created_at ASC').all();
  res.json({ users });
});

router.post('/users', requireAuth, requireRole('admin'), (req, res) => {
  const name = String(req.body?.name || '').trim();
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  const role = ['user', 'authority', 'admin'].includes(req.body?.role) ? req.body.role : 'user';

  if (!name || !email || password.length < 6) {
    return res.status(400).json({ error: 'Name, email, and 6+ character password are required.' });
  }

  const exists = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (exists) return res.status(409).json({ error: 'Email already exists.' });

  const result = db
    .prepare('INSERT INTO users (name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)')
    .run(name, email, hashPassword(password), role, Date.now());

  const user = db.prepare('SELECT id, name, email, role, created_at FROM users WHERE id = ?').get(Number(result.lastInsertRowid));
  res.status(201).json({ user });
});

router.delete('/users/:id', requireAuth, requireRole('admin'), (req, res) => {
  const targetId = Number(req.params.id);
  if (targetId === req.user.id) {
    return res.status(400).json({ error: 'Cannot delete your own active account.' });
  }
  db.prepare('DELETE FROM users WHERE id = ?').run(targetId);
  res.json({ ok: true });
});

export default router;
