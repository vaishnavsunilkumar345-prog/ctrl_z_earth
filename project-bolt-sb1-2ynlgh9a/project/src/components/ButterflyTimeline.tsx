import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, GitBranch, Sparkles } from 'lucide-react';
import ButterflyStepVisual from '@/components/ButterflyStepVisual';
import {
  getButterflyTimeline,
  getCombinedButterflyTimeline,
  type Invention,
  type TimelineStatus,
} from '@/data/inventions';

interface ButterflyTimelineProps {
  undoneInventions: Invention[];
  playKey: number;
}

const STATUS_STYLES: Record<
  TimelineStatus,
  { label: string; badge: string; dot: string }
> = {
  rewritten: {
    label: 'REWRITTEN',
    badge:
      'border-rose-400/40 bg-rose-500/15 text-rose-300 shadow-[0_0_12px_rgba(244,63,94,0.22)]',
    dot: 'bg-rose-400 shadow-[0_0_10px_rgba(244,63,94,0.85)]',
  },
  adapted: {
    label: 'ADAPTED',
    badge:
      'border-cyan-400/40 bg-cyan-500/15 text-cyan-200 shadow-[0_0_12px_rgba(34,211,238,0.2)]',
    dot: 'bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.85)]',
  },
  unaffected: {
    label: 'UNAFFECTED BRANCH',
    badge: 'border-slate-500/40 bg-slate-700/35 text-slate-300',
    dot: 'bg-slate-400 shadow-[0_0_8px_rgba(148,163,184,0.6)]',
  },
};

