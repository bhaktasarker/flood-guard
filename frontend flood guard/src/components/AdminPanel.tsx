import { useEffect, useState } from 'react';
import { Crown, Database, Globe, RotateCcw, Save, Sliders, Trash2, UserPlus, Users } from 'lucide-react';
import { api } from '../api';
import { BUILTIN_LANG_NAMES, LG } from '../i18n';
import type { CustomLanguage, DistrictForecast, ModelConfig, Role, User } from '../types';

interface AdminPanelProps {
  currentUser: User;
  districts: DistrictForecast[];
  updatedAt: number | null;
  customLangs: Record<string, CustomLanguage>;
  locale: string;
  t: (k: string) => string;
  onRefreshLive: () => Promise<void>;
  onClearHistory: () => Promise<void>;
  onReloadLanguages: () => Promise<void>;
  onToast: (msg: string) => void;
  initialTab?: 'dataset' | 'system' | 'users' | 'langs';
}

export function AdminPanel({
  currentUser,
  districts,
  updatedAt,
  customLangs,
  locale,
  t,
  onRefreshLive,
  onClearHistory,
  onReloadLanguages,
  onToast,
  initialTab = 'dataset'
}: AdminPanelProps) {
  const [tab, setTab] = useState<'dataset' | 'system' | 'users' | 'langs'>(initialTab);
  const [cfg, setCfg] = useState<ModelConfig>({ b: -2.2, r: 2, f: 1.5, d: 1.8, h: 0.4, th: 65, min: 15 });
  const [users, setUsers] = useState<User[]>([]);
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'user' as Role });
  const [langJson, setLangJson] = useState('');

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    api.getConfig().then((r) => setCfg(r.config)).catch(() => {});
    api.getUsers().then((r) => setUsers(r.users)).catch(() => {});
  }, []);

  const downloadJson = (filename: string, data: unknown) => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
  };

  const handleSaveCfg = async () => {
    try {
      const res = await api.updateConfig(cfg);
      setCfg(res.config);
      onToast('Model weights saved');
      await onRefreshLive();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to save config');
    }
  };

  const handleResetCfg = async () => {
    try {
      const res = await api.resetConfig();
      setCfg(res.config);
      onToast('Model weights reset');
      await onRefreshLive();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to reset');
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.createUser(newUser);
      setUsers((prev) => [...prev, res.user]);
      setNewUser({ name: '', email: '', password: '', role: 'user' });
      onToast('User added');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to create user');
    }
  };

  const handleDeleteUser = async (id: number) => {
    try {
      await api.deleteUser(id);
      setUsers((prev) => prev.filter((u) => u.id !== id));
      onToast('User deleted');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to delete user');
    }
  };

  const handleAddLang = async () => {
    try {
      const parsed = JSON.parse(langJson);
      if (!parsed.code || !parsed.name || !parsed.t) throw new Error('Invalid JSON structure');
      await api.addLanguage(parsed.code, parsed.name, parsed.t);
      setLangJson('');
      await onReloadLanguages();
      onToast('Language added');
    } catch {
      onToast('Invalid JSON format');
    }
  };

  const handleDeleteLang = async (code: string) => {
    try {
      await api.deleteLanguage(code);
      await onReloadLanguages();
      onToast('Language deleted');
    } catch {
      onToast('Failed to delete language');
    }
  };

  const tabs: { id: typeof tab; label: string; icon: JSX.Element }[] = [
    { id: 'dataset', label: t('dataset'), icon: <Database className="w-4 h-4" /> },
    { id: 'system', label: t('system'), icon: <Sliders className="w-4 h-4" /> },
    { id: 'users', label: t('users'), icon: <Users className="w-4 h-4" /> },
    { id: 'langs', label: t('langs'), icon: <Globe className="w-4 h-4" /> }
  ];

  const weightFields: { key: keyof ModelConfig; label: string }[] = [
    { key: 'b', label: 'Bias' },
    { key: 'r', label: 'Rain 3d' },
    { key: 'f', label: 'Rain forecast' },
    { key: 'd', label: 'River flow' },
    { key: 'h', label: 'Humidity' },
    { key: 'th', label: 'High risk %' },
    { key: 'min', label: 'Refresh (min)' }
  ];

  return (
    <div className="fg-card p-5 space-y-5">
      <div className="flex items-center gap-2 text-base font-bold">
        <Crown className="w-5 h-5 text-fg-accent" />
        <span>{t('admin')}</span>
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition ${
              tab === item.id
                ? 'bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow-md'
                : 'border border-fg-border hover:bg-sky-500/10'
            }`}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'dataset' && (
        <div className="space-y-4">
          <div className="text-sm">
            <div className="font-semibold">Open-Meteo Forecast API + Flood API (GloFAS)</div>
            <div className="text-fg-muted mt-1">
              {t('updated')}: {updatedAt ? new Date(updatedAt).toLocaleString(locale) : '—'} ·{' '}
              {districts.length}/64 {t('districts')}
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onRefreshLive}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 text-white text-sm font-semibold"
            >
              {t('refresh')}
            </button>
            <button
              type="button"
              onClick={() => downloadJson('flood-guard-dataset.json', districts)}
              className="px-4 py-2 rounded-xl border border-fg-border text-sm font-semibold hover:bg-sky-500/10"
            >
              {t('export')} JSON
            </button>
            <button
              type="button"
              onClick={onClearHistory}
              className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-semibold"
            >
              {t('clear')} {t('history')}
            </button>
          </div>
        </div>
      )}

      {tab === 'system' && (
        <div className="space-y-4">
          <h4 className="font-semibold text-sm">{t('weights')}</h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
            {weightFields.map((f) => (
              <label key={f.key} className="text-xs text-fg-muted space-y-1 block">
                <span>{f.label}</span>
                <input
                  type="number"
                  step="0.1"
                  value={cfg[f.key]}
                  onChange={(e) => setCfg({ ...cfg, [f.key]: Number(e.target.value) })}
                  className="w-full rounded-xl bg-slate-950/30 border border-fg-border px-3 py-2 text-sm text-fg-text outline-none focus:ring-2 focus:ring-fg-accent"
                />
              </label>
            ))}
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleSaveCfg}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 text-white text-sm font-semibold"
            >
              <Save className="w-4 h-4" />
              {t('save')}
            </button>
            <button
              type="button"
              onClick={handleResetCfg}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-fg-border text-sm font-semibold hover:bg-sky-500/10"
            >
              <RotateCcw className="w-4 h-4" />
              {t('reset')}
            </button>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="space-y-4">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-fg-border text-fg-muted text-left">
                  <th className="py-2 px-3">{t('name')}</th>
                  <th className="py-2 px-3">{t('email')}</th>
                  <th className="py-2 px-3">{t('role')}</th>
                  <th className="py-2 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-fg-border/50">
                    <td className="py-2.5 px-3 font-medium">{u.name}</td>
                    <td className="py-2.5 px-3 text-fg-muted">{u.email}</td>
                    <td className="py-2.5 px-3">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sky-500/15 border border-fg-border">
                        {t(u.role === 'admin' ? 'adminrole' : u.role)}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      {u.id !== currentUser.id && (
                        <button
                          type="button"
                          onClick={() => handleDeleteUser(u.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-600/90 hover:bg-red-500 text-white text-xs font-semibold"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          {t('del')}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <form onSubmit={handleCreateUser} className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 pt-2">
            <input
              placeholder={t('name')}
              value={newUser.name}
              onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
              required
              className="rounded-xl bg-slate-950/30 border border-fg-border px-3 py-2 text-sm outline-none"
            />
            <input
              type="email"
              placeholder={t('email')}
              value={newUser.email}
              onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
              required
              className="rounded-xl bg-slate-950/30 border border-fg-border px-3 py-2 text-sm outline-none"
            />
            <input
              type="password"
              placeholder={t('password')}
              value={newUser.password}
              onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
              required
              className="rounded-xl bg-slate-950/30 border border-fg-border px-3 py-2 text-sm outline-none"
            />
            <select
              value={newUser.role}
              onChange={(e) => setNewUser({ ...newUser, role: e.target.value as Role })}
              className="rounded-xl bg-slate-950/30 border border-fg-border px-3 py-2 text-sm outline-none"
            >
              <option value="user" className="bg-slate-900">
                {t('user')}
              </option>
              <option value="authority" className="bg-slate-900">
                {t('authority')}
              </option>
              <option value="admin" className="bg-slate-900">
                {t('adminrole')}
              </option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 text-white text-sm font-semibold px-4 py-2"
            >
              <UserPlus className="w-4 h-4" />
              {t('add')}
            </button>
          </form>
        </div>
      )}

      {tab === 'langs' && (
        <div className="space-y-3 text-sm">
          <p className="text-fg-muted">
            Built-in: {Object.values(BUILTIN_LANG_NAMES).join(', ')}
          </p>
          <p className="text-fg-muted">
            Custom:{' '}
            {Object.keys(customLangs).length
              ? Object.entries(customLangs)
                  .map(([c, v]) => `${v.name} (${c})`)
                  .join(', ')
              : '—'}
          </p>
          <button
            type="button"
            onClick={() =>
              downloadJson('flood-guard-lang-template.json', {
                code: 'xx',
                name: 'Language name',
                t: LG.en
              })
            }
            className="px-4 py-2 rounded-xl border border-fg-border text-sm font-semibold hover:bg-sky-500/10"
          >
            {t('export')} template
          </button>
          <textarea
            rows={5}
            value={langJson}
            onChange={(e) => setLangJson(e.target.value)}
            placeholder='{"code":"ta","name":"Tamil","t":{...}}'
            className="w-full rounded-xl bg-slate-950/30 border border-fg-border p-3 font-mono text-xs outline-none"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleAddLang}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 text-white text-sm font-semibold"
            >
              {t('add')}
            </button>
            {Object.keys(customLangs).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => handleDeleteLang(code)}
                className="px-3 py-2 rounded-xl bg-red-600 text-white text-xs font-semibold"
              >
                {t('del')} {code}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
