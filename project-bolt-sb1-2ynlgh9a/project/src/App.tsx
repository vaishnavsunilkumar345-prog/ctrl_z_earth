import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { GlobeMethods } from 'react-globe.gl';
import EarthGlobe, { DEFAULT_VIEW, type GlobePoint, type GlobeRing } from '@/components/EarthGlobe';
import GlobeErrorBoundary from '@/components/GlobeErrorBoundary';
import SearchHeader from '@/components/SearchHeader';
import InventionInspector from '@/components/InventionInspector';
import TimeWheel from '@/components/TimeWheel';
import ImpactReportModal from '@/components/ImpactReportModal';
import ButterflyModal from '@/components/ButterflyModal';
import GlowCursor from '@/components/GlowCursor';
import { INVENTIONS, type Era, type Invention } from '@/data/inventions';
import { HISTORICAL_EVENTS } from '@/data/historicalEvents';

type Catalog = 'Inventions' | 'Historical Events';

function useViewportSize() {
  const [size, setSize] = useState({ width: window.innerWidth, height: window.innerHeight });

  useEffect(() => {
    let raf = 0;
    const onResize = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        setSize({ width: window.innerWidth, height: window.innerHeight });
      });
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return size;
}

export default function App() {
  const globeRef = useRef<GlobeMethods | undefined>(undefined);
  const { width, height } = useViewportSize();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [undoneIds, setUndoneIds] = useState<Set<string>>(new Set());
  const [reportOpen, setReportOpen] = useState(false);
  const [butterflyOpen, setButterflyOpen] = useState(false);
  const [isRandomized, setIsRandomized] = useState(false);
  const [activeEra, setActiveEra] = useState<Era | 'All'>('All');
  const [activeCatalog, setActiveCatalog] = useState<Catalog>('Inventions');

  const activeItems = activeCatalog === 'Inventions' ? INVENTIONS : HISTORICAL_EVENTS;

  useEffect(() => {
    document.title =
      activeCatalog === 'Inventions'
        ? 'Ctrl Z Earth Invention Simulator'
        : 'Ctrl Z Earth Historical Event Simulator';
  }, [activeCatalog]);

  const selectedInvention = useMemo(
    () => activeItems.find((i) => i.id === selectedId) ?? null,
    [activeItems, selectedId]
  );

  const flyTo = useCallback((inv: Invention) => {
    globeRef.current?.pointOfView(
      { lat: inv.lat, lng: inv.lng, altitude: 1.45 },
      1050
    );
  }, []);

  const resetView = useCallback(() => {
    globeRef.current?.pointOfView(DEFAULT_VIEW, 1050);
    const controls = globeRef.current?.controls?.();
    if (controls && !selectedId && !reportOpen && !butterflyOpen) {
      controls.autoRotate = true;
    }
  }, [selectedId, reportOpen, butterflyOpen]);

  const handleSelect = useCallback(
    (inv: Invention) => {
      setSelectedId(inv.id);
      flyTo(inv);
    },
    [flyTo]
  );

  const handleJump = handleSelect;

  const handleToggleUndo = useCallback((id: string) => {
    setIsRandomized(false);
    setUndoneIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleRandomize = useCallback(() => {
    const pool = [...activeItems];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const count = 1 + Math.floor(Math.random() * 4);
    const picked = pool.slice(0, count);
    setUndoneIds(new Set(picked.map((inv) => inv.id)));
    setSelectedId(picked[0].id);
    flyTo(picked[0]);
    setIsRandomized(true);
    if (!butterflyOpen) setReportOpen(true);
  }, [activeItems, flyTo, butterflyOpen]);

  const handleResetAll = useCallback(() => {
    setUndoneIds(new Set());
    setSelectedId(null);
    setReportOpen(false);
    setButterflyOpen(false);
    setIsRandomized(false);
    globeRef.current?.pointOfView(DEFAULT_VIEW, 1050);
    const controls = globeRef.current?.controls?.();
    if (controls) controls.autoRotate = true;
  }, []);

  const handleCloseInspector = useCallback(() => {
    setSelectedId(null);
    globeRef.current?.pointOfView(DEFAULT_VIEW, 1050);
  }, []);

  const handleUserInteract = useCallback(() => {
    const controls = globeRef.current?.controls?.();
    if (controls) controls.autoRotate = false;
  }, []);

  const handleSimulate = useCallback(() => {
    setIsRandomized(false);
    setReportOpen(true);
  }, []);

  const handleOpenButterfly = useCallback(() => {
    setButterflyOpen(true);
  }, []);

  const handleCloseReport = useCallback(() => {
    setReportOpen(false);
  }, []);

  const handleCloseButterfly = useCallback(() => {
    setButterflyOpen(false);
  }, []);

  const filteredInventions = useMemo(
    () => (activeEra === 'All' ? activeItems : activeItems.filter((inv) => inv.era === activeEra)),
    [activeEra, activeItems]
  );

  const undoneInventions = useMemo(
    () => activeItems.filter((inv) => undoneIds.has(inv.id)),
    [activeItems, undoneIds]
  );

  const points: GlobePoint[] = useMemo(
    () =>
      filteredInventions.map((inv) => {
        const undone = undoneIds.has(inv.id);
        const isSelected = selectedId === inv.id;
        return {
          ...inv,
          color: undone ? '#f43f5e' : '#22d3ee',
          labelHtml: `<div style="font-family:ui-sans-serif,system-ui;padding:8px 12px;border-radius:10px;background:rgba(2,6,23,0.92);border:1px solid rgba(255,255,255,0.16);box-shadow:0 8px 24px rgba(0,0,0,0.55);backdrop-filter:blur(8px)">
            <div style="font-size:13px;font-weight:700;color:#f1f5f9">${inv.title}</div>
            <div style="font-size:11px;color:${undone ? '#fda4af' : '#67e8f9'};margin-top:2px">${inv.yearLabel ?? inv.year} &middot; ${inv.city}, ${inv.country}${undone ? ' &middot; UNDONE' : ''}</div>
          </div>`,
          ...(isSelected ? { selected: true } : {}),
        };
      }),
    [undoneIds, selectedId, filteredInventions]
  );

  const rings: GlobeRing[] = useMemo(() => {
    const list: GlobeRing[] = [];
    for (const inv of filteredInventions) {
      if (!undoneIds.has(inv.id)) continue;
      // Wide, subtle red vibration wave flowing around Earth from the undone location
      list.push({
        lat: inv.lat,
        lng: inv.lng,
        color: (t: number) => `rgba(244, 63, 94, ${(Math.sqrt(1 - t) * 0.48).toFixed(3)})`,
        maxRadius: 42,
        propagationSpeed: 6.5,
        repeatPeriod: 800,
      });
      // Tighter inner seismic pulse
      list.push({
        lat: inv.lat,
        lng: inv.lng,
        color: (t: number) => `rgba(251, 113, 133, ${((1 - t) * 0.65).toFixed(3)})`,
        maxRadius: 14,
        propagationSpeed: 4,
        repeatPeriod: 520,
      });
    }
    if (selectedInvention && !undoneIds.has(selectedInvention.id)) {
      list.push({
        lat: selectedInvention.lat,
        lng: selectedInvention.lng,
        color: (t: number) => `rgba(34, 211, 238, ${((1 - t) * 0.85).toFixed(3)})`,
        maxRadius: 6,
        propagationSpeed: 2.4,
        repeatPeriod: 900,
      });
    }
    return list;
  }, [undoneIds, selectedInvention, filteredInventions]);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#050811] font-sans">
      <GlobeErrorBoundary>
        <EarthGlobe
          globeRef={globeRef}
          width={width}
          height={height}
          points={points}
          rings={rings}
          autoRotate={!selectedId && !reportOpen && !butterflyOpen}
          onPointClick={handleSelect}
          onUserInteract={handleUserInteract}
        />
      </GlobeErrorBoundary>

      {/* Subtle atmospheric radial vignette around HUD edges */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10"
        style={{
          background:
            'radial-gradient(circle at 50% 52%, transparent 55%, rgba(5, 8, 17, 0.55) 100%)',
        }}
      />

      <SearchHeader
        inventions={activeItems}
        catalog={activeCatalog}
        onCatalogChange={(catalog) => {
          setActiveCatalog(catalog);
          setSelectedId(null);
          setUndoneIds(new Set());
          setReportOpen(false);
          setButterflyOpen(false);
          setActiveEra('All');
        }}
        undoneIds={undoneIds}
        selectedId={selectedId}
        activeEra={activeEra}
        onEraChange={setActiveEra}
        undoneCount={undoneIds.size}
        onJump={handleJump}
        onResetView={resetView}
        onSimulate={handleSimulate}
        onButterfly={handleOpenButterfly}
        onRandomize={handleRandomize}
        onResetAll={handleResetAll}
      />

      <InventionInspector
        invention={selectedInvention}
        itemLabel={activeCatalog === 'Inventions' ? 'INVENTION' : 'HISTORICAL EVENT'}
        isUndone={selectedInvention ? undoneIds.has(selectedInvention.id) : false}
        onToggleUndo={handleToggleUndo}
        onClose={handleCloseInspector}
        onViewReport={handleSimulate}
      />

      <TimeWheel
        inventions={filteredInventions}
        selectedId={selectedId}
        undoneIds={undoneIds}
        activeEra={activeEra}
        onSelect={handleSelect}
      />

      <ImpactReportModal
        open={reportOpen}
        undoneInventions={undoneInventions}
        isRandomized={isRandomized}
        onRandomize={handleRandomize}
        onClose={handleCloseReport}
      />

      <ButterflyModal
        open={butterflyOpen}
        undoneInventions={undoneInventions}
        isRandomized={isRandomized}
        onRandomize={handleRandomize}
        onClose={handleCloseButterfly}
      />

      <GlowCursor
        color="#5f8bff"
        intensity={1.25}
        trailWidth={3}
        linger={1.3}
        glow={1.15}
        clickBurst
        theme="dark"
      />
    </div>
  );
}
