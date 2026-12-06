import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Bell,
  Crown,
  Download,
  FileText,
  History,
  Home,
  Info,
  LogOut,
  Map as MapIcon,
  Menu,
  Moon,
  Radio,
  RefreshCw,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Star,
  Sun,
  TrendingUp,
  Users
} from 'lucide-react';
import { api, getStoredToken, setStoredToken } from './api';
import { BUILTIN_LANG_NAMES, RTL_LANGS, getLocaleCode, translate } from './i18n';
import type {
  AnalyticsSummary,
  CustomLanguage,
  DistrictForecast,
  OfficialAdvisory,
  PredictionHistoryItem,
  RiskLevel,
  TrendPoint,
  User,
  ViewName
} from './types';
import { AuthScreen } from './components/AuthScreen';
import { FloodMap } from './components/FloodMap';
import { PredictionCard } from './components/PredictionCard';
import { TrendChart } from './components/TrendChart';
import { AdminPanel } from './components/AdminPanel';
import { DivisionAnalytics } from './components/DivisionAnalytics';
import { AdvisoriesFeed } from './components/AdvisoriesFeed';
import {
  AboutView,
  AlertsView,
  HistoryView,
  MonitorView,
  PredictView,
  ReportsView,
  RiskBadge,
  SettingsView
} from './components/Views';

function downloadCsv(filename: string, rows: (string | number | null | undefined)[][]) {
  const csv = rows
    .map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(','))
    .join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
}

