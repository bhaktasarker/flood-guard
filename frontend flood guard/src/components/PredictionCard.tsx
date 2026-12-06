import { AlertTriangle, CloudRain, Droplets, MapPin, Megaphone, ShieldCheck, Star, Waves } from 'lucide-react';
import type { DistrictForecast } from '../types';
import { RiskGauge } from './RiskGauge';

interface PredictionCardProps {
  district: DistrictForecast;
  t: (k: string) => string;
  isPinned?: boolean;
  onTogglePin?: (districtName: string) => void;
}

export function PredictionCard({ district: d, t, isPinned, onTogglePin }: PredictionCardProps) {
  const weatherLabel =
    d.code >= 95
      ? t('storm')
      : [65, 67, 81, 82].includes(d.code)
        ? t('heavy')
        : d.code >= 51 && d.code <= 80
          ? t('rainy')
          : d.code <= 1
            ? t('sky')
            : t('cloudy');

  const rain3d = ((d.rd[7] || 0) + (d.rd[6] || 0) + (d.rd[5] || 0)).toFixed(1);
  const flowRatio = (d.ra[7] ?? 1).toFixed(2);

  const warnText = t(d.lvl === 'high' ? 'warnH' : d.lvl === 'medium' ? 'warnM' : 'warnL').replace(
    '{d}',
    d.n
  );

  const statusPillClass =
    d.lvl === 'high'
      ? 'bg-gradient-to-b from-red-500 to-red-700'
      : d.lvl === 'medium'
        ? 'bg-gradient-to-b from-amber-400 to-amber-600'
        : 'bg-gradient-to-b from-emerald-400 to-emerald-600';

  const bannerPrefixColor =
    d.lvl === 'high' ? 'text-amber-300' : d.lvl === 'medium' ? 'text-amber-400' : 'text-emerald-400';

  return (
    <div className="grid grid-cols-1 sm:grid-cols-[210px_1fr] gap-5 items-center">
      <div className="text-center flex flex-col items-center gap-3">
        <RiskGauge probability={d.p} level={d.lvl} label={t(d.lvl)} />
        <span
          className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-white text-xs font-bold shadow-md ${statusPillClass}`}
        >
          {d.lvl === 'low' ? <ShieldCheck className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
          {t(d.lvl === 'high' ? 'fw' : d.lvl === 'medium' ? 'fa' : 'sf')}
        </span>
      </div>

      <div className="sm:border-l sm:border-fg-border sm:pl-5 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-sky-500/15 text-fg-accent">
              <MapPin className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs text-fg-muted uppercase tracking-wider">{t('district')}</div>
              <div className="text-2xl font-extrabold leading-tight">{d.n}</div>
              <div className="text-xs text-fg-muted">{d.division} Division</div>
            </div>
          </div>
          {onTogglePin && (
            <button
              type="button"
              onClick={() => onTogglePin(d.n)}
              title={isPinned ? 'Remove from Watchlist' : 'Pin to Watchlist'}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                isPinned
                  ? 'bg-amber-500/20 border-amber-400/50 text-amber-300'
                  : 'border-fg-border text-fg-muted hover:text-fg-accent hover:bg-sky-500/10'
              }`}
            >
              <Star className={`w-3.5 h-3.5 ${isPinned ? 'fill-amber-400 text-amber-400' : ''}`} />
              <span>{isPinned ? 'Pinned' : 'Pin'}</span>
            </button>
          )}
        </div>

        <hr className="border-fg-border" />

        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-sky-500/15 text-fg-accent">
            <CloudRain className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-fg-muted uppercase tracking-wider">{t('weather')}</div>
            <div className="text-sm font-semibold text-sky-400">{weatherLabel}</div>
            <div className="text-2xl font-extrabold">{d.temp}°C</div>
          </div>
        </div>

        <div className="flex items-start gap-3 p-3 rounded-xl bg-blue-600/20 border border-fg-border text-sm">
          <Megaphone className="w-5 h-5 text-fg-accent shrink-0 mt-0.5" />
          <div>
            <b className={bannerPrefixColor}>
              {t(d.lvl === 'high' ? 'ewT' : d.lvl === 'medium' ? 'alT' : 'okT')}{' '}
            </b>
            <span>{warnText}</span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-1 text-xs">
          <div className="rounded-lg bg-sky-500/10 border border-fg-border px-2.5 py-2">
            <div className="text-fg-muted flex items-center gap-1">
              <Droplets className="w-3.5 h-3.5 text-sky-400" />
              {t('hum')}
            </div>
            <div className="font-bold text-sm mt-0.5">{d.hum}%</div>
          </div>
          <div className="rounded-lg bg-sky-500/10 border border-fg-border px-2.5 py-2">
            <div className="text-fg-muted">{t('rain3')}</div>
            <div className="font-bold text-sm mt-0.5">{rain3d} mm</div>
          </div>
          <div className="rounded-lg bg-sky-500/10 border border-fg-border px-2.5 py-2">
            <div className="text-fg-muted flex items-center gap-1">
              <Waves className="w-3.5 h-3.5 text-sky-400" />
              Flow
            </div>
            <div className="font-bold text-sm mt-0.5">{flowRatio}×</div>
          </div>
        </div>
      </div>
    </div>
  );
}