export default function ButterflyTimeline({
  undoneInventions,
  playKey,
}: ButterflyTimelineProps) {
  const isMulti = undoneInventions.length >= 2;
  const [mode, setMode] = useState<'combined' | string>(
    isMulti ? 'combined' : (undoneInventions[0]?.id ?? 'combined')
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rafScrollRef = useRef<number | null>(null);
  const dragState = useRef<{ down: boolean; startX: number; scrollLeft: number; moved: boolean }>({
    down: false,
    startX: 0,
    scrollLeft: 0,
    moved: false,
  });

  useEffect(() => {
    setMode(undoneInventions.length >= 2 ? 'combined' : (undoneInventions[0]?.id ?? 'combined'));
  }, [undoneInventions]);

  const activeInvention =
    undoneInventions.find((inv) => inv.id === mode) ?? undoneInventions[0];
  const showCombined = isMulti && mode === 'combined';

  const steps = useMemo(() => {
    if (!activeInvention) return [];
    if (showCombined) {
      return getCombinedButterflyTimeline(undoneInventions);
    }
    return getButterflyTimeline(activeInvention).map((s) => ({
      ...s,
      sourceTitle: activeInvention.title,
      sourceId: activeInvention.id,
      sourceDomain: activeInvention.domain,
    }));
  }, [activeInvention, showCombined, undoneInventions]);

  // Reset to the first event when modal opens or mode changes
  useEffect(() => {
    activeIndexRef.current = 0;
    setActiveIndex(0);
    if (trackRef.current) {
      trackRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    }
  }, [playKey, mode]);

  useEffect(() => {
    return () => {
      if (rafScrollRef.current !== null) cancelAnimationFrame(rafScrollRef.current);
    };
  }, []);

  const jumpToStep = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(steps.length - 1, index));
      activeIndexRef.current = clamped;
      setActiveIndex(clamped);
      const el = cardRefs.current[clamped];
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    },
    [steps.length]
  );

  const handleTrackScroll = () => {
    if (rafScrollRef.current !== null) return;
    rafScrollRef.current = requestAnimationFrame(() => {
      rafScrollRef.current = null;
      const track = trackRef.current;
      if (!track || steps.length <= 1) return;
      const maxScroll = track.scrollWidth - track.clientWidth;
      if (maxScroll <= 0) return;
      const ratio = Math.max(0, Math.min(1, track.scrollLeft / maxScroll));
      const idx = Math.round(ratio * (steps.length - 1));
      if (idx !== activeIndexRef.current) {
        activeIndexRef.current = idx;
        setActiveIndex(idx);
      }
    });
  };

  if (undoneInventions.length === 0) return null;

  const progressPct =
    steps.length > 1 ? (activeIndex / (steps.length - 1)) * 100 : 100;

  return (
    <section className="space-y-5">
      {/* Top Controls & Multi-Undo Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-bold tracking-widest text-cyan-300">
            <GitBranch className="h-4 w-4 text-cyan-400" />
            SCROLL-LINE CHAIN REACTION
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            Scroll forward or drag the timeline track to reveal each ripple toward 2026 (
            <span className="font-mono tabular-nums text-cyan-300">
              {activeIndex + 1}/{steps.length}
            </span>{' '}
            revealed).
          </p>
        </div>

        {isMulti && (
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setMode('combined')}
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition-all duration-200 active:scale-95 ${
                mode === 'combined'
                  ? 'border-indigo-400/60 bg-indigo-500/20 text-indigo-200 shadow-[0_0_12px_rgba(129,140,248,0.25)]'
                  : 'border-white/10 bg-white/5 text-slate-400 hover:border-white/20 hover:text-slate-200'
              }`}
            >
              <Sparkles className="h-3 w-3" />
              Combined Convergence
            </button>
            {undoneInventions.map((inv) => (
              <button
                key={inv.id}
                type="button"
                onClick={() => setMode(inv.id)}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all duration-200 active:scale-95 ${
                  mode === inv.id
                    ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-200'
                    : 'border-white/10 bg-white/5 text-slate-400 hover:border-white/20 hover:text-slate-200'
                }`}
              >
                {inv.title}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Interactive Glowing Scroll-Line Bar */}
      <div className="rounded-xl border border-white/10 bg-slate-900/60 px-4 py-3.5 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => jumpToStep(activeIndex - 1)}
            disabled={activeIndex === 0}
            className="shrink-0 rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 transition-all duration-150 hover:border-cyan-400/40 hover:text-cyan-200 active:scale-90 disabled:cursor-not-allowed disabled:opacity-35"
            aria-label="Previous timeline event"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div
            className="relative flex-1 cursor-pointer py-2"
            onClick={(e) => {
              if (steps.length <= 1) return;
              const rect = e.currentTarget.getBoundingClientRect();
              const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
              jumpToStep(Math.round(ratio * (steps.length - 1)));
            }}
          >
            {/* Base track */}
            <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              {/* Filled progress gradient */}
              <div
                className="relative h-full rounded-full bg-gradient-to-r from-rose-400 via-cyan-400 to-indigo-400 transition-[width] duration-300 ease-out"
                style={{ width: `${Math.max(4, progressPct)}%` }}
              >
                <div className="animate-butterfly-flow-x h-full w-1/3 bg-gradient-to-r from-transparent via-white/80 to-transparent" />
              </div>
            </div>

            {/* Milestone dots */}
            <div className="pointer-events-none absolute inset-x-0 top-1/2 flex -translate-y-1/2 justify-between">
              {steps.map((step, idx) => {
                const reached = idx <= activeIndex;
                const isCurrent = idx === activeIndex;
                return (
                  <button
                    key={`${step.sourceId}-dot-${idx}`}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      jumpToStep(idx);
                    }}
                    title={`${step.era}: ${step.title}`}
                    className={`pointer-events-auto relative h-3.5 w-3.5 rounded-full border transition-all duration-300 ${
                      isCurrent
                        ? 'scale-125 border-white bg-cyan-300 shadow-[0_0_14px_rgba(34,211,238,0.95)]'
                        : reached
                          ? 'border-cyan-300/70 bg-cyan-400/90 hover:scale-110'
                          : 'border-slate-600 bg-slate-900 hover:scale-110 hover:border-slate-400'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => jumpToStep(activeIndex + 1)}
            disabled={activeIndex >= steps.length - 1}
            className="shrink-0 rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 transition-all duration-150 hover:border-cyan-400/40 hover:text-cyan-200 active:scale-90 disabled:cursor-not-allowed disabled:opacity-35"
            aria-label="Next timeline event"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Horizontal Scrollable Event Cards along the Timeline */}
      <div
        ref={trackRef}
        onScroll={handleTrackScroll}
        onPointerDown={(e) => {
          if (!trackRef.current) return;
          dragState.current = {
            down: true,
            startX: e.clientX,
            scrollLeft: trackRef.current.scrollLeft,
            moved: false,
          };
        }}
        onPointerMove={(e) => {
          if (!dragState.current.down || !trackRef.current) return;
          const dx = e.clientX - dragState.current.startX;
          if (Math.abs(dx) > 4) dragState.current.moved = true;
          trackRef.current.scrollLeft = dragState.current.scrollLeft - dx;
        }}
        onPointerUp={() => {
          dragState.current.down = false;
        }}
        onPointerLeave={() => {
          dragState.current.down = false;
        }}
        onWheel={(e) => {
          if (trackRef.current && Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
            e.preventDefault();
            trackRef.current.scrollLeft += e.deltaY * 1.15;
          }
        }}
        className="glass-scroll flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 pt-1 select-none"
      >
        {steps.map((step, idx) => {
          const st = STATUS_STYLES[step.status];
          const reached = idx <= activeIndex;
          const isCurrent = idx === activeIndex;
          const isConvergence = step.sourceId === 'convergence';

          return (
            <div
              key={`${step.sourceId}-${idx}`}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              onClick={() => {
                if (!dragState.current.moved) jumpToStep(idx);
              }}
              className={`w-[280px] shrink-0 cursor-pointer snap-center rounded-xl border p-4 backdrop-blur-sm transition-all duration-400 ease-out will-change-transform sm:w-[310px] ${
                isConvergence
                  ? 'border-indigo-400/50 bg-gradient-to-br from-indigo-950/55 via-slate-900/75 to-cyan-950/35 shadow-[0_0_24px_rgba(129,140,248,0.2)]'
                  : isCurrent
                    ? 'border-cyan-400/55 bg-gradient-to-br from-slate-900/85 via-slate-900/70 to-indigo-950/35 shadow-[0_0_22px_rgba(34,211,238,0.18)]'
                    : 'border-white/10 bg-gradient-to-br from-slate-900/70 via-slate-900/55 to-indigo-950/20'
              } ${
                reached
                  ? 'translate-y-0 scale-100 opacity-100'
                  : 'translate-y-1 scale-[0.97] opacity-40 hover:opacity-70'
              }`}
            >
              <ButterflyStepVisual
                domain={step.sourceDomain}
                status={step.status}
                stepIndex={idx}
                active={reached}
              />

              <div className="mb-2.5 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 font-mono text-[10px] font-bold text-slate-200">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${st.dot} ${
                      isCurrent ? 'animate-pulse' : ''
                    }`}
                  />
                  {step.era}
                </span>
                <span className="font-mono text-[10px] tabular-nums text-slate-500">
                  #{idx + 1}
                </span>
              </div>

              <div className="mb-2 flex flex-wrap items-center gap-1.5">
                <span
                  className={`inline-block rounded-full border px-2 py-0.5 text-[9px] font-bold tracking-wider ${st.badge}`}
                >
                  {st.label}
                </span>
                {isConvergence ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-indigo-400/50 bg-indigo-500/20 px-2 py-0.5 text-[9px] font-bold tracking-wider text-indigo-200">
                    <Sparkles className="h-2.5 w-2.5" />
                    Multi-Undo Convergence
                  </span>
                ) : (
                  showCombined && (
                    <span className="rounded-full bg-white/5 px-2 py-0.5 text-[9px] font-medium text-slate-400">
                      {step.sourceTitle}
                    </span>
                  )
                )}
              </div>

              <h4 className="text-sm font-bold leading-snug text-slate-100">
                {step.title}
              </h4>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                {step.impact}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
