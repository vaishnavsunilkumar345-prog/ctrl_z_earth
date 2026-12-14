import { useEffect, useId, useState } from 'react';
import { Shield, Shuffle, X } from 'lucide-react';
import { METRIC_LABELS, sumDeltas, type Invention, type StatsDelta } from '@/data/inventions';
import { useAnimatedMount } from '@/hooks/useAnimatedMount';

interface ImpactReportModalProps {
  open: boolean;
  undoneInventions: Invention[];
  isRandomized?: boolean;
  onRandomize?: () => void;
  onClose: () => void;
}

const ANIMATION_MS = 950;
const EASE = (t: number) => 1 - Math.pow(1 - t, 3);

function useAnimatedReveal(target: number, playKey: number) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (target === 0) {
      setValue(0);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min((now - start) / ANIMATION_MS, 1);
      setValue(target * EASE(t));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, playKey]);

  return value;
}

function DonutStatCard({
  label,
  value,
  playKey,
  delayMs,
  index,
}: {
  label: string;
  value: number;
  playKey: number;
  delayMs: number;
  index: number;
}) {
  const uid = useId().replace(/:/g, '');
  const [delayed, setDelayed] = useState(false);

  useEffect(() => {
    setDelayed(false);
    const t = window.setTimeout(() => setDelayed(true), delayMs);
    return () => window.clearTimeout(t);
  }, [delayMs, playKey]);

  const animated = useAnimatedReveal(delayed ? value : 0, playKey);
  const shown = delayed ? animated : 0;
  const pct = Math.min(Math.abs(shown), 100);
  const rounded = Math.round(shown);

  const size = 96;
  const stroke = 8;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - pct / 100);

  const isZero = value === 0;
  const positive = value > 0;
  const gradId = `donut-grad-${uid}`;

  return (
    <div
      style={{ animationDelay: `${index * 45}ms` }}
      className="animate-fade-up flex flex-col items-center rounded-xl border border-white/10 bg-slate-900/60 px-3 py-4 text-center transition-all duration-200 hover:-translate-y-0.5 hover:border-white/25 hover:bg-slate-900/80"
    >
      <div className="relative flex h-24 w-24 items-center justify-center">
        <svg width={size} height={size} className="-rotate-90">
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
              {positive ? (
                <>
                  <stop offset="0%" stopColor="#38bdf8" />
                  <stop offset="100%" stopColor="#34d399" />
                </>
              ) : (
                <>
                  <stop offset="0%" stopColor="#818cf8" />
                  <stop offset="100%" stopColor="#fb7185" />
                </>
              )}
            </linearGradient>
          </defs>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(148, 163, 184, 0.14)"
            strokeWidth={stroke}
          />
          {!isZero && (
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={`url(#${gradId})`}
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              style={{
                filter: positive
                  ? 'drop-shadow(0 0 6px rgba(56, 189, 248, 0.35))'
                  : 'drop-shadow(0 0 6px rgba(251, 113, 133, 0.35))',
              }}
            />
          )}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className={`font-mono text-sm font-bold tabular-nums ${
              isZero ? 'text-slate-400' : positive ? 'text-emerald-300' : 'text-rose-300'
            }`}
          >
            {isZero ? '0%' : `${rounded > 0 ? '+' : ''}${rounded}%`}
          </span>
          <span className="text-[9px] uppercase tracking-wider text-slate-500">
            {isZero ? 'Stable' : positive ? 'Gain' : 'Drop'}
          </span>
        </div>
      </div>
      <p className="mt-2.5 text-xs font-medium leading-snug text-slate-300">{label}</p>
    </div>
  );
}

