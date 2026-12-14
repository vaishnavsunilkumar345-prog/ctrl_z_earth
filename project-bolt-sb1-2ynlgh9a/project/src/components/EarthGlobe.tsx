import { memo, useCallback, useEffect, useRef, type MutableRefObject } from 'react';
import Globe, { type GlobeMethods } from 'react-globe.gl';
import type { Invention } from '@/data/inventions';

export interface GlobePoint extends Invention {
  color: string;
  labelHtml: string;
  selected?: boolean;
}

export interface GlobeRing {
  lat: number;
  lng: number;
  color: string | ((t: number) => string);
  maxRadius?: number;
  propagationSpeed?: number;
  repeatPeriod?: number;
}

interface EarthGlobeProps {
  width: number;
  height: number;
  points: GlobePoint[];
  rings: GlobeRing[];
  autoRotate: boolean;
  globeRef: MutableRefObject<GlobeMethods | undefined>;
  onPointClick: (invention: Invention) => void;
  onUserInteract?: () => void;
}

const DEFAULT_VIEW = { lat: 20, lng: 10, altitude: 2.3 };

function EarthGlobe({
  width,
  height,
  points,
  rings,
  autoRotate,
  globeRef,
  onPointClick,
  onUserInteract,
}: EarthGlobeProps) {
  const readyRef = useRef(false);
  const cleanupInteractRef = useRef<(() => void) | null>(null);

  const handleGlobeReady = useCallback(() => {
    const globe = globeRef.current;
    if (!globe) return;
    readyRef.current = true;

    const controls = globe.controls();
    if (controls) {
      controls.enableDamping = true;
      controls.dampingFactor = 0.065;
      controls.rotateSpeed = 0.72;
      controls.zoomSpeed = 0.85;
      controls.autoRotateSpeed = 0.42;
      controls.autoRotate = autoRotate;
      controls.minDistance = 130;
      controls.maxDistance = 420;
    }

    globe.pointOfView(DEFAULT_VIEW, 0);

    // Attach direct interaction listener to the WebGL canvas
    cleanupInteractRef.current?.();
    const renderer = globe.renderer?.();
    const dom = renderer?.domElement;
    if (dom) {
      const handleInteract = () => {
        onUserInteract?.();
      };
      dom.addEventListener('pointerdown', handleInteract, { passive: true });
      dom.addEventListener('wheel', handleInteract, { passive: true });
      cleanupInteractRef.current = () => {
        dom.removeEventListener('pointerdown', handleInteract);
        dom.removeEventListener('wheel', handleInteract);
      };
    }
  }, [autoRotate, globeRef, onUserInteract]);

  useEffect(() => {
    return () => {
      cleanupInteractRef.current?.();
    };
  }, []);

  useEffect(() => {
    const globe = globeRef.current;
    if (!globe || !readyRef.current) return;
    const controls = globe.controls();
    if (controls) {
      controls.autoRotate = autoRotate;
    }
  }, [autoRotate, globeRef]);

  const getPointRadius = useCallback((d: object) => {
    const pt = d as GlobePoint;
    if (pt.selected) return 0.88;
    return pt.color === '#f43f5e' ? 0.75 : 0.55;
  }, []);

  const getPointAltitude = useCallback((d: object) => {
    const pt = d as GlobePoint;
    if (pt.selected) return 0.13;
    return pt.color === '#f43f5e' ? 0.11 : 0.06;
  }, []);

  return (
    <Globe
      ref={globeRef}
      width={width}
      height={height}
      onGlobeReady={handleGlobeReady}
      globeImageUrl="https://cdn.jsdelivr.net/npm/three-globe/example/img/earth-night.jpg"
      bumpImageUrl="https://cdn.jsdelivr.net/npm/three-globe/example/img/earth-topology.png"
      backgroundImageUrl="https://cdn.jsdelivr.net/npm/three-globe/example/img/night-sky.png"
      showAtmosphere={true}
      atmosphereColor="#38bdf8"
      atmosphereAltitude={0.18}
      backgroundColor="rgba(0,0,0,0)"
      animateIn={true}
      pointsData={points}
      pointLat={(d: object) => (d as Invention).lat}
      pointLng={(d: object) => (d as Invention).lng}
      pointColor={(d: object) => (d as GlobePoint).color}
      pointRadius={getPointRadius}
      pointAltitude={getPointAltitude}
      pointLabel={(d: object) => (d as GlobePoint).labelHtml}
      pointsMerge={false}
      pointsTransitionDuration={360}
      onPointClick={(d: object) => onPointClick(d as Invention)}
      ringsData={rings}
      ringLat={(d: object) => (d as GlobeRing).lat}
      ringLng={(d: object) => (d as GlobeRing).lng}
      ringColor={(d: object) => (d as GlobeRing).color}
      ringMaxRadius={(d: object) => (d as GlobeRing).maxRadius ?? 5}
      ringPropagationSpeed={(d: object) => (d as GlobeRing).propagationSpeed ?? 2}
      ringRepeatPeriod={(d: object) => (d as GlobeRing).repeatPeriod ?? 900}
    />
  );
}

export default memo(EarthGlobe);
export { DEFAULT_VIEW };
