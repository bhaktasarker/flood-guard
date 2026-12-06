import { useState } from 'react';
import { Megaphone, Plus, Trash2, X } from 'lucide-react';
import type { DistrictForecast, OfficialAdvisory, RiskLevel } from '../types';

interface AdvisoriesFeedProps {
  advisories: OfficialAdvisory[];
  districts: DistrictForecast[];
  canPublish: boolean;
  locale: string;
  onPublish: (payload: {
    district: string;
    severity: RiskLevel;
    title: string;
    message: string;
  }) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

export function AdvisoriesFeed({
  advisories,
  districts,
  canPublish,
  locale,
  onPublish,
  onDelete
}: AdvisoriesFeedProps) {
  const [openForm, setOpenForm] = useState(false);
  const [district, setDistrict] = useState(districts[0]?.n || 'Dhaka');
  const [severity, setSeverity] = useState<RiskLevel>('medium');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;
    setSubmitting(true);
    try {
      await onPublish({ district, severity, title, message });
      setTitle('');
      setMessage('');
      setOpenForm(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fg-card p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-bold text-sm">
          <Megaphone className="w-4 h-4 text-fg-accent" />
          <span>Official Flood Advisories &amp; Bulletins</span>
          <span className="px-2 py-0.5 rounded-full text-[11px] bg-sky-500/15 text-fg-accent border border-fg-border">
            {advisories.length}
          </span>
        </div>
        {canPublish && (
          <button
            type="button"
            onClick={() => setOpenForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 text-white text-xs font-semibold shadow-md"
          >
            {openForm ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            {openForm ? 'Cancel' : 'Publish Advisory'}
          </button>
        )}
      </div>

      {openForm && canPublish && (
        <form
          onSubmit={handleSubmit}
          className="p-4 rounded-xl bg-slate-950/30 border border-fg-border space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="rounded-xl bg-slate-950/40 border border-fg-border px-3 py-2 text-xs outline-none"
            >
              {districts.map((d) => (
                <option key={d.n} value={d.n} className="bg-slate-900">
                  {d.n}
                </option>
              ))}
            </select>
            <select
              value={severity}
              onChange={(e) => setSeverity(e.target.value as RiskLevel)}
              className="rounded-xl bg-slate-950/40 border border-fg-border px-3 py-2 text-xs outline-none"
            >
              <option value="high" className="bg-slate-900">
                High Severity
              </option>
              <option value="medium" className="bg-slate-900">
                Medium Severity
              </option>
              <option value="low" className="bg-slate-900">
                Low / Info
              </option>
            </select>
            <input
              placeholder="Bulletin headline..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="rounded-xl bg-slate-950/40 border border-fg-border px-3 py-2 text-xs outline-none"
            />
          </div>
          <textarea
            rows={2}
            placeholder="Write official guidance for local responders & citizens..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
            className="w-full rounded-xl bg-slate-950/40 border border-fg-border px-3 py-2 text-xs outline-none"
          />
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
          >
            {submitting ? 'Publishing...' : 'Post Bulletin'}
          </button>
        </form>
      )}

      {advisories.length === 0 ? (
        <p className="text-xs text-fg-muted py-3">No official bulletins posted yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {advisories.slice(0, 6).map((adv) => {
            const borderCls =
              adv.severity === 'high'
                ? 'border-l-4 border-l-red-500'
                : adv.severity === 'medium'
                  ? 'border-l-4 border-l-amber-400'
                  : 'border-l-4 border-l-blue-500';
            const pillCls =
              adv.severity === 'high'
                ? 'bg-red-500/20 text-red-300'
                : adv.severity === 'medium'
                  ? 'bg-amber-500/20 text-amber-300'
                  : 'bg-blue-500/20 text-blue-300';
            return (
              <div
                key={adv.id}
                className={`p-3.5 rounded-xl bg-slate-950/25 border border-fg-border/60 space-y-1.5 ${borderCls}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-xs">{adv.district}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${pillCls}`}>
                      {adv.severity}
                    </span>
                  </div>
                  {canPublish && (
                    <button
                      type="button"
                      onClick={() => onDelete(adv.id)}
                      title="Delete advisory"
                      className="text-fg-muted hover:text-red-400 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <div className="text-sm font-semibold">{adv.title}</div>
                <p className="text-xs text-fg-muted leading-relaxed">{adv.message}</p>
                <div className="text-[10px] text-fg-muted pt-1 flex items-center justify-between">
                  <span>By {adv.author_name}</span>
                  <span>{new Date(adv.created_at).toLocaleString(locale)}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
