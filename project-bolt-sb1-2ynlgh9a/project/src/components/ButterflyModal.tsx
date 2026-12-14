import { useEffect, useRef, useState } from 'react';
import { GitBranch, Shuffle, X } from 'lucide-react';
import ButterflyTimeline from '@/components/ButterflyTimeline';
import type { Invention } from '@/data/inventions';
import { useAnimatedMount } from '@/hooks/useAnimatedMount';

interface ButterflyModalProps {
  open: boolean;
  undoneInventions: Invention[];
  isRandomized?: boolean;
  onRandomize?: () => void;
  onClose: () => void;
}

export default function ButterflyModal({
  open,
  undoneInventions,
  isRandomized = false,
  onRandomize,
  onClose,
}: ButterflyModalProps) {
  const isVisible = open && undoneInventions.length > 0;
  const { rendered, closing } = useAnimatedMount(isVisible, 210);
  const [playKey, setPlayKey] = useState(0);
  const lastInventionsRef = useRef<Invention[]>(undoneInventions);

  if (undoneInventions.length > 0) {
    lastInventionsRef.current = undoneInventions;
  }

  useEffect(() => {
    if (isVisible) setPlayKey((k) => k + 1);
  }, [isVisible, undoneInventions]);

  useEffect(() => {
    if (!isVisible) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isVisible, onClose]);

  const activeInventions =
    undoneInventions.length > 0 ? undoneInventions : lastInventionsRef.current;

  if (!rendered || activeInventions.length === 0) return null;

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
        className={`relative flex max-h-[86vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br from-slate-950/95 via-slate-950/90 to-indigo-950/45 shadow-[0_24px_80px_rgba(0,0,0,0.8)] backdrop-blur-xl ${
          closing ? 'animate-modal-out pointer-events-none' : 'animate-modal-in'
        }`}
      >
        {/* Header */}
        <div className="border-b border-white/10 px-6 py-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/15 ring-1 ring-cyan-400/40 shadow-[0_0_14px_rgba(34,211,238,0.25)]">
                  <GitBranch className="h-4 w-4 text-cyan-300" />
                </span>
                <h2 className="text-xl font-bold text-slate-50 sm:text-2xl">
                  Butterfly Effect Timeline
                </h2>
                {isRandomized && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-200 ring-1 ring-indigo-400/40">
                    <Shuffle className="h-3 w-3" />
                    Randomly Undone
                  </span>
                )}
              </div>
              <p className="mt-1.5 text-sm text-slate-400">
                Watch how removing{' '}
                <span className="font-medium text-slate-200">
                  {activeInventions.map((i) => i.title).join(', ')}
                </span>{' '}
                ripples across decades toward 2026.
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
                  <span>Randomize</span>
                </button>
              )}
              <button
                onClick={onClose}
                className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-400 transition-all duration-150 hover:bg-white/10 hover:text-slate-100 active:scale-90"
                aria-label="Close butterfly timeline"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {activeInventions.map((inv) => (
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
        <div className="glass-scroll flex-1 overflow-y-auto px-6 py-6">
          <ButterflyTimeline undoneInventions={activeInventions} playKey={playKey} />
        </div>
      </div>
    </div>
  );
}