export function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [view, setView] = useState<ViewName>('dashboard');
  const [adminTab, setAdminTab] = useState<'dataset' | 'system' | 'users' | 'langs'>('dataset');

  const [lang, setLang] = useState<string>(() => localStorage.getItem('fg_lang') || 'en');
  const [theme, setTheme] = useState<'dark' | 'light'>(
    () => (localStorage.getItem('fg_theme') as 'dark' | 'light') || 'dark'
  );
  const [customLangs, setCustomLangs] = useState<Record<string, CustomLanguage>>({});

  const [districts, setDistricts] = useState<DistrictForecast[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [updatedAt, setUpdatedAt] = useState<number | null>(null);
  const [monthlyRuns, setMonthlyRuns] = useState(0);
  const [liveStatus, setLiveStatus] = useState<'loading' | 'ok' | 'error'>('loading');

  const [trendRange, setTrendRange] = useState<7 | 30 | 90>(7);
  const [trendPoints, setTrendPoints] = useState<TrendPoint[]>([]);
  const [trendLoading, setTrendLoading] = useState(false);

  const [history, setHistory] = useState<PredictionHistoryItem[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [watchlist, setWatchlist] = useState<string[]>([]);
  const [advisories, setAdvisories] = useState<OfficialAdvisory[]>([]);
  const [readAlerts, setReadAlerts] = useState<string[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const t = useCallback((k: string) => translate(lang, k, customLangs), [lang, customLangs]);
  const locale = getLocaleCode(lang);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2600);
  }, []);

  const langOptions = useMemo(() => {
    const all: Record<string, string> = { ...BUILTIN_LANG_NAMES };
    for (const code of Object.keys(customLangs)) {
      all[code] = customLangs[code].name;
    }
    return Object.entries(all).map(([code, name]) => ({ code, name }));
  }, [customLangs]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('fg_theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = RTL_LANGS.includes(lang) ? 'rtl' : 'ltr';
    localStorage.setItem('fg_lang', lang);
  }, [lang]);

  const reloadLanguages = useCallback(async () => {
    try {
      const res = await api.getLanguages();
      setCustomLangs(res.languages || {});
    } catch {
      // ignore
    }
  }, []);

  const loadLive = useCallback(async (force = false) => {
    setLiveStatus((prev) => (prev === 'ok' ? 'ok' : 'loading'));
    try {
      const res = await api.getLive(force);
      setDistricts(res.districts);
      setUpdatedAt(res.updatedAt);
      setMonthlyRuns(res.monthlyRuns);
      setLiveStatus('ok');
      api.getAnalytics().then(setAnalytics).catch(() => {});
    } catch {
      setLiveStatus('error');
    }
  }, []);

  const loadHistory = useCallback(async () => {
    try {
      const res = await api.getHistory();
      setHistory(res.history);
    } catch {
      // ignore
    }
  }, []);

  const loadWatchlistAndAdvisories = useCallback(async () => {
    try {
      const [wl, adv, ra] = await Promise.all([
        api.getWatchlist(),
        api.getAdvisories(),
        api.getReadAlerts()
      ]);
      setWatchlist(wl.watchlist || []);
      setAdvisories(adv.advisories || []);
      setReadAlerts(ra.readDistricts || []);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    reloadLanguages();
    const token = getStoredToken();
    if (!token) {
      setAuthChecking(false);
      return;
    }
    api
      .me()
      .then((res) => setUser(res.user))
      .catch(() => setStoredToken(null))
      .finally(() => setAuthChecking(false));
  }, [reloadLanguages]);

  useEffect(() => {
    if (!user) return;
    loadLive(false);
    loadHistory();
    loadWatchlistAndAdvisories();
    const timer = setInterval(() => loadLive(false), 15 * 60 * 1000);
    return () => clearInterval(timer);
  }, [user, loadLive, loadHistory, loadWatchlistAndAdvisories]);

  const selectedDistrict = districts[selectedIndex];

  useEffect(() => {
    if (!user || !selectedDistrict) return;
    if (trendRange === 7 && selectedDistrict.dates.length >= 8) {
      const pts: TrendPoint[] = Array.from({ length: 7 }, (_, i) => {
        const idx = i + 1;
        return {
          date: selectedDistrict.dates[idx] || '',
          rainMm: selectedDistrict.rd[idx] ?? 0,
          flowRatio: Number((selectedDistrict.ra[idx] ?? 1).toFixed(2)),
          probability: selectedDistrict.p // fallback when 7d is derived locally
        };
      });
      // Fetch exact model trend points from API so weights match
      setTrendLoading(true);
      api
        .getTrend(selectedDistrict.n, 7)
        .then((res) => setTrendPoints(res.points))
        .catch(() => setTrendPoints(pts))
        .finally(() => setTrendLoading(false));
      return;
    }

    setTrendLoading(true);
    api
      .getTrend(selectedDistrict.n, trendRange)
      .then((res) => setTrendPoints(res.points))
      .catch(() => showToast(t('fail')))
      .finally(() => setTrendLoading(false));
  }, [user, selectedDistrict, trendRange, showToast, t]);

  const handleLogout = () => {
    setStoredToken(null);
    setUser(null);
    setDistricts([]);
    setHistory([]);
    setWatchlist([]);
    setAdvisories([]);
    setReadAlerts([]);
    setAnalytics(null);
    setView('dashboard');
  };

  const handleRunPrediction = async (d: DistrictForecast) => {
    const res = await api.runPrediction(d);
    setHistory((prev) => [res.prediction, ...prev]);
    setMonthlyRuns(res.monthlyRuns);
    showToast(`Saved prediction for ${d.n}`);
  };

  const handleClearHistory = async () => {
    await api.clearHistory();
    setHistory([]);
    showToast('History cleared');
  };

  const handleTogglePin = async (districtName: string) => {
    try {
      const isPinned = watchlist.includes(districtName);
      const res = isPinned
        ? await api.removeWatchlist(districtName)
        : await api.addWatchlist(districtName);
      setWatchlist(res.watchlist);
      showToast(isPinned ? `Unpinned ${districtName}` : `Pinned ${districtName} to watchlist`);
    } catch {
      showToast('Failed to update watchlist');
    }
  };

  const handlePublishAdvisory = async (payload: {
    district: string;
    severity: RiskLevel;
    title: string;
    message: string;
  }) => {
    const res = await api.createAdvisory(payload);
    setAdvisories((prev) => [res.advisory, ...prev]);
    showToast('Official advisory published');
  };

  const handleDeleteAdvisory = async (id: number) => {
    await api.deleteAdvisory(id);
    setAdvisories((prev) => prev.filter((a) => a.id !== id));
    showToast('Advisory removed');
  };

  const handleMarkAlertsRead = async (districtNames: string[]) => {
    if (!districtNames.length) return;
    // Optimistically update UI badge immediately
    setReadAlerts((prev) => Array.from(new Set([...prev, ...districtNames])));
    try {
      const res = await api.markAlertsRead(districtNames);
      setReadAlerts(res.readDistricts);
    } catch {
      // ignore
    }
  };

  const handleExportLiveCsv = () => {
    if (!districts.length) return;
    downloadCsv(`flood-guard-live-${new Date().toISOString().slice(0, 10)}.csv`, [
      ['District', 'Division', 'Temp C', 'Humidity %', 'Rain mm', 'Rain 3d mm', 'Flow ratio', 'Probability %', 'Risk'],
      ...districts.map((d) => [
        d.n,
        d.division,
        d.temp,
        d.hum,
        d.rain,
        ((d.rd[7] || 0) + (d.rd[6] || 0) + (d.rd[5] || 0)).toFixed(1),
        (d.ra[7] ?? 1).toFixed(2),
        d.p,
        d.lvl
      ])
    ]);
  };

  const handleExportHistoryCsv = () => {
    downloadCsv('flood-guard-history.csv', [
      ['Time', 'District', 'Probability %', 'Risk', 'By'],
      ...history.map((h) => [new Date(h.created_at).toISOString(), h.district, h.probability, h.risk_level, h.created_by])
    ]);
  };

  if (authChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-fg-muted">
        Initializing Flood Guard...
      </div>
    );
  }

  if (!user) {
    return (
      <AuthScreen
        lang={lang}
        langOptions={langOptions}
        onLangChange={setLang}
        t={t}
        onAuthenticated={(u) => setUser(u)}
      />
    );
  }

  const isAdmin = user.role === 'admin';
  const isAuthorityOrAdmin = user.role !== 'user';
  const highCount = districts.filter((d) => d.lvl === 'high').length;
  const unreadAlertCount = districts.filter(
    (d) => d.lvl !== 'low' && !readAlerts.includes(d.n)
  ).length;
  const initials = user.name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const navItems: { id: ViewName; label: string; icon: JSX.Element }[] = [
    { id: 'dashboard', label: t('dashboard'), icon: <Home className="w-4 h-4" /> },
    { id: 'monitor', label: t('monitor'), icon: <Radio className="w-4 h-4" /> },
    { id: 'predict', label: t('predict'), icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'alerts', label: t('alerts'), icon: <Bell className="w-4 h-4" /> },
    { id: 'history', label: t('history'), icon: <History className="w-4 h-4" /> },
    ...(isAuthorityOrAdmin ? [{ id: 'reports' as ViewName, label: t('reports'), icon: <FileText className="w-4 h-4" /> }] : []),
    ...(isAdmin ? [{ id: 'admin' as ViewName, label: t('admin'), icon: <Crown className="w-4 h-4" /> }] : []),
    { id: 'settings', label: t('settings'), icon: <Settings className="w-4 h-4" /> },
    { id: 'about', label: t('about'), icon: <Info className="w-4 h-4" /> }
  ];

  const recentRows = history.length
    ? history.slice(0, 4).map((h) => ({ name: h.district, level: h.risk_level, time: h.created_at }))
    : [...districts]
        .sort((a, b) => b.p - a.p)
        .slice(0, 4)
        .map((d) => ({ name: d.n, level: d.lvl, time: updatedAt || Date.now() }));

  return (
    <div className="min-h-screen flex">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fg-sidebar border-r border-fg-border w-60 shrink-0 flex flex-col p-4 gap-1.5 fixed lg:sticky top-0 h-screen z-50 transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${sidebarCollapsed ? 'lg:hidden' : ''}`}
      >
        <div className="text-center pb-4 mb-2 border-b border-fg-border/50">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-sky-500/15 border border-sky-400/40 flex items-center justify-center shadow-glow mb-2">
            <ShieldAlert className="w-7 h-7 text-fg-accent" />
          </div>
          <div className="font-extrabold text-lg tracking-wider">FLOOD GUARD</div>
          <div className="text-[10px] text-fg-muted mt-0.5">{t('sub1')}</div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setView(item.id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                view === item.id
                  ? 'bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow-lg shadow-blue-600/30'
                  : 'text-fg-muted hover:bg-sky-500/10 hover:text-fg-text'
              }`}
            >
              {item.icon}
              <span className="truncate">{item.label}</span>
            </button>
          ))}
        </nav>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 transition mt-2"
        >
          <LogOut className="w-4 h-4" />
          <span>{t('logout')}</span>
        </button>

        <div className="pt-3 text-center text-xs font-semibold text-fg-muted italic">{t('prep')}</div>
      </aside>

      {/* Main content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 backdrop-blur-md bg-fg-bg/70 border-b border-fg-border px-4 lg:px-6 py-3 flex items-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={() => {
              if (window.innerWidth < 1024) setSidebarOpen(!sidebarOpen);
              else setSidebarCollapsed(!sidebarCollapsed);
            }}
            className="p-2 rounded-xl hover:bg-sky-500/10 transition"
          >
            <Menu className="w-5 h-5" />
          </button>

          <span className="font-extrabold text-lg">Flood Guard</span>
          <span className="hidden md:inline-block h-5 w-px bg-fg-border" />
          <span className="hidden md:inline-block text-xs text-fg-muted">{t('sub2')}</span>

          <div className="flex-1" />

          <button
            type="button"
            onClick={() => loadLive(true)}
            title={t('refresh')}
            className="p-2 rounded-xl border border-fg-border hover:bg-sky-500/10 transition"
          >
            <RefreshCw className={`w-4 h-4 ${liveStatus === 'loading' ? 'animate-spin text-fg-accent' : ''}`} />
          </button>

          <select
            value={lang}
            onChange={(e) => setLang(e.target.value)}
            className="rounded-xl bg-fg-card border border-fg-border px-2.5 py-1.5 text-xs outline-none"
          >
            {langOptions.map((opt) => (
              <option key={opt.code} value={opt.code} className="bg-slate-900 text-white">
                {opt.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-fg-border px-3 py-1.5 text-xs font-semibold hover:bg-sky-500/10 transition"
          >
            {theme === 'dark' ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-blue-600" />}
            <span>{theme === 'dark' ? t('light') : t('dark')}</span>
          </button>

          <button
            type="button"
            onClick={() => setView('alerts')}
            className="relative p-2 rounded-xl hover:bg-sky-500/10 transition"
          >
            <Bell className="w-5 h-5" />
            {unreadAlertCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                {unreadAlertCount}
              </span>
            )}
          </button>

          <div className="flex items-center gap-2.5 pl-1">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-600 to-sky-400 flex items-center justify-center font-bold text-white text-xs shadow-md">
              {initials}
            </div>
            <div className="hidden sm:block leading-tight">
              <div className="text-sm font-bold">{user.name}</div>
              <div className="text-[11px] text-fg-muted">
                {t(user.role === 'admin' ? 'adminrole' : user.role)}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6 max-w-[1600px] w-full mx-auto">
          {liveStatus === 'loading' && districts.length === 0 ? (
            <div className="fg-card p-10 text-center text-fg-muted animate-pulse">{t('loading')}</div>
          ) : liveStatus === 'error' && districts.length === 0 ? (
            <div className="fg-card p-8 text-center space-y-4">
              <p className="text-red-400 font-medium">{t('fail')}</p>
              <button
                type="button"
                onClick={() => loadLive(true)}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 text-white text-sm font-semibold"
              >
                {t('refresh')}
              </button>
            </div>
          ) : (
            <>
              {view === 'dashboard' && selectedDistrict && (
                <div className="space-y-4">
                  {/* Watchlist Quick-Jump Strip */}
                  {watchlist.length > 0 && (
                    <div className="fg-card px-4 py-2.5 flex items-center gap-2 flex-wrap text-xs">
                      <span className="inline-flex items-center gap-1.5 font-bold text-amber-400 mr-1">
                        <Star className="w-3.5 h-3.5 fill-amber-400" /> Watchlist:
                      </span>
                      {watchlist.map((name) => {
                        const idx = districts.findIndex((d) => d.n === name);
                        const dObj = idx >= 0 ? districts[idx] : null;
                        if (!dObj) return null;
                        const active = idx === selectedIndex;
                        return (
                          <button
                            key={name}
                            type="button"
                            onClick={() => setSelectedIndex(idx)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border transition ${
                              active
                                ? 'bg-sky-500/25 border-sky-400 text-white font-bold'
                                : 'bg-slate-950/30 border-fg-border hover:bg-sky-500/15'
                            }`}
                          >
                            <span>{dObj.n}</span>
                            <span className="font-mono text-fg-accent">{dObj.p}%</span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Top KPI row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                    <div className="fg-card p-4 flex items-center gap-4 border-blue-500/40">
                      <div className="w-12 h-12 rounded-2xl bg-blue-500/20 text-blue-400 flex items-center justify-center">
                        <MapIcon className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="text-xs text-fg-muted">{t('districts')}</div>
                        <div className="text-2xl font-extrabold">{districts.length}</div>
                        <div className="text-xs text-blue-400">{t('monitored')}</div>
                      </div>
                    </div>

                    <div className="fg-card p-4 flex items-center gap-4 border-emerald-500/40">
                      <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                        <BarChart3 className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="text-xs text-fg-muted">{t('runs')}</div>
                        <div className="text-2xl font-extrabold">{monthlyRuns.toLocaleString('en-US')}</div>
                        <div className="text-xs text-emerald-400">{t('sofar')}</div>
                      </div>
                    </div>

                    <div className="fg-card p-4 flex items-center gap-4 border-amber-500/40">
                      <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                        <AlertTriangle className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="text-xs text-fg-muted">{t('highareas')}</div>
                        <div className="text-2xl font-extrabold">{highCount}</div>
                        <div className="text-xs text-amber-400">{t('attention')}</div>
                      </div>
                    </div>

                    <div className="fg-card p-4 flex items-center gap-4 border-emerald-500/40">
                      <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                        <ShieldCheck className="w-6 h-6" />
                      </div>
                      <div className="flex-1">
                        <div className="text-xs text-fg-muted">{t('status')}</div>
                        <div
                          className={`text-2xl font-extrabold ${
                            liveStatus === 'ok' ? 'text-emerald-400' : 'text-red-400'
                          }`}
                        >
                          {liveStatus === 'ok' ? t('online') : t('offline')}
                        </div>
                        <div className="text-xs text-emerald-400">{t('allok')}</div>
                      </div>
                      <span
                        className={`w-3 h-3 rounded-full ${
                          liveStatus === 'ok' ? 'bg-emerald-400 shadow-[0_0_10px_#34d399]' : 'bg-red-500'
                        }`}
                      />
                    </div>
                  </div>

                  {/* Map & Prediction Result */}
                  <div className="grid grid-cols-1 xl:grid-cols-[1.08fr_1fr] gap-4">
                    <div className="fg-card p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 font-bold text-sm">
                          <MapIcon className="w-4 h-4 text-fg-accent" />
                          <span>{t('map')}</span>
                        </div>
                        <div className="flex items-center gap-3 text-xs">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/40">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            {t('live')}
                          </span>
                        </div>
                      </div>

                      <div className="relative">
                        <FloodMap
                          districts={districts}
                          selectedIndex={selectedIndex}
                          onSelect={setSelectedIndex}
                          theme={theme}
                        />
                        <div className="absolute top-3 right-3 z-[450] rounded-xl bg-slate-950/85 border border-fg-border px-3 py-2 text-xs text-slate-100 space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-[#ff3b3b]" />
                            {t('high')}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-[#ff9f1a]" />
                            {t('medium')}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-[#2f7bff]" />
                            {t('low')}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="fg-card p-5 space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 font-bold text-sm">
                          <BarChart3 className="w-4 h-4 text-fg-accent" />
                          <span>{t('result')}</span>
                        </div>
                        <select
                          value={selectedIndex}
                          onChange={(e) => setSelectedIndex(Number(e.target.value))}
                          className="rounded-lg bg-slate-950/30 border border-fg-border px-2.5 py-1 text-xs outline-none"
                        >
                          {districts.map((d, idx) => (
                            <option key={d.n} value={idx} className="bg-slate-900">
                              {d.n}
                            </option>
                          ))}
                        </select>
                      </div>
                      <PredictionCard
                        district={selectedDistrict}
                        t={t}
                        isPinned={watchlist.includes(selectedDistrict.n)}
                        onTogglePin={handleTogglePin}
                      />
                    </div>
                  </div>

                  {/* Trend, Recent History, Quick Actions */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    <div className="fg-card p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2 font-bold text-sm">
                          <TrendingUp className="w-4 h-4 text-fg-accent" />
                          <span>{t('trend')}</span>
                        </div>
                        <div className="flex gap-1.5">
                          {([7, 30, 90] as const).map((days) => (
                            <button
                              key={days}
                              type="button"
                              onClick={() => setTrendRange(days)}
                              className={`px-2.5 py-1 rounded-full text-xs font-semibold transition ${
                                trendRange === days
                                  ? 'bg-sky-400 text-slate-950'
                                  : 'border border-fg-border hover:bg-sky-500/10'
                              }`}
                            >
                              {t(days === 7 ? 'd7' : days === 30 ? 'd30' : 'd3m')}
                            </button>
                          ))}
                        </div>
                      </div>
                      <TrendChart
                        points={trendPoints}
                        locale={locale}
                        loading={trendLoading}
                        loadingText={t('loading')}
                      />
                    </div>

                    <div className="fg-card p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 font-bold text-sm">
                          <History className="w-4 h-4 text-fg-accent" />
                          <span>{t('recent')}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setView('history')}
                          className="text-xs text-fg-accent hover:underline"
                        >
                          {t('viewall')} →
                        </button>
                      </div>
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="border-b border-fg-border text-fg-muted text-left">
                            <th className="py-2">#</th>
                            <th className="py-2">{t('district')}</th>
                            <th className="py-2">{t('risk')}</th>
                            <th className="py-2">{t('time')}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {recentRows.map((r, idx) => (
                            <tr key={idx} className="border-b border-fg-border/40">
                              <td className="py-2.5">{idx + 1}</td>
                              <td className="py-2.5 font-semibold">{r.name}</td>
                              <td className="py-2.5">
                                <RiskBadge level={r.level} label={t(r.level)} />
                              </td>
                              <td className="py-2.5 text-fg-muted">
                                {new Date(r.time).toLocaleTimeString(locale, {
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="fg-card p-4 space-y-3">
                      <div className="flex items-center gap-2 font-bold text-sm">
                        <AlertTriangle className="w-4 h-4 text-fg-accent" />
                        <span>{t('quick')}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => setView('predict')}
                          className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl bg-blue-600/20 border border-fg-border hover:bg-sky-500/20 text-xs font-semibold transition"
                        >
                          <BarChart3 className="w-6 h-6 text-fg-accent" />
                          {t('makepred')}
                        </button>
                        <button
                          type="button"
                          onClick={() => setView('history')}
                          className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl bg-blue-600/20 border border-fg-border hover:bg-sky-500/20 text-xs font-semibold transition"
                        >
                          <History className="w-6 h-6 text-fg-accent" />
                          {t('viewhist')}
                        </button>
                        <button
                          type="button"
                          onClick={() => (isAuthorityOrAdmin ? setView('reports') : handleExportHistoryCsv())}
                          className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl bg-blue-600/20 border border-fg-border hover:bg-sky-500/20 text-xs font-semibold transition"
                        >
                          <Download className="w-6 h-6 text-fg-accent" />
                          {t('dlreport')}
                        </button>
                        {isAdmin ? (
                          <button
                            type="button"
                            onClick={() => {
                              setAdminTab('users');
                              setView('admin');
                            }}
                            className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl bg-blue-600/20 border border-fg-border hover:bg-sky-500/20 text-xs font-semibold transition"
                          >
                            <Users className="w-6 h-6 text-fg-accent" />
                            {t('mu')}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setView('alerts')}
                            className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl bg-blue-600/20 border border-fg-border hover:bg-sky-500/20 text-xs font-semibold transition"
                          >
                            <Bell className="w-6 h-6 text-fg-accent" />
                            {t('alerts')}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Division Analytics & Top Risk Watch */}
                  <DivisionAnalytics
                    analytics={analytics}
                    districts={districts}
                    onSelectDistrictByName={(name) => {
                      const idx = districts.findIndex((d) => d.n === name);
                      if (idx >= 0) setSelectedIndex(idx);
                    }}
                  />

                  {/* Official Advisories Feed */}
                  <AdvisoriesFeed
                    advisories={advisories}
                    districts={districts}
                    canPublish={isAuthorityOrAdmin}
                    locale={locale}
                    onPublish={handlePublishAdvisory}
                    onDelete={handleDeleteAdvisory}
                  />
                </div>
              )}

              {view === 'monitor' && (
                <MonitorView
                  districts={districts}
                  updatedAt={updatedAt}
                  locale={locale}
                  t={t}
                  onPickDistrict={(idx) => {
                    setSelectedIndex(idx);
                    setView('dashboard');
                  }}
                />
              )}

              {view === 'predict' && (
                <PredictView
                  districts={districts}
                  selectedIndex={selectedIndex}
                  onSelectIndex={setSelectedIndex}
                  onRunPrediction={handleRunPrediction}
                  t={t}
                />
              )}

              {view === 'alerts' && (
                <AlertsView
                  districts={districts}
                  readAlerts={readAlerts}
                  t={t}
                  onPickDistrict={(idx) => {
                    setSelectedIndex(idx);
                    setView('dashboard');
                  }}
                  onMarkRead={handleMarkAlertsRead}
                />
              )}

              {view === 'history' && (
                <HistoryView
                  history={history}
                  isAdmin={isAdmin}
                  locale={locale}
                  t={t}
                  onClear={handleClearHistory}
                />
              )}

              {view === 'reports' && (
                <ReportsView
                  onExportLiveCsv={handleExportLiveCsv}
                  onExportHistoryCsv={handleExportHistoryCsv}
                  t={t}
                />
              )}

              {view === 'admin' && isAdmin && (
                <AdminPanel
                  currentUser={user}
                  districts={districts}
                  updatedAt={updatedAt}
                  customLangs={customLangs}
                  locale={locale}
                  t={t}
                  onRefreshLive={() => loadLive(true)}
                  onClearHistory={handleClearHistory}
                  onReloadLanguages={reloadLanguages}
                  onToast={showToast}
                  initialTab={adminTab}
                />
              )}

              {view === 'settings' && (
                <SettingsView
                  user={user}
                  lang={lang}
                  langOptions={langOptions}
                  theme={theme}
                  onLangChange={setLang}
                  onToggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                  t={t}
                />
              )}

              {view === 'about' && <AboutView t={t} />}
            </>
          )}
        </main>

        <footer className="border-t border-fg-border px-6 py-3 text-xs text-fg-muted flex flex-wrap items-center justify-between gap-2">
          <span>
            © {new Date().getFullYear()} Flood Guard. {t('rights')}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-fg-accent" />
            <b className="text-fg-text">Flood Guard</b> — {t('foot')}
          </span>
          <span>
            {t('pow')} <span className="text-fg-accent">Open-Meteo · GloFAS</span> | v2.0.0
          </span>
        </footer>
      </div>

      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-[9999] rounded-xl bg-emerald-600 text-white px-4 py-2.5 text-sm font-semibold shadow-xl">
          {toastMsg}
        </div>
      )}
    </div>
  );
}

export default App;
