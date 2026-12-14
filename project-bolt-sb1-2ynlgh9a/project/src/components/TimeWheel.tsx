import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { Era, Invention } from '@/data/inventions';
import InventionImage from '@/components/InventionImage';
import GlassSurface from '@/components/GlassSurface';

interface TimeWheelProps {
  inventions: Invention[];
  selectedId: string | null;
  undoneIds: Set<string>;
  activeEra: Era | 'All';
  onSelect: (invention: Invention) => void;
}

const ITEM_HEIGHT = 68; // px per wheel slot

function TimeWheel({
  inventions,
  selectedId,
  undoneIds,
  activeEra,
  onSelect,
}: TimeWheelProps) {
  const wheelRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [centeredIdx, setCenteredIdx] = useState(0);
  const centeredIdxRef = useRef(0);
  const isProgrammaticScroll = useRef(false);
  const programmaticTimer = useRef<number | null>(null);
  const settleTimer = useRef<number | null>(null);
  const rafScrollRef = useRef<number | null>(null);

  const sorted = useMemo(
    () => [...inventions].sort((a, b) => a.year - b.year),
    [inventions]
  );

  const selectedIndex = useMemo(() => {
    if (!selectedId) return -1;
    return sorted.findIndex((inv) => inv.id === selectedId);
  }, [sorted, selectedId]);

  // Update 3D rotary drum transforms directly in DOM without React re-renders
  const updateDrumVisuals = useCallback(() => {
    const container = wheelRef.current;
    if (!container) return;
    const top = container.scrollTop;

    for (let idx = 0; idx < sorted.length; idx++) {
      const el = itemRefs.current[idx];
      if (!el) continue;
      const dist = (idx * ITEM_HEIGHT - top) / ITEM_HEIGHT;
      const absDist = Math.abs(dist);
      const scale = Math.max(0.84, 1 - absDist * 0.08);
      const opacity = Math.max(0.24, 1 - absDist * 0.34);
      const shiftX = -Math.min(absDist * absDist, 3) * 3.5;
      const tiltX = Math.max(-24, Math.min(24, dist * 9));

      el.style.transform = `perspective(520px) translate3d(${shiftX.toFixed(1)}px, 0, 0) rotateX(${tiltX.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
      el.style.opacity = opacity.toFixed(3);
    }

    const idx = Math.max(
      0,
      Math.min(sorted.length - 1, Math.round(top / ITEM_HEIGHT))
    );
    if (idx !== centeredIdxRef.current) {
      centeredIdxRef.current = idx;
      setCenteredIdx(idx);
    }
  }, [sorted.length]);

  // Smoothly scroll wheel to an index
  const scrollToIndex = useCallback(
    (idx: number, smooth = true) => {
      const container = wheelRef.current;
      if (!container || sorted.length === 0) return;
      const clamped = Math.max(0, Math.min(sorted.length - 1, idx));
      isProgrammaticScroll.current = true;
      if (programmaticTimer.current) window.clearTimeout(programmaticTimer.current);

      container.scrollTo({
        top: clamped * ITEM_HEIGHT,
        behavior: smooth ? 'smooth' : 'auto',
      });
      centeredIdxRef.current = clamped;
      setCenteredIdx(clamped);

      if (!smooth) {
        requestAnimationFrame(updateDrumVisuals);
      }

      programmaticTimer.current = window.setTimeout(() => {
        isProgrammaticScroll.current = false;
      }, smooth ? 460 : 40);
    },
    [sorted.length, updateDrumVisuals]
  );

  // Sync wheel when selection changes externally (globe click, search, era change)
  useEffect(() => {
    if (selectedIndex >= 0) {
      scrollToIndex(selectedIndex, true);
    } else {
      scrollToIndex(0, false);
    }
  }, [selectedIndex, activeEra, scrollToIndex]);

  // Initial visual layout
  useEffect(() => {
    requestAnimationFrame(updateDrumVisuals);
  }, [sorted, updateDrumVisuals]);

  const handleScroll = () => {
    if (rafScrollRef.current === null) {
      rafScrollRef.current = requestAnimationFrame(() => {
        rafScrollRef.current = null;
        updateDrumVisuals();
      });
    }

    if (isProgrammaticScroll.current) return;

    const container = wheelRef.current;
    if (!container || sorted.length === 0) return;

    // After user finishes spinning freely, smoothly snap & select centered invention
    if (settleTimer.current) window.clearTimeout(settleTimer.current);
    settleTimer.current = window.setTimeout(() => {
      const idx = Math.max(
        0,
        Math.min(sorted.length - 1, Math.round(container.scrollTop / ITEM_HEIGHT))
      );
      if (Math.abs(container.scrollTop - idx * ITEM_HEIGHT) > 2) {
        scrollToIndex(idx, true);
      }
      const target = sorted[idx];
      if (target && target.id !== selectedId) {
        onSelect(target);
      }
    }, 180);
  };

  useEffect(() => {
    return () => {
      if (settleTimer.current) window.clearTimeout(settleTimer.current);
      if (programmaticTimer.current) window.clearTimeout(programmaticTimer.current);
      if (rafScrollRef.current !== null) cancelAnimationFrame(rafScrollRef.current);
    };
  }, []);

  const step = (dir: -1 | 1) => {
    if (sorted.length === 0) return;
    const base = selectedIndex >= 0 ? selectedIndex : centeredIdx;
    const nextIdx = Math.max(0, Math.min(sorted.length - 1, base + dir));
    scrollToIndex(nextIdx, true);
    onSelect(sorted[nextIdx]);
  };

  if (sorted.length === 0) return null;

  const activeItem = sorted[centeredIdx] ?? sorted[0];
  const activeIsUndone = activeItem ? undoneIds.has(activeItem.id) : false;

  return (
    <aside className="fixed right-6 top-40 z-30 hidden w-80 md:block animate-fade-up">
      <GlassSurface
        borderRadius={20}
        backgroundOpacity={0.1}
        borderWidth={0.07}
        brightness={50}
        opacity={0.94}
        blur={14}
        saturation={1.15}
        refraction
        className="w-full"
      >
        <div className="flex flex-col overflow-hidden rounded-[20px]">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3.5">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-cyan-300">
                TIME WHEEL
              </p>
              <p className="mt-0.5 font-mono text-lg font-bold tabular-nums leading-tight text-slate-50 transition-colors duration-200">
                {activeItem?.yearLabel ?? activeItem?.year}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => step(-1)}
                disabled={centeredIdx <= 0}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 transition-all duration-200 hover:border-cyan-400/40 hover:bg-cyan-500/10 hover:text-cyan-200 active:scale-90 disabled:cursor-not-allowed disabled:opacity-35"
                aria-label="Previous invention in time wheel"
              >
                <ChevronUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                disabled={centeredIdx >= sorted.length - 1}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 transition-all duration-200 hover:border-cyan-400/40 hover:bg-cyan-500/10 hover:text-cyan-200 active:scale-90 disabled:cursor-not-allowed disabled:opacity-35"
                aria-label="Next invention in time wheel"
              >
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Rotary Drum Wheel Viewport */}
          <div className="relative h-[272px] w-full">
            {/* Center Focus Lens */}
            <div
              className={`pointer-events-none absolute inset-x-3 top-1/2 z-10 h-[68px] -translate-y-1/2 rounded-xl border transition-all duration-300 ${
                activeIsUndone
                  ? 'border-rose-400/55 bg-rose-500/10 shadow-[0_0_26px_rgba(244,63,94,0.22)]'
                  : 'border-cyan-400/50 bg-cyan-500/10 shadow-[0_0_24px_rgba(34,211,238,0.18)]'
              }`}
              aria-hidden
            />

            {/* Freely Scrollable Drum Track with smooth glass-safe edge fade */}
            <div
              ref={wheelRef}
              onScroll={handleScroll}
              className="no-scrollbar h-full overflow-y-auto px-3"
              style={{
                paddingTop: `${(272 - ITEM_HEIGHT) / 2}px`,
                paddingBottom: `${(272 - ITEM_HEIGHT) / 2}px`,
                maskImage:
                  'linear-gradient(to bottom, transparent 0%, black 20%, black 80%, transparent 100%)',
                WebkitMaskImage:
                  'linear-gradient(to bottom, transparent 0%, black 20%, black 80%, transparent 100%)',
              }}
            >
              {sorted.map((inv, idx) => {
                const isUndone = undoneIds.has(inv.id);
                const isCentered = idx === centeredIdx;

                return (
                  <button
                    key={inv.id}
                    ref={(el) => {
                      itemRefs.current[idx] = el;
                    }}
                    type="button"
                    onClick={() => {
                      scrollToIndex(idx, true);
                      onSelect(inv);
                    }}
                    style={{ height: `${ITEM_HEIGHT}px` }}
                    className="flex w-full items-center gap-3 rounded-xl px-2.5 text-left transition-colors duration-150 will-change-transform"
                  >
                    <InventionImage
                      invention={inv}
                      isUndone={isUndone}
                      compact
                      className="h-11 w-11 shrink-0 rounded-lg"
                    />
                    <div className="min-w-0 flex-1">
                      <p
                        className={`truncate text-sm font-semibold transition-colors duration-200 ${
                          isCentered ? 'text-slate-50' : 'text-slate-300'
                        }`}
                      >
                        {inv.title}
                      </p>
                      <p className="mt-0.5 font-mono text-xs tabular-nums text-slate-400">
                        {inv.yearLabel ?? inv.year}
                      </p>
                    </div>
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full transition-all duration-300 ${
                        isUndone
                          ? 'bg-rose-400 shadow-[0_0_8px_rgba(244,63,94,0.9)]'
                          : isCentered
                            ? 'scale-125 bg-cyan-300 shadow-[0_0_8px_rgba(34,211,238,0.9)]'
                            : 'bg-cyan-400/60'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </GlassSurface>
    </aside>
  );
}

export default memo(TimeWheel);
