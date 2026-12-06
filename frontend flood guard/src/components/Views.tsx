import { useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Download,
  History,
  Info,
  Play,
  Radio,
  Search,
  Settings as SettingsIcon,
  ShieldCheck,
  Trash2
} from 'lucide-react';
import type { DistrictForecast, PredictionHistoryItem, RiskLevel, User } from '../types';
import { PredictionCard } from './PredictionCard';

export function RiskBadge({ level, probability, label }: { level: RiskLevel; probability?: number; label: string }) {
  const cls =
    level === 'high'
      ? 'bg-red-500 text-white'
      : level === 'medium'
        ? 'bg-amber-500 text-slate-950'
        : 'bg-blue-600 text-white';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold whitespace-nowrap ${cls}`}>
      {label}
      {probability !== undefined ? ` ${probability}%` : ''}
    </span>
  );
}

export function SummaryCards({ districts, t }: { districts: DistrictForecast[]; t: (k: string) => string }) {
  const high = districts.filter((d) => d.lvl === 'high').length;
  const med = districts.filter((d) => d.lvl === 'medium').length;
  const low = districts.filter((d) => d.lvl === 'low').length;

  const items = [
    { label: t('high'), val: high, sub: t('attention'), color: '#ff3b3b', icon: <AlertTriangle className="w-5 h-5" /> },
    { label: t('medium'), val: med, sub: '', color: '#ff9a1f', icon: <Bell className="w-5 h-5" /> },
    { label: t('low'), val: low, sub: '', color: '#2f8bff', icon: <ShieldCheck className="w-5 h-5" /> },
    { label: t('districts'), val: districts.length, sub: t('live'), color: '#12c27a', icon: <Radio className="w-5 h-5" /> }
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
      {items.map((item, idx) => (
        <div
          key={idx}
          className="fg-card p-4 flex items-center gap-3.5"
          style={{ borderColor: `${item.color}66`, boxShadow: `0 0 22px -10px ${item.color}` }}
        >
          <div
            className="w-11 h-11 rounded-full flex items-center justify-center text-white shrink-0"
            style={{ background: item.color, boxShadow: `0 0 14px ${item.color}88` }}
          >
            {item.icon}
          </div>
          <div>
            <div className="text-xs text-fg-muted">{item.label}</div>
            <div className="text-2xl font-extrabold">{item.val}</div>
            {item.sub && (
              <div className="text-[11px]" style={{ color: item.color }}>
                {item.sub}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export function MonitorView({
  districts,
  updatedAt,
  locale,
  t,
  onPickDistrict
}: {
  districts: DistrictForecast[];
  updatedAt: number | null;
  locale: string;
  t: (k: string) => string;
  onPickDistrict: (index: number) => void;
}) {
  const [query, setQuery] = useState('');
  const [division, setDivision] = useState('ALL');

  const divisions = ['ALL', ...Array.from(new Set(districts.map((d) => d.division)))];
  const filtered = [...districts]
    .sort((a, b) => b.p - a.p)
    .filter((d) => (division === 'ALL' || d.division === division) && d.n.toLowerCase().includes(query.toLowerCase()));

  return (
    <div>
      <SummaryCards districts={districts} t={t} />
      <div className="fg-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-bold text-base">
            <Radio className="w-5 h-5 text-fg-accent" />
            <span>{t('monitor')}</span>
          </div>
          <span className="text-xs text-fg-muted">
            {t('updated')}: {updatedAt ? new Date(updatedAt).toLocaleTimeString(locale) : '—'}
          </span>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-fg-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('search')}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950/30 border border-fg-border text-sm outline-none focus:ring-2 focus:ring-fg-accent"
            />
          </div>
          <select
            value={division}
            onChange={(e) => setDivision(e.target.value)}
            className="rounded-xl bg-slate-950/30 border border-fg-border px-3 py-2 text-sm outline-none"
          >
            {divisions.map((div) => (
              <option key={div} value={div} className="bg-slate-900">
                {div === 'ALL' ? 'All Divisions' : `${div} Division`}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-fg-border text-fg-muted text-left">
                <th className="py-2.5 px-3">{t('district')}</th>
                <th className="py-2.5 px-3">{t('temp')}</th>
                <th className="py-2.5 px-3">{t('hum')}</th>
                <th className="py-2.5 px-3">{t('rain')}</th>
                <th className="py-2.5 px-3">{t('rain3')}</th>
                <th className="py-2.5 px-3">{t('flow')}</th>
                <th className="py-2.5 px-3">{t('risk')}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((d) => {
                const rain3 = ((d.rd[7] || 0) + (d.rd[6] || 0) + (d.rd[5] || 0)).toFixed(1);
                const idx = districts.findIndex((x) => x.n === d.n);
                return (
                  <tr
                    key={d.n}
                    onClick={() => onPickDistrict(idx)}
                    className="border-b border-fg-border/50 hover:bg-sky-500/10 cursor-pointer transition"
                  >
                    <td className="py-2.5 px-3 font-semibold">{d.n}</td>
                    <td className="py-2.5 px-3">{d.temp}°C</td>
                    <td className="py-2.5 px-3">{d.hum}%</td>
                    <td className="py-2.5 px-3">{d.rain} mm</td>
                    <td className="py-2.5 px-3">{rain3} mm</td>
                    <td className="py-2.5 px-3">{(d.ra[7] ?? 1).toFixed(2)}×</td>
                    <td className="py-2.5 px-3">
                      <RiskBadge level={d.lvl} probability={d.p} label={t(d.lvl)} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function PredictView({
  districts,
  selectedIndex,
  onSelectIndex,
  onRunPrediction,
  t
}: {
  districts: DistrictForecast[];
  selectedIndex: number;
  onSelectIndex: (idx: number) => void;
  onRunPrediction: (d: DistrictForecast) => Promise<void>;
  t: (k: string) => string;
}) {
  const [running, setRunning] = useState(false);
  const current = districts[selectedIndex];
  if (!current) return null;

  const handleRun = async () => {
    setRunning(true);
    try {
      await onRunPrediction(current);
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="fg-card p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-bold text-base flex items-center gap-2">
          <Play className="w-5 h-5 text-fg-accent" />
          {t('predict')}
        </h3>
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedIndex}
            onChange={(e) => onSelectIndex(Number(e.target.value))}
            className="rounded-xl bg-slate-950/30 border border-fg-border px-3.5 py-2 text-sm outline-none"
          >
            {districts.map((d, idx) => (
              <option key={d.n} value={idx} className="bg-slate-900">
                {d.n} ({d.p}%)
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={running}
            onClick={handleRun}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 text-white text-sm font-semibold shadow-lg shadow-sky-500/25 disabled:opacity-60"
          >
            <Play className="w-4 h-4" />
            {running ? '...' : t('run')}
          </button>
        </div>
      </div>
      <PredictionCard district={current} t={t} />
    </div>
  );
}

export function AlertsView({
  districts,
  readAlerts,
  t,
  onPickDistrict,
  onMarkRead
}: {
  districts: DistrictForecast[];
  readAlerts: string[];
  t: (k: string) => string;
  onPickDistrict: (index: number) => void;
  onMarkRead: (districtNames: string[]) => Promise<void>;
}) {
  const alerts = districts.filter((d) => d.lvl !== 'low').sort((a, b) => b.p - a.p);
  const unreadNames = alerts.filter((d) => !readAlerts.includes(d.n)).map((d) => d.n);

  return (
    <div>
      <SummaryCards districts={districts} t={t} />
      <div className="fg-card p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-bold text-base">
            <Bell className="w-5 h-5 text-fg-accent" />
            <span>
              {t('alerts')} ({alerts.length})
            </span>
            {unreadNames.length > 0 && (
              <span className="px-2 py-0.5 rounded-full text-xs bg-red-500/20 text-red-300 border border-red-500/40">
                {unreadNames.length} unread
              </span>
            )}
          </div>
          {unreadNames.length > 0 && (
            <button
              type="button"
              onClick={() => onMarkRead(unreadNames)}
              className="px-3 py-1.5 rounded-xl bg-sky-500/15 border border-sky-400/40 text-xs font-semibold text-fg-accent hover:bg-sky-500/25 transition"
            >
              Mark all as read
            </button>
          )}
        </div>
        {alerts.length === 0 ? (
          <p className="text-sm text-fg-muted py-4">{t('allok')}</p>
        ) : (
          <div className="space-y-2.5">
            {alerts.map((d) => {
              const idx = districts.findIndex((x) => x.n === d.n);
              const isUnread = !readAlerts.includes(d.n);
              const borderCls =
                d.lvl === 'high'
                  ? 'border-l-4 border-red-500 bg-red-500/15'
                  : 'border-l-4 border-amber-500 bg-amber-500/15';
              const msg = t(d.lvl === 'high' ? 'warnH' : 'warnM').replace('{d}', d.n);
              return (
                <div
                  key={d.n}
                  onClick={() => {
                    if (isUnread) onMarkRead([d.n]);
                    onPickDistrict(idx);
                  }}
                  className={`p-3.5 rounded-xl cursor-pointer hover:brightness-110 transition ${borderCls} ${
                    isUnread ? 'ring-1 ring-sky-400/40' : 'opacity-75'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-2">
                      {isUnread && <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />}
                      <span className="font-bold">{d.n}</span>
                      <RiskBadge level={d.lvl} probability={d.p} label={t(d.lvl)} />
                    </div>
                    <span className="text-[11px] text-fg-muted">
                      {isUnread ? 'Click to view & mark read' : 'Read'}
                    </span>
                  </div>
                  <div className="text-sm text-fg-text/90">{msg}</div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export function HistoryView({
  history,
  isAdmin,
  locale,
  t,
  onClear
}: {
  history: PredictionHistoryItem[];
  isAdmin: boolean;
  locale: string;
  t: (k: string) => string;
  onClear: () => Promise<void>;
}) {
  return (
    <div className="fg-card p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 font-bold text-base">
          <History className="w-5 h-5 text-fg-accent" />
          <span>{t('history')}</span>
        </div>
        {isAdmin && history.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-semibold"
          >
            <Trash2 className="w-3.5 h-3.5" />
            {t('clear')}
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <p className="text-sm text-fg-muted py-6 text-center">No prediction runs recorded yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-fg-border text-fg-muted text-left">
                <th className="py-2.5 px-3">{t('district')}</th>
                <th className="py-2.5 px-3">{t('risk')}</th>
                <th className="py-2.5 px-3">{t('prob')}</th>
                <th className="py-2.5 px-3">{t('time')}</th>
                <th className="py-2.5 px-3">{t('by')}</th>
              </tr>
            </thead>
            <tbody>
              {history.map((h) => (
                <tr key={h.id} className="border-b border-fg-border/50">
                  <td className="py-2.5 px-3 font-semibold">{h.district}</td>
                  <td className="py-2.5 px-3">
                    <RiskBadge level={h.risk_level} label={t(h.risk_level)} />
                  </td>
                  <td className="py-2.5 px-3">{h.probability}%</td>
                  <td className="py-2.5 px-3 text-fg-muted">{new Date(h.created_at).toLocaleString(locale)}</td>
                  <td className="py-2.5 px-3 text-fg-muted">{h.created_by}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function ReportsView({
  onExportLiveCsv,
  onExportHistoryCsv,
  t
}: {
  onExportLiveCsv: () => void;
  onExportHistoryCsv: () => void;
  t: (k: string) => string;
}) {
  return (
    <div className="fg-card p-6 space-y-4">
      <div className="flex items-center gap-2 font-bold text-base">
        <Download className="w-5 h-5 text-fg-accent" />
        <span>{t('reports')}</span>
      </div>
      <p className="text-sm text-fg-muted">
        Export live 64-district hydrological telemetry or saved AI prediction history as CSV spreadsheets.
      </p>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onExportLiveCsv}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 text-white text-sm font-semibold"
        >
          <Download className="w-4 h-4" />
          {t('monitor')} CSV
        </button>
        <button
          type="button"
          onClick={onExportHistoryCsv}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-fg-border text-sm font-semibold hover:bg-sky-500/10"
        >
          <Download className="w-4 h-4" />
          {t('history')} CSV
        </button>
      </div>
    </div>
  );
}

export function SettingsView({
  user,
  lang,
  langOptions,
  theme,
  onLangChange,
  onToggleTheme,
  t
}: {
  user: User;
  lang: string;
  langOptions: { code: string; name: string }[];
  theme: 'dark' | 'light';
  onLangChange: (lang: string) => void;
  onToggleTheme: () => void;
  t: (k: string) => string;
}) {
  return (
    <div className="fg-card p-6 space-y-5">
      <div className="flex items-center gap-2 font-bold text-base">
        <SettingsIcon className="w-5 h-5 text-fg-accent" />
        <span>{t('settings')}</span>
      </div>
      <div className="flex flex-wrap items-end gap-4">
        <label className="space-y-1.5 text-xs text-fg-muted block">
          <span>{t('language')}</span>
          <select
            value={lang}
            onChange={(e) => onLangChange(e.target.value)}
            className="block rounded-xl bg-slate-950/30 border border-fg-border px-3.5 py-2 text-sm text-fg-text outline-none"
          >
            {langOptions.map((opt) => (
              <option key={opt.code} value={opt.code} className="bg-slate-900">
                {opt.name}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          onClick={onToggleTheme}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 text-white text-sm font-semibold"
        >
          {theme === 'dark' ? '☀️' : '🌙'} {t('theme')}
        </button>
      </div>
      <div className="pt-3 border-t border-fg-border text-sm text-fg-muted">
        <span className="font-semibold text-fg-text">{user.name}</span> — {user.email} —{' '}
        {t(user.role === 'admin' ? 'adminrole' : user.role)}
      </div>
    </div>
  );
}

export function AboutView({ t }: { t: (k: string) => string }) {
  return (
    <div className="fg-card p-6 space-y-3">
      <div className="flex items-center gap-2 font-bold text-base">
        <Info className="w-5 h-5 text-fg-accent" />
        <span>Flood Guard</span>
      </div>
      <p className="text-sm leading-relaxed">{t('aboutText')}</p>
      <p className="text-xs text-fg-muted">
        Full-Stack Architecture: React + TypeScript + Tailwind CSS + Express.js + SQLite · v2.0.0
      </p>
    </div>
  );
}
