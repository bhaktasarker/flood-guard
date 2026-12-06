import { useState } from 'react';
import {
  Activity,
  BellRing,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Radar,
  ShieldAlert,
  Sparkles,
  User as UserIcon,
  Waves
} from 'lucide-react';
import { api, setStoredToken } from '../api';
import type { Role, User } from '../types';

interface AuthScreenProps {
  lang: string;
  langOptions: { code: string; name: string }[];
  onLangChange: (lang: string) => void;
  t: (k: string) => string;
  onAuthenticated: (user: User) => void;
}

export function AuthScreen({
  lang,
  langOptions,
  onLangChange,
  t,
  onAuthenticated
}: AuthScreenProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<Role>('user');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);
    try {
      if (isRegister) {
        const res = await api.register(name, email, password, selectedRole);
        // Do NOT auto-login after signup; switch to Login and ask user to sign in
        setIsRegister(false);
        setPassword('');
        setShowPassword(false);
        setSuccessMsg(
          res.message || 'Account created successfully! Please sign in with your credentials.'
        );
      } else {
        const res = await api.login(email, password, selectedRole);
        setStoredToken(res.token);
        onAuthenticated(res.user);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (demoEmail: string, demoPass: string, demoRole: Role) => {
    setIsRegister(false);
    setSelectedRole(demoRole);
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
    setSuccessMsg('');
  };

  const highlights = [
    {
      icon: <Radar className="w-5 h-5 text-sky-400" />,
      title: '64-District Live Telemetry',
      desc: 'Continuous rainfall, humidity & GloFAS river discharge monitoring across all 8 divisions.'
    },
    {
      icon: <Activity className="w-5 h-5 text-emerald-400" />,
      title: 'AI Risk Scoring & 90-Day Trends',
      desc: 'Dynamic logistic flood probability engine with interactive maps and historical curves.'
    },
    {
      icon: <BellRing className="w-5 h-5 text-amber-400" />,
      title: 'Early Warnings & Advisories',
      desc: 'Role-based authority bulletins, district watchlists, and instant CSV/JSON reporting.'
    }
  ];

  return (
    <div className="min-h-screen flex items-center justify-center p-4 lg:p-8 relative overflow-hidden">
      {/* Ambient background glows */}
      <div className="absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full bg-sky-500/15 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-[500px] h-[500px] rounded-full bg-blue-600/20 blur-3xl pointer-events-none" />

      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-6 items-stretch relative z-10">
        {/* Left: Platform Overview / Mission */}
        <div className="fg-card p-7 lg:p-9 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/15 border border-sky-400/30 text-[11px] font-bold tracking-wider text-sky-300 uppercase">
              <Waves className="w-3.5 h-3.5 text-fg-accent" />
              AI Hydrology · Bangladesh
            </div>

            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-2xl bg-sky-500/15 border border-sky-400/40 flex items-center justify-center shadow-glow shrink-0">
                <ShieldAlert className="w-8 h-8 text-fg-accent" />
              </div>
              <div>
                <h1 className="text-3xl font-extrabold tracking-tight">FLOOD GUARD</h1>
                <p className="text-xs text-fg-muted">{t('sub1')}</p>
              </div>
            </div>

            <p className="text-sm text-fg-muted leading-relaxed">
              Flood Guard empowers citizens, disaster responders, and authorities with real-time flood
              forecasting and early warning intelligence across every district of Bangladesh — turning
              live satellite weather and river flow data into actionable alerts.
            </p>
          </div>

          <div className="space-y-3">
            {highlights.map((item) => (
              <div
                key={item.title}
                className="flex items-start gap-3.5 p-3.5 rounded-xl bg-slate-950/25 border border-fg-border/60"
              >
                <div className="p-2 rounded-lg bg-sky-500/10 shrink-0">{item.icon}</div>
                <div>
                  <div className="text-sm font-bold">{item.title}</div>
                  <div className="text-xs text-fg-muted mt-0.5 leading-relaxed">{item.desc}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-fg-border/50 flex items-center justify-between text-xs text-fg-muted">
            <span>Powered by Open-Meteo &amp; GloFAS</span>
            <span className="font-semibold text-fg-accent">v2.0 Enterprise</span>
          </div>
        </div>

        {/* Right: Auth Card */}
        <div className="fg-card p-7 lg:p-8 flex flex-col justify-center space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-extrabold">
                {isRegister ? t('register') : 'Sign In to Flood Guard'}
              </h2>
              <p className="text-xs text-fg-muted mt-0.5">
                {isRegister
                  ? 'Create an account, then sign in to access the dashboard.'
                  : 'Enter your credentials to access live telemetry & alerts.'}
              </p>
            </div>
            <select
              value={lang}
              onChange={(e) => onLangChange(e.target.value)}
              className="rounded-lg bg-fg-card border border-fg-border px-2.5 py-1.5 text-xs text-fg-text outline-none focus:ring-2 focus:ring-fg-accent shrink-0"
            >
              {langOptions.map((opt) => (
                <option key={opt.code} value={opt.code} className="bg-slate-900 text-white">
                  {opt.name}
                </option>
              ))}
            </select>
          </div>

          {successMsg && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-xs text-emerald-300 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {/* Role Selector (User / Authority / Admin) */}
            <div className="space-y-1">
              <span className="text-xs font-medium text-fg-muted">{t('role')}</span>
              <div className="grid grid-cols-3 gap-2">
                {(['user', 'authority', 'admin'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setSelectedRole(r)}
                    className={`py-2 px-2 rounded-xl text-xs font-semibold border transition ${
                      selectedRole === r
                        ? 'bg-sky-500/25 border-sky-400 text-white shadow-sm'
                        : 'bg-slate-950/25 border-fg-border text-fg-muted hover:text-fg-text'
                    }`}
                  >
                    {t(r === 'admin' ? 'adminrole' : r)}
                  </button>
                ))}
              </div>
            </div>

            {isRegister && (
              <label className="block space-y-1">
                <span className="text-xs font-medium text-fg-muted">{t('name')}</span>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-fg-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="e.g. Hasibul Islam"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full rounded-xl bg-slate-950/30 border border-fg-border pl-10 pr-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-fg-accent"
                  />
                </div>
              </label>
            )}

            <label className="block space-y-1">
              <span className="text-xs font-medium text-fg-muted">{t('email')}</span>
              <div className="relative">
                <Mail className="w-4 h-4 text-fg-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full rounded-xl bg-slate-950/30 border border-fg-border pl-10 pr-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-fg-accent"
                />
              </div>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-fg-muted">{t('password')}</span>
              <div className="relative">
                <Lock className="w-4 h-4 text-fg-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder={isRegister ? 'Minimum 6 characters' : '••••••••'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={isRegister ? 6 : undefined}
                  className="w-full rounded-xl bg-slate-950/30 border border-fg-border pl-10 pr-11 py-2.5 text-sm outline-none focus:ring-2 focus:ring-fg-accent"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-fg-muted hover:text-fg-accent transition p-1"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </label>

            {error && (
              <div className="p-2.5 rounded-xl bg-red-500/15 border border-red-500/40 text-xs text-red-300 font-medium">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl font-semibold text-white bg-gradient-to-r from-blue-600 to-sky-500 hover:from-blue-500 hover:to-sky-400 transition shadow-lg shadow-sky-500/25 disabled:opacity-60"
            >
              {loading ? 'Please wait...' : isRegister ? t('register') : t('login')}
            </button>
          </form>

          <div className="flex items-center justify-between text-xs pt-1">
            <span className="text-fg-muted">
              {isRegister ? 'Already have an account?' : 'New to Flood Guard?'}
            </span>
            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setError('');
                setSuccessMsg('');
                setShowPassword(false);
              }}
              className="font-semibold text-fg-accent hover:underline"
            >
              {isRegister ? t('login') : t('register')}
            </button>
          </div>

          <div className="pt-3 border-t border-fg-border">
            <div className="text-[11px] text-fg-muted flex items-center gap-1.5 mb-2">
              <Sparkles className="w-3.5 h-3.5 text-fg-accent" /> Quick Demo Credentials
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <button
                type="button"
                onClick={() => fillDemo('admin@floodguard.bd', 'Admin@123', 'admin')}
                className="rounded-xl border border-fg-border px-2.5 py-2 hover:bg-sky-500/15 text-left transition"
              >
                <div className="font-semibold flex items-center justify-between">
                  <span>Admin</span>
                </div>
                <div className="text-[10px] text-fg-muted truncate mt-0.5">admin@floodguard.bd</div>
              </button>
              <button
                type="button"
                onClick={() => fillDemo('authority@floodguard.bd', 'Auth@123', 'authority')}
                className="rounded-xl border border-fg-border px-2.5 py-2 hover:bg-sky-500/15 text-left transition"
              >
                <div className="font-semibold flex items-center justify-between">
                  <span>Authority</span>
                </div>
                <div className="text-[10px] text-fg-muted truncate mt-0.5">authority@floodguard.bd</div>
              </button>
              <button
                type="button"
                onClick={() => fillDemo('user@floodguard.bd', 'User@123', 'user')}
                className="rounded-xl border border-fg-border px-2.5 py-2 hover:bg-sky-500/15 text-left transition"
              >
                <div className="font-semibold flex items-center justify-between">
                  <span>User</span>
                </div>
                <div className="text-[10px] text-fg-muted truncate mt-0.5">user@floodguard.bd</div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
