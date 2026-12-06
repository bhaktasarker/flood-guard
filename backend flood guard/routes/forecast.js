import { Router } from 'express';
import { db, getMonthlyRuns, incrementMonthlyRuns } from '../db.js';
import { requireAuth, requireRole } from '../services/auth.js';
import { fetchAllDistrictsLive, fetchDistrictTrend } from '../services/weather.js';

const router = Router();

router.get('/live', requireAuth, async (req, res) => {
  try {
    const force = req.query.force === '1' || req.query.force === 'true';
    const result = await fetchAllDistrictsLive({ force });
    res.json({
      districts: result.data,
      updatedAt: result.updatedAt,
      fromCache: Boolean(result.fromCache),
      stale: Boolean(result.stale),
      monthlyRuns: getMonthlyRuns()
    });
  } catch (err) {
    res.status(502).json({ error: 'Could not load live data from Open-Meteo/GloFAS.', detail: err.message });
  }
});

router.get('/analytics', requireAuth, async (_req, res) => {
  try {
    const { data, updatedAt } = await fetchAllDistrictsLive({ force: false });
    const divisionMap = new Map();

    let totalRain = 0;
    let totalTemp = 0;
    let peakFlow = 0;
    let peakFlowDistrict = '';

    for (const d of data) {
      totalRain += Number(d.rain || 0);
      totalTemp += Number(d.temp || 0);
      const flow = Number(d.ra?.[7] ?? 1);
      if (flow > peakFlow) {
        peakFlow = flow;
        peakFlowDistrict = d.n;
      }

      const div = divisionMap.get(d.division) || {
        division: d.division,
        total: 0,
        high: 0,
        medium: 0,
        low: 0,
        sumProb: 0
      };
      div.total += 1;
      div[d.lvl] += 1;
      div.sumProb += d.p;
      divisionMap.set(d.division, div);
    }

    const divisions = Array.from(divisionMap.values())
      .map((item) => ({
        division: item.division,
        total: item.total,
        high: item.high,
        medium: item.medium,
        low: item.low,
        avgProbability: Math.round(item.sumProb / Math.max(1, item.total))
      }))
      .sort((a, b) => b.avgProbability - a.avgProbability);

    const topRisk = [...data]
      .sort((a, b) => b.p - a.p)
      .slice(0, 5)
      .map((d) => ({ district: d.n, division: d.division, probability: d.p, level: d.lvl }));

    res.json({
      updatedAt,
      avgTemp: Number((totalTemp / Math.max(1, data.length)).toFixed(1)),
      avgRain: Number((totalRain / Math.max(1, data.length)).toFixed(2)),
      peakFlowRatio: Number(peakFlow.toFixed(2)),
      peakFlowDistrict,
      divisions,
      topRisk
    });
  } catch (err) {
    res.status(502).json({ error: 'Failed to compute analytics', detail: err.message });
  }
});

router.get('/trend', requireAuth, async (req, res) => {
  const district = String(req.query.district || '');
  const days = Number(req.query.days || 7);
  if (!district) return res.status(400).json({ error: 'district query param is required' });
  try {
    const points = await fetchDistrictTrend(district, days);
    res.json({ district, days, points });
  } catch (err) {
    res.status(502).json({ error: err.message || 'Failed to load trend data' });
  }
});

