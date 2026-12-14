import { useEffect, useState } from 'react';
import type { Invention } from '@/data/inventions';

const WIKI_TITLES: Record<string, string> = {
  'event-agricultural-revolution': 'Neolithic_Revolution',
  'event-code-hammurabi': 'Code_of_Hammurabi',
  'event-persian-war': 'Battle_of_Marathon',
  'event-alexander': 'Wars_of_Alexander_the_Great',
  'event-fall-rome': 'Fall_of_the_Western_Roman_Empire',
  'event-muhammad-hijra': 'Hegira',
  'event-charlemagne': 'Charlemagne',
  'event-magna-carta': 'Magna_Carta',
  'event-black-death': 'Black_Death',
  'event-fall-constantinople': 'Fall_of_Constantinople',
  'event-columbus': 'Voyages_of_Christopher_Columbus',
  'event-protestant-reformation': 'Protestant_Reformation',
  'event-haitian-revolution': 'Haitian_Revolution',
  'event-french-revolution': 'French_Revolution',
  'event-us-independence': 'United_States_Declaration_of_Independence',
  'event-battle-waterloo': 'Battle_of_Waterloo',
  'event-abolition-slavery': 'Slavery_Abolition_Act_1833',
  'event-end-civil-war': 'American_Civil_War',
  'event-first-world-war': 'World_War_I',
  'event-russian-revolution': 'Russian_Revolution',
  'event-end-second-world-war': 'End_of_World_War_II',
  'event-united-nations': 'United_Nations',
  'event-moon-landing': 'Apollo_11',
  'event-berlin-wall': 'Fall_of_the_Berlin_Wall',
  'event-dissolution-soviet': 'Dissolution_of_the_Soviet_Union',
  'event-world-wide-web': 'World_Wide_Web',
  'event-kyoto-protocol': 'Kyoto_Protocol',
  'event-september-11': 'September_11_attacks',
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
