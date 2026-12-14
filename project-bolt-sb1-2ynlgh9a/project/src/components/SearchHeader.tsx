import { memo, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  GitBranch,
  LayoutGrid,
  RotateCcw,
  Search,
  Shuffle,
  Undo2,
  X,
} from 'lucide-react';
import { ERA_ORDER, type Era, type Invention } from '@/data/inventions';
import GlassSurface from '@/components/GlassSurface';

interface SearchHeaderProps {
  inventions: Invention[];
  catalog: 'Inventions' | 'Historical Events';
  onCatalogChange: (catalog: 'Inventions' | 'Historical Events') => void;
  undoneIds: Set<string>;
  selectedId: string | null;
  activeEra: Era | 'All';
  onEraChange: (era: Era | 'All') => void;
  onJump: (invention: Invention) => void;
  onResetView: () => void;
  onSimulate: () => void;
  onButterfly: () => void;
  onRandomize: () => void;
  onResetAll: () => void;
  undoneCount: number;
}

function SearchHeader({
  inventions,
  catalog,
  onCatalogChange,
  undoneIds,
  selectedId,
  activeEra,
  onEraChange,
  onJump,
  onResetView,
  onSimulate,
  onButterfly,
  onRandomize,
  onResetAll,
  undoneCount,
}: SearchHeaderProps) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [browseOpen, setBrowseOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const pillRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const filtered = useMemo(
    () =>
      activeEra === 'All'
        ? inventions
        : inventions.filter((inv) => inv.era === activeEra),
    [inventions, activeEra]
  );

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return inventions.filter(
      (inv) =>
        inv.title.toLowerCase().includes(q) ||
        String(inv.year).includes(q) ||
        inv.city.toLowerCase().includes(q) ||
        inv.country.toLowerCase().includes(q) ||
        inv.domain.toLowerCase().includes(q) ||
        inv.era.toLowerCase().includes(q)
    );
  }, [inventions, query]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
        setBrowseOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setBrowseOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  // Smoothly center the active invention pill in the horizontal strip
  useEffect(() => {
    if (!selectedId) return;
    const pill = pillRefs.current[selectedId];
    if (pill) {
      pill.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [selectedId, activeEra]);

  const pick = (inv: Invention) => {
    onJump(inv);
    setQuery('');
    setOpen(false);
    setBrowseOpen(false);
  };

  const scrollStrip = (dir: -1 | 1) => {
    stripRef.current?.scrollBy({ left: dir * 280, behavior: 'smooth' });
  };

  return (
    <header className="fixed inset-x-0 top-0 z-40 flex justify-center px-4 pt-3">
      <div ref={wrapRef} className="pointer-events-auto w-full max-w-7xl">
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
          <div className="flex w-full flex-col gap-2.5 px-4 py-3">
            {/* Top Row — Brand, Search, Simulation Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Left — Brand */}
              <div className="flex shrink-0 items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/15 ring-1 ring-cyan-400/40 shadow-[0_0_18px_rgba(34,211,238,0.35)] transition-transform duration-300 hover:scale-105">
                  <Undo2 className="h-4 w-4 text-cyan-300" />
                </div>
                <div className="leading-tight">
                  <p className="font-mono text-sm font-bold tracking-widest text-cyan-300 drop-shadow-[0_0_8px_rgba(34,211,238,0.6)]">
                    CTRL+Z EARTH
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {catalog === 'Inventions'
                      ? 'Invention Undo & 2026 Impact Simulator'
                      : 'Historical Event Undo & 2026 Impact Simulator'}
                  </p>
                </div>
              </div>

              {/* Center — Search */}
              <div className="relative min-w-[200px] flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setOpen(true);
                  }}
                  onFocus={() => setOpen(true)}
                  placeholder={catalog === 'Inventions'
                    ? 'Search invention, year, city, or domain...'
                    : 'Search event, year, city, or domain...'}
                  className="w-full rounded-xl border border-white/10 bg-white/5 py-2 pl-9 pr-9 text-sm text-slate-100 placeholder-slate-500 outline-none transition-all duration-200 focus:border-cyan-400/50 focus:bg-white/[0.08] focus:ring-2 focus:ring-cyan-500/20"
                />
                {query && (
                  <button
                    onClick={() => {
                      setQuery('');
                      setOpen(false);
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-500 transition-colors hover:bg-white/10 hover:text-slate-200"
                    aria-label="Clear search"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}

                {open && results.length > 0 && (
                  <ul className="glass-scroll animate-popover-in absolute inset-x-0 top-full z-50 mt-2 max-h-80 overflow-y-auto rounded-xl border border-white/15 bg-slate-950/95 py-1 shadow-2xl shadow-black/70 backdrop-blur-xl">
                    {results.map((inv) => (
                      <li key={inv.id}>
                        <button
                          onClick={() => pick(inv)}
                          className="flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors duration-150 hover:bg-cyan-500/10"
                        >
                          <span
                            className={`h-2 w-2 shrink-0 rounded-full transition-transform ${
                              undoneIds.has(inv.id)
                                ? 'bg-rose-400 shadow-[0_0_8px_rgba(244,63,94,0.8)]'
                                : 'bg-cyan-400'
                            }`}
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-medium text-slate-100">
                              {inv.title}
                            </span>
                            <span className="block text-xs text-slate-500">
                              {inv.yearLabel ?? inv.year} &middot; {inv.city}, {inv.country}{' '}
                              &middot; {inv.era}
                            </span>
                          </span>
                          {undoneIds.has(inv.id) && (
                            <span className="shrink-0 rounded-full bg-rose-500/20 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-rose-300">
                              UNDONE
                            </span>
                          )}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Right — Simulation Controls */}
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold tabular-nums transition-all duration-300 ${
                    undoneCount >= 1
                      ? 'border-rose-400/50 bg-rose-500/15 text-rose-300 shadow-[0_0_14px_rgba(244,63,94,0.35)]'
                      : 'border-white/10 bg-white/5 text-slate-400'
                  }`}
                >
                  {undoneCount} Undone
                </span>
                <button
                  onClick={onResetView}
                  title="Reset camera view"
                  className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-400 transition-all duration-200 hover:border-cyan-400/40 hover:bg-cyan-500/10 hover:text-cyan-300 active:scale-90"
                  aria-label="Reset view"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
                <button
                  onClick={onRandomize}
                  title="Randomly undo 1-4 inventions and show impact"
                  className="flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-indigo-400/40 bg-indigo-500/15 px-3 py-1.5 text-xs font-semibold text-indigo-200 transition-all duration-200 hover:border-indigo-300/60 hover:bg-indigo-500/25 hover:text-white active:scale-95"
                >
                  <Shuffle className="h-3.5 w-3.5" />
                  <span>Randomize</span>
                </button>
                <button
                  onClick={onSimulate}
                  disabled={undoneCount === 0}
                  className={`relative overflow-hidden whitespace-nowrap rounded-xl px-3.5 py-1.5 text-xs font-bold tracking-wide transition-all duration-200 active:scale-95 ${
                    undoneCount === 0
                      ? 'cursor-not-allowed border border-white/10 bg-white/5 text-slate-600'
                      : 'bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-950 shadow-[0_0_22px_rgba(16,185,129,0.4)] hover:shadow-[0_0_30px_rgba(34,211,238,0.65)] animate-pulse-glow'
                  }`}
                >
                  {undoneCount > 0 && (
                    <span
                      aria-hidden
                      className="animate-cta-shimmer pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/45 to-transparent"
                    />
                  )}
                  <span className="relative z-10">Simulate 2026 Impact</span>
                </button>
                <button
                  onClick={onButterfly}
                  disabled={undoneCount === 0}
                  title="View live Butterfly Effect Chain Reaction Timeline"
                  className={`flex items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all duration-200 active:scale-95 ${
                    undoneCount === 0
                      ? 'cursor-not-allowed border-white/10 bg-white/5 text-slate-600'
                      : 'border-cyan-400/40 bg-cyan-500/15 text-cyan-200 hover:border-cyan-300/60 hover:bg-cyan-500/25 hover:text-white'
                  }`}
                >
                  <GitBranch className="h-3.5 w-3.5" />
                  <span>Butterfly Effect</span>
                </button>
                <button
                  onClick={onResetAll}
                  className="whitespace-nowrap rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-300 transition-all duration-200 hover:border-rose-400/40 hover:bg-rose-500/10 hover:text-rose-300 active:scale-95"
                >
                  Reset All
                </button>
              </div>
            </div>

            {/* Bottom Row — Era Filter + Full-Width Scrollable Invention Strip */}
            <div className="relative flex items-center gap-1.5 border-t border-white/10 pt-2">
              <div className="flex shrink-0 rounded-full border border-white/10 bg-white/5 p-0.5">
                {(['Inventions', 'Historical Events'] as const).map((option) => (
                  <button
                    key={option}
                    onClick={() => onCatalogChange(option)}
                    className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider transition-colors ${
                      catalog === option
                        ? 'bg-cyan-500/25 text-cyan-200'
                        : 'text-slate-500 hover:text-slate-200'
                    }`}
                  >
                    {option === 'Historical Events' ? 'Events' : option}
                  </button>
                ))}
              </div>
              <span className="h-4 w-px shrink-0 bg-white/10" aria-hidden />
              <div className="flex shrink-0 items-center gap-1">
                {(['All', ...ERA_ORDER] as const).map((era) => (
                  <button
                    key={era}
                    onClick={() => onEraChange(era)}
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider transition-all duration-200 active:scale-95 ${
                      activeEra === era
                        ? 'bg-cyan-500/25 text-cyan-200 ring-1 ring-cyan-400/55 shadow-[0_0_12px_rgba(34,211,238,0.22)]'
                        : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                    }`}
                  >
                    {era}
                  </button>
                ))}
              </div>
              <span className="h-4 w-px shrink-0 bg-white/10" aria-hidden />
              <button
                type="button"
                onClick={() => scrollStrip(-1)}
                className="shrink-0 rounded-full border border-white/10 bg-white/5 p-1 text-slate-400 transition-all duration-150 hover:border-cyan-400/40 hover:bg-cyan-500/10 hover:text-cyan-200 active:scale-90"
                aria-label="Scroll inventions left"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <div
                ref={stripRef}
                onWheel={(e) => {
                  if (stripRef.current && Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
                    e.preventDefault();
                    stripRef.current.scrollLeft += e.deltaY;
                  }
                }}
                style={{
                  maskImage:
                    'linear-gradient(to right, transparent 0%, black 18px, black calc(100% - 18px), transparent 100%)',
                  WebkitMaskImage:
                    'linear-gradient(to right, transparent 0%, black 18px, black calc(100% - 18px), transparent 100%)',
                }}
                className="no-scrollbar flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto px-2"
              >
                {filtered.map((inv) => {
                  const isSelected = selectedId === inv.id;
                  const isUndone = undoneIds.has(inv.id);
                  return (
                    <button
                      key={inv.id}
                      ref={(el) => {
                        pillRefs.current[inv.id] = el;
                      }}
                      onClick={() => onJump(inv)}
                      className={`flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all duration-200 active:scale-95 ${
                        isSelected
                          ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-100 shadow-[0_0_12px_rgba(34,211,238,0.2)]'
                          : 'border-white/10 bg-white/5 text-slate-300 hover:border-cyan-400/40 hover:bg-cyan-500/10 hover:text-cyan-200'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 shrink-0 rounded-full transition-transform duration-200 ${
                          isUndone
                            ? 'bg-rose-400 shadow-[0_0_6px_rgba(244,63,94,0.85)]'
                            : isSelected
                              ? 'scale-125 bg-cyan-300'
                              : 'bg-cyan-400'
                        }`}
                      />
                      <span className="whitespace-nowrap">{inv.title}</span>
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => scrollStrip(1)}
                className="shrink-0 rounded-full border border-white/10 bg-white/5 p-1 text-slate-400 transition-all duration-150 hover:border-cyan-400/40 hover:bg-cyan-500/10 hover:text-cyan-200 active:scale-90"
                aria-label="Scroll inventions right"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setBrowseOpen((v) => !v)}
                className={`flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold tabular-nums transition-all duration-200 active:scale-95 ${
                  browseOpen
                    ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-200'
                    : 'border-white/10 bg-white/5 text-slate-300 hover:border-cyan-400/40 hover:text-cyan-200'
                }`}
                title="View all inventions"
              >
                <LayoutGrid className="h-3 w-3" />
                <span>{filtered.length}</span>
              </button>

              {browseOpen && (
                <div className="glass-scroll animate-popover-in absolute inset-x-0 top-full z-50 mt-2 max-h-72 overflow-y-auto rounded-2xl border border-white/15 bg-slate-950/95 p-3 shadow-2xl shadow-black/75 backdrop-blur-xl">
                  <div className="mb-2 flex items-center justify-between text-[11px] text-slate-400">
                    <span>
                      Showing all <strong className="text-slate-200">{filtered.length}</strong>{' '}
                      inventions
                      {activeEra !== 'All' ? ` (${activeEra})` : ''}
                    </span>
                    <button
                      type="button"
                      onClick={() => setBrowseOpen(false)}
                      className="rounded p-0.5 text-slate-500 transition-colors hover:bg-white/10 hover:text-slate-200"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {filtered.map((inv) => (
                      <button
                        key={inv.id}
                        onClick={() => pick(inv)}
                        className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all duration-150 active:scale-95 ${
                          selectedId === inv.id
                            ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-200'
                            : 'border-white/10 bg-white/5 text-slate-300 hover:border-cyan-400/40 hover:bg-cyan-500/10 hover:text-cyan-200'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                            undoneIds.has(inv.id)
                              ? 'bg-rose-400 shadow-[0_0_6px_rgba(244,63,94,0.8)]'
                              : 'bg-cyan-400'
                          }`}
                        />
                        <span>{inv.title}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </GlassSurface>
      </div>
    </header>
  );
}

export default memo(SearchHeader);
