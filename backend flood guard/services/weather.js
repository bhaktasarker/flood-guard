import { DISTRICTS } from '../districts.js';
import { db, getModelConfig, incrementMonthlyRuns } from '../db.js';

const R = (arr, idx) => (arr && arr[idx] != null ? arr[idx] : 0);

export function computeProbability(record, dayIndex, cfg = getModelConfig()) {
  const p3 = R(record.rd, dayIndex) + R(record.rd, dayIndex - 1) + R(record.rd, dayIndex - 2);
  const f2 = R(record.rd, dayIndex + 1) + R(record.rd, dayIndex + 2);
  const q = Math.max(-1, Math.min(3, (record.ra[dayIndex] ?? 1) - 1));
  const x =
    cfg.b +
    (cfg.r * p3) / 50 +
    (cfg.f * f2) / 40 +
    cfg.d * q +
    (cfg.h * ((record.hum || 70) - 70)) / 30;
  return Math.round(100 / (1 + Math.exp(-x)));
}

export function computeRiskLevel(probability, cfg = getModelConfig()) {
  if (probability >= cfg.th) return 'high';
  if (probability >= cfg.th / 2 + 2) return 'medium';
  return 'low';
}

export async function fetchAllDistrictsLive({ force = false } = {}) {
  const cfg = getModelConfig();
  const cacheTtlMs = Math.max(1, cfg.min || 15) * 60 * 1000;

  if (!force) {
    const cached = db.prepare('SELECT payload_json, updated_at FROM district_cache WHERE id = ?').get('live_64');
    if (cached && Date.now() - cached.updated_at < cacheTtlMs) {
      const data = JSON.parse(cached.payload_json).map((item) => {
        const p = computeProbability(item, 7, cfg);
        return { ...item, p, lvl: computeRiskLevel(p, cfg) };
      });
      return { data, updatedAt: cached.updated_at, fromCache: true };
    }
  }

  const lats = DISTRICTS.map((d) => d.lat).join(',');
  const lngs = DISTRICTS.map((d) => d.lng).join(',');

  const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lngs}&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m&daily=precipitation_sum&past_days=7&forecast_days=3&timezone=Asia%2FDhaka`;
  const floodUrl = `https://flood-api.open-meteo.com/v1/flood?latitude=${lats}&longitude=${lngs}&daily=river_discharge,river_discharge_mean&past_days=7&forecast_days=3`;

  try {
    const [wRes, fRes] = await Promise.all([
      fetch(weatherUrl, { signal: AbortSignal.timeout(15000) }),
      fetch(floodUrl, { signal: AbortSignal.timeout(15000) }).catch(() => null)
    ]);

    if (!wRes.ok) throw new Error(`Open-Meteo HTTP ${wRes.status}`);
    const wJson = await wRes.json();
    const fJson = fRes && fRes.ok ? await fRes.json().catch(() => null) : null;

    const W = Array.isArray(wJson) ? wJson : [wJson];
    const F = fJson ? (Array.isArray(fJson) ? fJson : [fJson]) : [];

    const data = DISTRICTS.map((d, i) => {
      const cur = W[i]?.current || {};
      const daily = W[i]?.daily || {};
      const fd = F[i]?.daily || {};
      const dis = fd.river_discharge || [];
      const mn = fd.river_discharge_mean || [];
      const dates = daily.time || [];
      const ra = dates.map((_, k) => (dis[k] != null && mn[k] > 0 ? dis[k] / mn[k] : 1));

      const rec = {
        n: d.name,
        division: d.division,
        la: d.lat,
        lo: d.lng,
        temp: cur.temperature_2m ?? 28,
        hum: cur.relative_humidity_2m ?? 75,
        rain: cur.precipitation ?? 0,
        wind: cur.wind_speed_10m ?? 0,
        code: cur.weather_code ?? 0,
        rd: daily.precipitation_sum || [],
        dates,
        ra,
        discharge: dis[7] ?? null,
        dischargeMean: mn[7] ?? null
      };
      rec.p = computeProbability(rec, 7, cfg);
      rec.lvl = computeRiskLevel(rec.p, cfg);
      return rec;
    });

    const now = Date.now();
    db.prepare('INSERT OR REPLACE INTO district_cache (id, payload_json, updated_at) VALUES (?, ?, ?)').run(
      'live_64',
      JSON.stringify(data),
      now
    );
    incrementMonthlyRuns(64);
    return { data, updatedAt: now, fromCache: false };
  } catch (err) {
    // Fallback to last cached snapshot if available
    const cached = db.prepare('SELECT payload_json, updated_at FROM district_cache WHERE id = ?').get('live_64');
    if (cached) {
      const data = JSON.parse(cached.payload_json).map((item) => {
        const p = computeProbability(item, 7, cfg);
        return { ...item, p, lvl: computeRiskLevel(p, cfg) };
      });
      return { data, updatedAt: cached.updated_at, fromCache: true, stale: true, error: err.message };
    }
    throw err;
  }
}

export async function fetchDistrictTrend(districtName, days = 7) {
  const district = DISTRICTS.find((d) => d.name.toLowerCase() === districtName.toLowerCase());
  if (!district) throw new Error('District not found');

  const pd = days === 90 ? 92 : days === 30 ? 30 : 7;
  const cacheKey = `trend_${district.name}_${pd}`;
  const cached = db.prepare('SELECT payload_json, updated_at FROM district_cache WHERE id = ?').get(cacheKey);
  if (cached && Date.now() - cached.updated_at < 30 * 60 * 1000) {
    const parsed = JSON.parse(cached.payload_json);
    const cfg = getModelConfig();
    return parsed.points.map((pt, idx) => ({
      ...pt,
      probability: computeProbability(parsed.raw, idx + 1, cfg)
    }));
  }

  const q = `latitude=${district.lat}&longitude=${district.lng}`;
  const [wRes, fRes] = await Promise.all([
    fetch(`https://api.open-meteo.com/v1/forecast?${q}&daily=precipitation_sum&past_days=${pd}&forecast_days=3&timezone=Asia%2FDhaka`, {
      signal: AbortSignal.timeout(12000)
    }),
    fetch(`https://flood-api.open-meteo.com/v1/flood?${q}&daily=river_discharge,river_discharge_mean&past_days=${pd}&forecast_days=3`, {
      signal: AbortSignal.timeout(12000)
    }).catch(() => null)
  ]);

  if (!wRes.ok) throw new Error('Failed to fetch trend data');
  const w = await wRes.json();
  const f = fRes && fRes.ok ? await fRes.json().catch(() => null) : null;

  const dis = f?.daily?.river_discharge || [];
  const mn = f?.daily?.river_discharge_mean || [];
  const rd = w.daily?.precipitation_sum || [];
  const dates = w.daily?.time || [];
  const ra = dates.map((_, i) => (dis[i] != null && mn[i] > 0 ? dis[i] / mn[i] : 1));
  const raw = { rd, ra, hum: 75 };
  const cfg = getModelConfig();

  const points = Array.from({ length: pd }, (_, i) => {
    const idx = i + 1;
    return {
      date: dates[idx] || '',
      rainMm: rd[idx] ?? 0,
      flowRatio: Number((ra[idx] ?? 1).toFixed(2)),
      probability: computeProbability(raw, idx, cfg)
    };
  });

  db.prepare('INSERT OR REPLACE INTO district_cache (id, payload_json, updated_at) VALUES (?, ?, ?)').run(
    cacheKey,
    JSON.stringify({ raw, points }),
    Date.now()
  );

  return points;
}