router.post('/predict', requireAuth, (req, res) => {
  const { district, probability, riskLevel, temp, humidity, rainToday, rain3d, flowRatio } = req.body || {};
  if (!district || probability == null || !riskLevel) {
    return res.status(400).json({ error: 'district, probability, and riskLevel are required' });
  }
  const now = Date.now();
  const result = db
    .prepare(
      `INSERT INTO predictions (district, probability, risk_level, temp, humidity, rain_today, rain_3d, flow_ratio, created_by, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      String(district),
      Number(probability),
      String(riskLevel),
      temp ?? null,
      humidity ?? null,
      rainToday ?? null,
      rain3d ?? null,
      flowRatio ?? null,
      req.user.email,
      now
    );

  const monthlyRuns = incrementMonthlyRuns(1);
  const record = db.prepare('SELECT * FROM predictions WHERE id = ?').get(Number(result.lastInsertRowid));
  res.status(201).json({ prediction: record, monthlyRuns });
});

router.get('/history', requireAuth, (req, res) => {
  const limit = Math.min(500, Math.max(1, Number(req.query.limit || 200)));
  const rows =
    req.user.role === 'admin'
      ? db.prepare('SELECT * FROM predictions ORDER BY created_at DESC LIMIT ?').all(limit)
      : db
          .prepare('SELECT * FROM predictions WHERE created_by = ? ORDER BY created_at DESC LIMIT ?')
          .all(req.user.email, limit);
  res.json({ history: rows });
});

router.delete('/history', requireAuth, requireRole('admin'), (_req, res) => {
  db.prepare('DELETE FROM predictions').run();
  res.json({ ok: true });
});

// ---- District Watchlist ----
router.get('/watchlist', requireAuth, (req, res) => {
  const rows = db
    .prepare('SELECT district, created_at FROM watchlist WHERE user_id = ? ORDER BY created_at DESC')
    .all(req.user.id);
  res.json({ watchlist: rows.map((r) => r.district) });
});

router.post('/watchlist', requireAuth, (req, res) => {
  const district = String(req.body?.district || '').trim();
  if (!district) return res.status(400).json({ error: 'district is required' });
  db.prepare('INSERT OR IGNORE INTO watchlist (user_id, district, created_at) VALUES (?, ?, ?)').run(
    req.user.id,
    district,
    Date.now()
  );
  const rows = db
    .prepare('SELECT district FROM watchlist WHERE user_id = ? ORDER BY created_at DESC')
    .all(req.user.id);
  res.status(201).json({ watchlist: rows.map((r) => r.district) });
});

router.delete('/watchlist/:district', requireAuth, (req, res) => {
  db.prepare('DELETE FROM watchlist WHERE user_id = ? AND district = ?').run(
    req.user.id,
    req.params.district
  );
  const rows = db
    .prepare('SELECT district FROM watchlist WHERE user_id = ? ORDER BY created_at DESC')
    .all(req.user.id);
  res.json({ watchlist: rows.map((r) => r.district) });
});

// ---- Official Flood Advisories ----
router.get('/advisories', requireAuth, (_req, res) => {
  const advisories = db.prepare('SELECT * FROM advisories ORDER BY created_at DESC LIMIT 30').all();
  res.json({ advisories });
});

router.post('/advisories', requireAuth, requireRole('authority', 'admin'), (req, res) => {
  const district = String(req.body?.district || '').trim();
  const severity = ['low', 'medium', 'high'].includes(req.body?.severity) ? req.body.severity : 'medium';
  const title = String(req.body?.title || '').trim();
  const message = String(req.body?.message || '').trim();

  if (!district || !title || !message) {
    return res.status(400).json({ error: 'district, title, and message are required.' });
  }

  const now = Date.now();
  const result = db
    .prepare(
      'INSERT INTO advisories (district, severity, title, message, author_name, author_email, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
    )
    .run(district, severity, title, message, req.user.name, req.user.email, now);

  const advisory = db.prepare('SELECT * FROM advisories WHERE id = ?').get(Number(result.lastInsertRowid));
  res.status(201).json({ advisory });
});

router.delete('/advisories/:id', requireAuth, requireRole('authority', 'admin'), (req, res) => {
  db.prepare('DELETE FROM advisories WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// ---- Alert Read Tracking ----
router.get('/alerts/read', requireAuth, (req, res) => {
  const rows = db.prepare('SELECT district FROM alert_reads WHERE user_id = ?').all(req.user.id);
  res.json({ readDistricts: rows.map((r) => r.district) });
});

router.post('/alerts/read', requireAuth, (req, res) => {
  const list = Array.isArray(req.body?.districts)
    ? req.body.districts
    : req.body?.district
      ? [req.body.district]
      : [];
  const stmt = db.prepare(
    'INSERT OR IGNORE INTO alert_reads (user_id, district, read_at) VALUES (?, ?, ?)'
  );
  const now = Date.now();
  for (const d of list) {
    const name = String(d || '').trim();
    if (name) stmt.run(req.user.id, name, now);
  }
  const rows = db.prepare('SELECT district FROM alert_reads WHERE user_id = ?').all(req.user.id);
  res.json({ readDistricts: rows.map((r) => r.district) });
});

export default router;