export default function ImpactReportModal({
  open,
  undoneInventions,
  isRandomized = false,
  onRandomize,
  onClose,
}: ImpactReportModalProps) {
  const { rendered, closing } = useAnimatedMount(open, 210);
  const [playKey, setPlayKey] = useState(0);

  useEffect(() => {
    if (open) setPlayKey((k) => k + 1);
  }, [open, undoneInventions]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!rendered) return null;

  const totals: StatsDelta = sumDeltas(undoneInventions);

  const untouched = undoneInventions.reduce<string[]>((acc, inv) => {
    for (const field of inv.unaffected) {
      if (!acc.some((f) => f.toLowerCase() === field.toLowerCase())) acc.push(field);
    }
    return acc;
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8">
      <div
        className={`absolute inset-0 bg-black/70 backdrop-blur-sm ${
          closing ? 'animate-backdrop-out' : 'animate-backdrop-in'
        }`}
        onClick={onClose}
        aria-hidden
      />
      <div
        className={`relative flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-slate-950/90 shadow-[0_24px_80px_rgba(0,0,0,0.8)] backdrop-blur-xl ${
          closing ? 'animate-modal-out pointer-events-none' : 'animate-modal-in'
        }`}
      >
        {/* Header */}
        <div className="border-b border-white/10 px-6 py-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl font-bold text-slate-50 sm:text-2xl">
                  2026 Alternate World Report
                </h2>
                {isRandomized && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-200 ring-1 ring-indigo-400/40">
                    <Shuffle className="h-3 w-3" />
                    Randomly Undone
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-slate-400">
                {isRandomized
                  ? `Randomly removed ${undoneInventions.length} ${undoneInventions.length === 1 ? 'invention' : 'inventions'} from history: ${undoneInventions.map((i) => i.title).join(', ')}.`
                  : 'Simulated civilization outcomes with selected inventions removed from history.'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {onRandomize && (
                <button
                  onClick={onRandomize}
                  className="flex items-center gap-1.5 rounded-lg border border-indigo-400/40 bg-indigo-500/15 px-3 py-2 text-xs font-semibold text-indigo-200 transition-all duration-200 hover:bg-indigo-500/25 hover:text-white active:scale-95"
                  title="Randomly undo another set of inventions"
                >
                  <Shuffle className="h-3.5 w-3.5" />
                  <span>Randomize Again</span>
                </button>
              )}
              <button
                onClick={onClose}
                className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-400 transition-all duration-150 hover:bg-white/10 hover:text-slate-100 active:scale-90"
                aria-label="Close report"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {undoneInventions.map((inv) => (
              <span
                key={inv.id}
                className="rounded-full bg-rose-500/15 px-3 py-1 text-xs font-semibold text-rose-300 ring-1 ring-rose-400/40"
              >
                Without {inv.title}
              </span>
            ))}
          </div>
        </div>

        {/* Body */}
        <div className="glass-scroll flex-1 space-y-8 overflow-y-auto px-6 py-6">
          {/* Section A — animated space-themed donut bar chart */}
          <section>
            <h3 className="text-sm font-bold tracking-widest text-cyan-300">
              SECTION A — 2026 GLOBAL IMPACT STATS DELTA
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-4 text-[11px] text-slate-400">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-gradient-to-r from-indigo-400 to-rose-400" />
                Negative impact
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-gradient-to-r from-sky-400 to-emerald-400" />
                Positive impact
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-slate-600" />
                0% Baseline
              </span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {METRIC_LABELS.map(({ key, label }, i) => (
                <DonutStatCard
                  key={`${key}-${playKey}`}
                  label={label}
                  value={totals[key]}
                  playKey={playKey}
                  delayMs={i * 75}
                  index={i}
                />
              ))}
            </div>
          </section>

          {/* Section B — replacements & trade-offs */}
          <section>
            <h3 className="text-sm font-bold tracking-widest text-cyan-300">
              SECTION B — REPLACEMENTS &amp; SOCIETAL TRADE-OFFS
            </h3>
            <div className="mt-4 space-y-4">
              {undoneInventions.map((inv, idx) => (
                <div
                  key={inv.id}
                  style={{ animationDelay: `${120 + idx * 60}ms` }}
                  className="animate-fade-up rounded-xl border border-white/10 bg-white/5 px-5 py-4 transition-colors duration-200 hover:border-white/20"
                >
                  <p className="text-sm font-bold text-slate-100">{inv.title}</p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-lg border border-cyan-400/20 bg-cyan-500/5 px-3.5 py-3">
                      <p className="text-[11px] font-bold tracking-wider text-cyan-300">
                        WHAT REPLACED IT
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-300">
                        {inv.replacement}
                      </p>
                    </div>
                    <div className="rounded-lg border border-amber-400/20 bg-amber-500/5 px-3.5 py-3">
                      <p className="text-[11px] font-bold tracking-wider text-amber-300">
                        2026 SOCIETAL TRADE-OFF
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-300">
                        <span className="font-semibold text-emerald-300">Upside:</span>{' '}
                        {inv.tradeOffPositive}
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                        <span className="font-semibold text-rose-300">Downside:</span>{' '}
                        {inv.tradeOffNegative}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Section C — unaffected domains */}
          <section>
            <h3 className="text-sm font-bold tracking-widest text-cyan-300">
              SECTION C — UNAFFECTED DOMAINS
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Fields that remained completely untouched despite the undone inventions.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {untouched.map((field) => (
                <span
                  key={field}
                  className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-200 transition-colors hover:border-emerald-400/45 hover:bg-emerald-500/15"
                >
                  <Shield className="h-3 w-3" />
                  {field}
                </span>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
