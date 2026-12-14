import { useEffect, useRef } from 'react';
import { ArrowRight, MapPin, RotateCcw, Undo2, X } from 'lucide-react';
import type { Invention } from '@/data/inventions';
import InventionImage from '@/components/InventionImage';
import GlassSurface from '@/components/GlassSurface';
import { useAnimatedMount } from '@/hooks/useAnimatedMount';

interface InventionInspectorProps {
  invention: Invention | null;
  itemLabel: 'INVENTION' | 'HISTORICAL EVENT';
  isUndone: boolean;
  onToggleUndo: (id: string) => void;
  onClose: () => void;
  onViewReport: () => void;
}

export default function InventionInspector({
  invention,
  itemLabel,
  isUndone,
  onToggleUndo,
  onClose,
  onViewReport,
}: InventionInspectorProps) {
  const { rendered, closing } = useAnimatedMount(Boolean(invention), 220);
  const lastInventionRef = useRef<Invention | null>(invention);

  if (invention) {
    lastInventionRef.current = invention;
  }

  useEffect(() => {
    if (!invention) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [invention, onClose]);

  const active = invention ?? lastInventionRef.current;
  if (!rendered || !active) return null;

  return (
    <aside
      className={`fixed left-6 top-40 z-30 w-96 max-w-[calc(100vw-3rem)] ${
        closing ? 'animate-panel-out-left pointer-events-none' : 'animate-panel-in-left'
      }`}
    >
      <GlassSurface
        borderRadius={20}
        backgroundOpacity={0.11}
        borderWidth={0.07}
        brightness={50}
        opacity={0.95}
        blur={16}
        saturation={1.15}
        refraction
        className="w-full"
      >
        <div className="flex flex-col overflow-hidden rounded-[20px]">
          <div className="flex items-start justify-between gap-3 border-b border-white/10 px-5 py-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-cyan-500/15 px-2.5 py-0.5 font-mono text-xs font-bold text-cyan-300 ring-1 ring-cyan-400/40">
                {active.yearLabel ?? active.year}
              </span>
              <span className="rounded-full bg-violet-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-violet-300 ring-1 ring-violet-400/40">
                {active.era}
              </span>
              <span className="rounded-full bg-slate-500/15 px-2.5 py-0.5 text-xs font-medium text-slate-300 ring-1 ring-white/10">
                {active.domain}
              </span>
              {isUndone && (
                <span className="animate-popover-in rounded-full bg-rose-500/20 px-2.5 py-0.5 text-xs font-bold tracking-wider text-rose-300 ring-1 ring-rose-400/40">
                  UNDONE
                </span>
              )}
            </div>
            <button
              onClick={onClose}
              className="rounded-lg p-1 text-slate-400 transition-all duration-150 hover:bg-white/10 hover:text-slate-100 active:scale-90"
              aria-label="Close inspector"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div
            key={active.id}
            className="glass-scroll max-h-[calc(100vh-14rem)] space-y-4 overflow-y-auto px-5 py-4 animate-fade-up"
          >
            <InventionImage
              invention={active}
              isUndone={isUndone}
              className="h-40 w-full rounded-xl"
            />

            <div className="flex items-start gap-2 text-xs text-slate-400">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400" />
              <div>
                <p className="text-sm font-medium text-slate-200">
                  {active.city}, {active.country}
                </p>
                <p className="font-mono text-[11px] tabular-nums text-slate-500">
                  {active.lat.toFixed(4)}, {active.lng.toFixed(4)}
                </p>
              </div>
            </div>

            <div>
              <h2 className="text-lg font-bold leading-snug text-slate-50">{active.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300/90">{active.summary}</p>
            </div>

            <div className="rounded-xl border border-cyan-400/20 bg-cyan-500/5 px-3.5 py-3">
              <p className="text-xs leading-relaxed text-cyan-200/90">{active.dependencyPreview}</p>
            </div>

            <button
              onClick={() => onToggleUndo(active.id)}
              className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold tracking-wide transition-all duration-200 active:scale-[0.98] ${
                isUndone
                  ? 'bg-rose-500/90 text-white shadow-[0_0_24px_rgba(244,63,94,0.45)] hover:bg-rose-500 hover:shadow-[0_0_30px_rgba(244,63,94,0.65)]'
                  : 'border border-white/15 bg-white/5 text-slate-100 hover:border-rose-400/50 hover:bg-rose-500/15 hover:text-rose-200 hover:shadow-[0_0_22px_rgba(244,63,94,0.28)]'
              }`}
            >
              {isUndone ? (
                <>
                  <RotateCcw className="h-4 w-4" />
                  UNDONE — RESTORE {itemLabel}
                </>
              ) : (
                <>
                  <Undo2 className="h-4 w-4" />
                  UNDO THIS {itemLabel}
                </>
              )}
            </button>

            <div className="accordion-grid" data-open={isUndone}>
              <div className="accordion-inner">
                <div className="rounded-xl border border-rose-400/25 bg-rose-500/10 px-4 py-3">
                  <p className="text-[11px] font-bold tracking-widest text-rose-300">REPLACED BY</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    {active.replacement}
                  </p>
                  <button
                    onClick={onViewReport}
                    className="group mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 transition-colors hover:text-cyan-200"
                  >
                    View Full 2026 Stats Graph
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </GlassSurface>
    </aside>
  );
}
