import { useEffect, useState } from 'react';
import type { Invention } from '@/data/inventions';

const WIKI_TITLES: Record<string, string> = {
  wheel: 'Wheel',
  cuneiform: 'Cuneiform',
  aqueducts: 'Roman_aqueduct',
  paper: 'Paper',
  gunpowder: 'Gunpowder',
  compass: 'Compass',
  'mechanical-clock': 'Mechanical_clock',
  'printing-press': 'Printing_press',
  telescope: 'Telescope',
  'steam-engine': 'Newcomen_atmospheric_engine',
  vaccination: 'Smallpox_vaccine',
  refrigeration: 'Refrigerator',
  telegraph: 'Electrical_telegraph',
  'power-grid': 'Electrical_grid',
  automobile: 'Benz_Patent-Motorwagen',
  anesthesia: 'Ether_dome',
  telephone: 'Telephone',
  radio: 'Radio',
  airplane: 'Wright_Flyer',
  bakelite: 'Bakelite',
  ammonia: 'Haber_process',
  'assembly-line': 'Assembly_line',
  rocketry: 'Liquid-propellant_rocket',
  penicillin: 'Penicillin',
  fission: 'Nuclear_fission',
  transistor: 'Transistor',
  container: 'Intermodal_container',
  'contraceptive-pill': 'Combined_oral_contraceptive_pill',
  led: 'Light-emitting_diode',
  arpanet: 'ARPANET',
  gps: 'Global_Positioning_System',
  www: 'NeXTcube',
  smartphone: 'IPhone_(1st_generation)',
};

const CACHE_KEY = 'ctrlz_earth_wiki_images_v1';
const memoryCache = new Map<string, string>();
const inflight = new Map<string, Promise<string | null>>();

function loadStorageCache() {
  if (memoryCache.size > 0) return;
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Record<string, string>;
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === 'string' && v) memoryCache.set(k, v);
    }
  } catch {
    // ignore storage errors
  }
}

function saveStorageCache() {
  try {
    const obj: Record<string, string> = {};
    memoryCache.forEach((v, k) => {
      obj[k] = v;
    });
    localStorage.setItem(CACHE_KEY, JSON.stringify(obj));
  } catch {
    // ignore storage errors
  }
}

async function fetchWikiImage(id: string): Promise<string | null> {
  loadStorageCache();
  const cached = memoryCache.get(id);
  if (cached) return cached;

  const existing = inflight.get(id);
  if (existing) return existing;

  const title = WIKI_TITLES[id];
  if (!title) return null;

  const promise = fetch(
    `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`
  )
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      const url: string | null =
        data?.thumbnail?.source ?? data?.originalimage?.source ?? null;
      if (url) {
        memoryCache.set(id, url);
        saveStorageCache();
      }
      return url;
    })
    .catch(() => null)
    .finally(() => {
      inflight.delete(id);
    });

  inflight.set(id, promise);
  return promise;
}

export function useInventionImage(invention: Invention): string | null {
  loadStorageCache();
  const [url, setUrl] = useState<string | null>(
    () => memoryCache.get(invention.id) ?? null
  );

  useEffect(() => {
    const cached = memoryCache.get(invention.id);
    if (cached) {
      setUrl(cached);
      return;
    }
    setUrl(null);
    let cancelled = false;
    fetchWikiImage(invention.id).then((resolved) => {
      if (!cancelled && resolved) setUrl(resolved);
    });
    return () => {
      cancelled = true;
    };
  }, [invention.id]);

  return url;
}
