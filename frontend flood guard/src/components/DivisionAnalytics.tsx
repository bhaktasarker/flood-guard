import { BarChart3, Droplets, Flame, Thermometer, Waves } from 'lucide-react';
import type { AnalyticsSummary, DistrictForecast } from '../types';

interface DivisionAnalyticsProps {
  analytics: AnalyticsSummary | null;
  districts: DistrictForecast[];
  onSelectDistrictByName: (name: string) => void;
}

export function DivisionAnalytics({
  analytics,
  districts,
  onSelectDistrictByName
}: DivisionAnalyticsProps) {
  if (!analytics) return null;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[1.3fr_1fr] gap-4">
      {/* Division-level Risk Breakdown */}
      <div className="fg-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-bold text-sm">
            <BarChart3 className="w-4 h-4 text-fg-accent" />
            <span>Division-Wise Risk Distribution (8 Divisions)</span>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-fg-muted">
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-red-500" /> High
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-400" /> Med
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-blue-500" /> Low
            </span>
          </div>
        </div>

        <div className="space-y-2.5">
          {analytics.divisions.map((div) => {
            const highPct = (div.high / div.total) * 100;
            const medPct = (div.medium / div.total) * 100;
            const lowPct = (div.low / div.total) * 100;
            return (
              <div key={div.division} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold">
                    {div.division}{' '}
                    <span className="text-fg-muted font-normal">({div.total} districts)</span>
                  </span>
                  <span className="font-mono font-bold text-fg-accent">{div.avgProbability}% avg</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-950/40 overflow-hidden flex border border-fg-border/40">
                  {highPct > 0 && (
                    <div
                      style={{ width: `${highPct}%` }}
                      className="bg-red-500 transition-all duration-500"
                      title={`High: ${div.high}`}
                    />
                  )}
                  {medPct > 0 && (
                    <div
                      style={{ width: `${medPct}%` }}
                      className="bg-amber-400 transition-all duration-500"
                      title={`Medium: ${div.medium}`}
                    />
                  )}
                  {lowPct > 0 && (
                    <div
                      style={{ width: `${lowPct}%` }}
                      className="bg-blue-500 transition-all duration-500"
                      title={`Low: ${div.low}`}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* National Telemetry & Top 5 Riskiest Districts */}
      <div className="fg-card p-5 space-y-4">
        <div className="flex items-center gap-2 font-bold text-sm">
          <Flame className="w-4 h-4 text-amber-400" />
          <span>National Telemetry &amp; Top Risk Watch</span>
        </div>

        <div className="grid grid-cols-3 gap-2.5 text-xs">
          <div className="rounded-xl bg-sky-500/10 border border-fg-border p-3">
            <div className="text-fg-muted flex items-center gap-1">
              <Thermometer className="w-3.5 h-3.5 text-amber-400" /> Avg Temp
            </div>
            <div className="text-lg font-extrabold mt-1">{analytics.avgTemp}°C</div>
          </div>
          <div className="rounded-xl bg-sky-500/10 border border-fg-border p-3">
            <div className="text-fg-muted flex items-center gap-1">
              <Droplets className="w-3.5 h-3.5 text-sky-400" /> Avg Rain
            </div>
            <div className="text-lg font-extrabold mt-1">{analytics.avgRain} mm</div>
          </div>
          <div className="rounded-xl bg-sky-500/10 border border-fg-border p-3">
            <div className="text-fg-muted flex items-center gap-1">
              <Waves className="w-3.5 h-3.5 text-emerald-400" /> Peak Flow
            </div>
            <div className="text-lg font-extrabold mt-1">{analytics.peakFlowRatio}×</div>
            <div className="text-[10px] text-fg-muted truncate">{analytics.peakFlowDistrict}</div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-xs font-semibold text-fg-muted uppercase tracking-wider">
            Highest Risk Districts Now
          </div>
          {analytics.topRisk.map((item, idx) => {
            const badgeCls =
              item.level === 'high'
                ? 'bg-red-500/20 text-red-300 border-red-500/40'
                : item.level === 'medium'
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  : 'bg-blue-500/20 text-blue-300 border-blue-500/40';
            const exists = districts.some((d) => d.n === item.district);
            return (
              <button
                key={item.district}
                type="button"
                disabled={!exists}
                onClick={() => onSelectDistrictByName(item.district)}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-slate-950/25 border border-fg-border/50 hover:bg-sky-500/15 transition text-xs text-left"
              >
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-fg-muted w-4">#{idx + 1}</span>
                  <div>
                    <span className="font-bold">{item.district}</span>
                    <span className="text-fg-muted ml-1.5">· {item.division}</span>
                  </div>
                </div>
                <span className={`px-2 py-0.5 rounded-full border font-bold ${badgeCls}`}>
                  {item.probability}%
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
