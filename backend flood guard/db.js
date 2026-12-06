import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { hashPassword } from './services/auth.js';

export const DEFAULT_MODEL_CONFIG = {
  b: -2.2,
  r: 2.0,
  f: 1.5,
  d: 1.8,
  h: 0.4,
  th: 65,
  min: 15
};

const dbPath = process.env.DB_PATH || path.resolve(process.cwd(), 'data', 'flood-guard.db');
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

export const db = new DatabaseSync(dbPath);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user' CHECK(role IN ('user', 'authority', 'admin')),
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS predictions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    district TEXT NOT NULL,
    probability INTEGER NOT NULL,
    risk_level TEXT NOT NULL CHECK(risk_level IN ('low', 'medium', 'high')),
    temp REAL,
    humidity REAL,
    rain_today REAL,
    rain_3d REAL,
    flow_ratio REAL,
    created_by TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS config (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS custom_languages (
    code TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    translations_json TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS district_cache (
    id TEXT PRIMARY KEY,
    payload_json TEXT NOT NULL,
    updated_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS watchlist (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    district TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    UNIQUE(user_id, district),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS advisories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    district TEXT NOT NULL,
    severity TEXT NOT NULL DEFAULT 'medium' CHECK(severity IN ('low', 'medium', 'high')),
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    author_name TEXT NOT NULL,
    author_email TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS alert_reads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    district TEXT NOT NULL,
    read_at INTEGER NOT NULL,
    UNIQUE(user_id, district),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );
`);

export function seedDatabase() {
  const existingAdmin = db.prepare('SELECT id FROM users WHERE email = ?').get('admin@floodguard.bd');
  if (!existingAdmin) {
    const now = Date.now();
    const insertUser = db.prepare(
      'INSERT INTO users (name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)'
    );
    insertUser.run('Admin', 'admin@floodguard.bd', hashPassword('Admin@123'), 'admin', now);
    insertUser.run('Authority', 'authority@floodguard.bd', hashPassword('Auth@123'), 'authority', now);
    insertUser.run('Citizen User', 'user@floodguard.bd', hashPassword('User@123'), 'user', now);
  } else {
    const existingDemoUser = db.prepare('SELECT id FROM users WHERE email = ?').get('user@floodguard.bd');
    if (!existingDemoUser) {
      db.prepare(
        'INSERT INTO users (name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)'
      ).run('Citizen User', 'user@floodguard.bd', hashPassword('User@123'), 'user', Date.now());
    }
  }

  const advisoryCount = db.prepare('SELECT COUNT(*) as cnt FROM advisories').get();
  if (advisoryCount && advisoryCount.cnt === 0) {
    const now = Date.now();
    const insertAdv = db.prepare(
      'INSERT INTO advisories (district, severity, title, message, author_name, author_email, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
    );
    insertAdv.run(
      'Sylhet',
      'high',
      'Surma-Kushiyara Basin Watch',
      'Continuous upstream rainfall monitored. Local disaster response teams on standby for low-lying haor areas.',
      'Authority',
      'authority@floodguard.bd',
      now - 3600 * 1000 * 3
    );
    insertAdv.run(
      'Kurigram',
      'medium',
      'Brahmaputra Discharge Advisory',
      'Moderate rise in river discharge ratio detected. Riverbank communities advised to monitor daily bulletins.',
      'Admin',
      'admin@floodguard.bd',
      now - 3600 * 1000 * 8
    );
  }

  const existingCfg = db.prepare('SELECT value FROM config WHERE key = ?').get('model_weights');
  if (!existingCfg) {
    db.prepare('INSERT INTO config (key, value) VALUES (?, ?)').run(
      'model_weights',
      JSON.stringify(DEFAULT_MODEL_CONFIG)
    );
  }

  const existingRuns = db.prepare('SELECT value FROM config WHERE key = ?').get('monthly_runs');
  if (!existingRuns) {
    db.prepare('INSERT INTO config (key, value) VALUES (?, ?)').run(
      'monthly_runs',
      JSON.stringify({ month: new Date().toISOString().slice(0, 7), count: 0 })
    );
  }
}

export function getModelConfig() {
  const row = db.prepare('SELECT value FROM config WHERE key = ?').get('model_weights');
  if (!row) return { ...DEFAULT_MODEL_CONFIG };
  try {
    return { ...DEFAULT_MODEL_CONFIG, ...JSON.parse(row.value) };
  } catch {
    return { ...DEFAULT_MODEL_CONFIG };
  }
}

export function saveModelConfig(nextCfg) {
  const merged = { ...DEFAULT_MODEL_CONFIG, ...nextCfg };
  db.prepare('INSERT OR REPLACE INTO config (key, value) VALUES (?, ?)').run(
    'model_weights',
    JSON.stringify(merged)
  );
  return merged;
}

export function incrementMonthlyRuns(delta = 1) {
  const currentMonth = new Date().toISOString().slice(0, 7);
  const row = db.prepare('SELECT value FROM config WHERE key = ?').get('monthly_runs');
  let state = { month: currentMonth, count: 0 };
  if (row) {
    try {
      const parsed = JSON.parse(row.value);
      if (parsed.month === currentMonth) state = parsed;
    } catch {
      // reset
    }
  }
  state.count += delta;
  db.prepare('INSERT OR REPLACE INTO config (key, value) VALUES (?, ?)').run(
    'monthly_runs',
    JSON.stringify(state)
  );
  return state.count;
}

export function getMonthlyRuns() {
  const currentMonth = new Date().toISOString().slice(0, 7);
  const row = db.prepare('SELECT value FROM config WHERE key = ?').get('monthly_runs');
  if (!row) return 0;
  try {
    const parsed = JSON.parse(row.value);
    return parsed.month === currentMonth ? parsed.count : 0;
  } catch {
    return 0;
  }
}
