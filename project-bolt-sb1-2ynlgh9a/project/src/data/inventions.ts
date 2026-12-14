export type Era = 'Ancient' | 'Medieval' | 'Industrial' | 'Modern' | 'Digital';

export const ERA_ORDER: Era[] = ['Ancient', 'Medieval', 'Industrial', 'Modern', 'Digital'];

export interface StatsDelta {
  plasticPollution: number;
  carbonEmissions: number;
  computeMiniaturization: number;
  globalTradeSpeed: number;
  medicalLongevity: number;
  repairabilityResilience: number;
}

export type TimelineStatus = 'rewritten' | 'adapted' | 'unaffected';

export interface TimelineStep {
  era: string;
  title: string;
  impact: string;
  status: TimelineStatus;
}

export interface Invention {
  id: string;
  title: string;
  year: number;
  yearLabel?: string;
  era: Era;
  city: string;
  country: string;
  lat: number;
  lng: number;
  domain: string;
  summary: string;
  dependencyPreview: string;
  replacement: string;
  tradeOffPositive: string;
  tradeOffNegative: string;
  unaffected: string[];
  statsDelta: StatsDelta;
  butterflyTimeline?: TimelineStep[];
}

export const METRIC_LABELS: { key: keyof StatsDelta; label: string }[] = [
  { key: 'plasticPollution', label: 'Plastic & Microplastic Pollution' },
  { key: 'carbonEmissions', label: 'Carbon & Freight Emissions' },
  { key: 'computeMiniaturization', label: 'Compute & Tech Miniaturization' },
  { key: 'globalTradeSpeed', label: 'Global Trade & Supply Speed' },
  { key: 'medicalLongevity', label: 'Medical Longevity & Public Health' },
  { key: 'repairabilityResilience', label: 'Hardware Repairability & Local Resilience' },
];

export const clampDelta = (n: number): number => Math.max(-100, Math.min(100, n));

export const sumDeltas = (inventions: Invention[]): StatsDelta => {
  const sum: StatsDelta = {
    plasticPollution: 0,
    carbonEmissions: 0,
    computeMiniaturization: 0,
    globalTradeSpeed: 0,
    medicalLongevity: 0,
    repairabilityResilience: 0,
  };
  for (const inv of inventions) {
    for (const { key } of METRIC_LABELS) {
      sum[key] = clampDelta(sum[key] + inv.statsDelta[key]);
    }
  }
  return sum;
};

const ERA_RANK: Record<Era, number> = {
  Ancient: 0,
  Medieval: 1,
  Industrial: 2,
  Modern: 3,
  Digital: 4,
};

export const INVENTIONS: Invention[] = [
  // ─────────── ANCIENT ───────────
  {
    id: 'wheel',
    title: 'The Wheel',
    year: -3500,
    yearLabel: 'c. 3500 BC',
    era: 'Ancient',
    city: 'Uruk, Mesopotamia',
    country: 'Iraq',
    lat: 31.3244,
    lng: 45.6484,
    domain: 'Transportation',
    summary:
      'The potter\u2019s wheel and its transport offspring turned human and animal muscle into rolling momentum, collapsing the cost of moving goods over land. Every cart, wagon, turbine, and gear in 2026 still spins on this Sumerian idea.',
    dependencyPreview: 'Powers: All land freight, every vehicle axle, gears, turbines, and machinery',
    replacement:
      'Sledges on log rollers, pack animals, river barges, and human portage along maintained causeways.',
    tradeOffPositive:
      'Cities stay compact along navigable rivers, road networks never scar the landscape, and animal labor demand keeps agrarian economies local and resilient.',
    tradeOffNegative:
      'Overland trade slows to a crawl, famine relief moves at walking pace, and heavy machinery, gears, and turbines never emerge.',
    unaffected: ['Maritime sailing', 'Irrigation agriculture', 'Oral and written record-keeping'],
    statsDelta: {
      plasticPollution: -5,
      carbonEmissions: -30,
      computeMiniaturization: -10,
      globalTradeSpeed: -45,
      medicalLongevity: -12,
      repairabilityResilience: 25,
    },
  },
  {
    id: 'cuneiform',
    title: 'Writing (Cuneiform)',
    year: -3200,
    yearLabel: 'c. 3200 BC',
    era: 'Ancient',
    city: 'Uruk, Mesopotamia',
    country: 'Iraq',
    lat: 31.3244,
    lng: 45.6484,
    domain: 'Information',
    summary:
      'Sumerian temple scribes pressing wedge marks into clay created the first external memory of the human species \u2014 contracts, laws, and medicine that outlived their authors. Undo writing and civilization loses its ability to accumulate knowledge across generations.',
    dependencyPreview: 'Powers: Every book, contract, database, medical record, and source code file',
    replacement:
      'Knot records, memory specialists, oral genealogy chanters, and notched tally sticks guarded by temple casts.',
    tradeOffPositive:
      'Societies stay small and face-to-face with trusted human memory keepers, and no propaganda can outlive a single generation\u2019s retelling.',
    tradeOffNegative:
      'Law, science, and medicine cannot compound across generations \u2014 every civilization restarts from zero and population and expertise cap at tribal scale.',
    unaffected: ['Stone and metal toolmaking', 'Animal husbandry', 'Oral poetry and music'],
    statsDelta: {
      plasticPollution: 0,
      carbonEmissions: 0,
      computeMiniaturization: -20,
      globalTradeSpeed: -15,
      medicalLongevity: -25,
      repairabilityResilience: 5,
    },
  },
  {
    id: 'aqueducts',
    title: 'Roman Aqueducts',
    year: -312,
    yearLabel: '312 BC',
    era: 'Ancient',
    city: 'Rome',
    country: 'Italy',
    lat: 41.9028,
    lng: 12.4964,
    domain: 'Infrastructure',
    summary:
      'Gravity-fed stone channels delivered clean mountain water to million-person cities, powering baths, fountains, sewers, and public health itself. Modern piped water and sanitation are the direct descendants of this Roman engineering.',
    dependencyPreview: 'Powers: Municipal drinking water, sewer systems, public sanitation',
    replacement:
      'Wells, cisterns, river-bank water carriers, and hour-by-hour bucket brigades with untreated supply.',
    tradeOffPositive:
      'Human settlements stay small and scattered near springs, and no dense megacity can outgrow its local watershed.',
    tradeOffNegative:
      'Dense cities become nearly impossible \u2014 waterborne cholera and dysentery stay endemic and urban public health collapses.',
    unaffected: ['Roman road construction', 'Legion military organization', 'Concrete engineering'],
    statsDelta: {
      plasticPollution: 0,
      carbonEmissions: -8,
      computeMiniaturization: 0,
      globalTradeSpeed: -5,
      medicalLongevity: -40,
      repairabilityResilience: 15,
    },
  },
  {
    id: 'paper',
    title: 'Paper',
    year: 105,
    yearLabel: '105 AD',
    era: 'Ancient',
    city: 'Luoyang',
    country: 'China',
    lat: 34.6197,
    lng: 112.454,
    domain: 'Information',
    summary:
      'Cai Lun\u2019s mulberry-bark sheets made recorded knowledge cheap enough to spread beyond emperors and monasteries. Books, newspapers, currency, and ultimately the packaging industry all descend from Han-dynasty papermaking.',
    dependencyPreview: 'Powers: Books, currency, packaging, documents, cardboard logistics',
    replacement:
      'Parchment from managed herds, papyrus imports, silk and bamboo strips, and wax tablets for daily records.',
    tradeOffPositive:
      'Forests keep their pulp, everyday goods ship in returnable wooden crates, and information stays precious, deliberate, and slow to weaponize.',
    tradeOffNegative:
      'Literacy remains an elite luxury, mass education and cheap books never arrive, and administrative empires drown in the cost of recording anything.',
    unaffected: ['Sericulture and silk weaving', 'Imperial bureaucracy', 'Woodblock artistry'],
    statsDelta: {
      plasticPollution: 0,
      carbonEmissions: -10,
      computeMiniaturization: -25,
      globalTradeSpeed: -20,
      medicalLongevity: -15,
      repairabilityResilience: 10,
    },
  },
  {
    id: 'gunpowder',
    title: 'Gunpowder',
    year: 850,
    yearLabel: 'c. 850 AD',
    era: 'Ancient',
    city: "Xi'an",
    country: 'China',
    lat: 34.3416,
    lng: 108.9398,
    domain: 'Warfare',
    summary:
      'Tang-dynasty alchemists chasing elixirs instead cooked up the first chemical propellant, ending the age of sword-and-castle warfare. Firearms, artillery, mining explosives, and the entire modern chemistry of combustion trace back to this accident.',
    dependencyPreview: 'Powers: Firearms, artillery, mining and demolition explosives, combustion chemistry',
    replacement:
      'Composite bows, counterweight trebuchets, walled-city sieges, and armored knight castes dominating battlefields.',
    tradeOffPositive:
      'War stays bounded by sword reach, fortress architectures flourish as art, and no single chemical discovery hands small groups catastrophic firepower.',
    tradeOffNegative:
      'Mineral mining, canal building, and large-scale earthworks stay painfully slow without explosives.',
    unaffected: ['Shipbuilding and navigation', 'Silk-road trade caravans', 'Alchemy and early chemistry'],
    statsDelta: {
      plasticPollution: 0,
      carbonEmissions: -8,
      computeMiniaturization: -5,
      globalTradeSpeed: -18,
      medicalLongevity: -10,
      repairabilityResilience: 8,
    },
  },

  // ─────────── MEDIEVAL ───────────
  {
    id: 'compass',
    title: "Mariner's Compass",
    year: 1044,
    yearLabel: '1044',
    era: 'Medieval',
    city: 'Kaifeng',
    country: 'China',
    lat: 34.7976,
    lng: 114.3076,
    domain: 'Navigation',
    summary:
      'Song-dynasty geomancers\u2019 lodestone needle, adapted for open-sea navigation, let sailors hold a course out of sight of land. The age of exploration, global trade routes, and modern navigation satellites all begin with this magnetized needle.',
    dependencyPreview: 'Powers: Ocean shipping lanes, aviation headings, surveying, GPS fallback',
    replacement:
      'Coastal-hugging navigation, celestial star tables, sounding leads, and pilots guiding ships port-to-port.',
    tradeOffPositive:
      'Oceans stay genuinely dangerous to cross, coastal cultures flourish, and no global colonial empires can project power across open water.',
    tradeOffNegative:
      'Intercontinental trade shrinks to monsoon-dependent seasonal routes and the world map stays full of blanks for centuries longer.',
    unaffected: ['Cartography of known lands', 'Astronomy and star charts', 'Shipbuilding craft'],
    statsDelta: {
      plasticPollution: 0,
      carbonEmissions: -15,
      computeMiniaturization: 0,
      globalTradeSpeed: -50,
      medicalLongevity: -5,
      repairabilityResilience: 10,
    },
  },
  {
    id: 'mechanical-clock',
    title: 'Mechanical Clock',
    year: 1330,
    yearLabel: 'c. 1330',
    era: 'Medieval',
    city: 'St Albans',
    country: 'England',
    lat: 51.752,
    lng: -0.336,
    domain: 'Engineering',
    summary:
      'Medieval tower escapements sliced the day into identical mechanical hours, teaching Europe to organize life by the machine instead of the sun. Factory shifts, synchronized transport, and precision machining all descend from geared timekeeping.',
    dependencyPreview: 'Powers: Work shifts, train timetables, synchronized networks, precision machining',
    replacement:
      'Sun dials, water clocks, bell towers calling the hours, and night-watch candles marked by hand.',
    tradeOffPositive:
      'Life follows seasonal and solar rhythms again, and no wage system can bill hours that nobody can measure.',
    tradeOffNegative:
      'Coordinated action across distance becomes nearly impossible \u2014 science, industry, and logistics lose the shared precision heartbeat they run on.',
    unaffected: ['Gothic cathedral engineering', 'University guilds', 'Campanology and bell founding'],
    statsDelta: {
      plasticPollution: 0,
      carbonEmissions: -5,
      computeMiniaturization: -30,
      globalTradeSpeed: -25,
      medicalLongevity: -10,
      repairabilityResilience: 15,
    },
  },
  {
    id: 'printing-press',
    title: 'Printing Press',
    year: 1440,
    yearLabel: '1440',
    era: 'Medieval',
    city: 'Mainz',
    country: 'Germany',
    lat: 49.9929,
    lng: 8.2473,
    domain: 'Information',
    summary:
      'Gutenberg\u2019s movable-type press made identical copies of ideas affordable at scale, igniting mass literacy, the Reformation, and scientific acceleration. Every newspaper, textbook, and eventually digital publication is downstream of Mainz.',
    dependencyPreview: 'Powers: Books, newspapers, mass education, scientific journals, packaging print',
    replacement:
      'Scriptorium monks, paid copyist workshops, woodblock printing for luxury editions, and town-crier news networks.',
    tradeOffPositive:
      'Ideas stay scarce and conversation stays local, rumors cannot replicate a thousandfold overnight, and churches and guilds keep knowledge curated.',
    tradeOffNegative:
      'Literacy stays below five percent, science crawls without reproducible papers, and mass education never lifts populations out of poverty.',
    unaffected: ['Oil painting and engraving', 'University lecture tradition', 'Postal rider networks'],
    statsDelta: {
      plasticPollution: 0,
      carbonEmissions: -5,
      computeMiniaturization: -40,
      globalTradeSpeed: -25,
      medicalLongevity: -30,
      repairabilityResilience: 5,
    },
  },

  // ─────────── INDUSTRIAL ───────────
  {
    id: 'telescope',
    title: 'The Telescope',
    year: 1608,
    era: 'Industrial',
    city: 'Middelburg',
    country: 'Netherlands',
    lat: 51.4988,
    lng: 3.6106,
    domain: 'Science',
    summary:
      'Dutch spectacle-makers and Galileo turned stacked lenses toward the sky and the cosmos stopped being doctrine and became data. Modern astronomy, optics, and the entire evidence-based worldview trace to that first spyglass.',
    dependencyPreview: 'Powers: All optical instruments, cameras, microscopy, space observatories',
    replacement:
      'Naked-eye star catalogs, armillary spheres, and camera obscura chambers used for observation only.',
    tradeOffPositive:
      'The night sky stays a realm of wonder rather than a mapped resource, and no orbital telescope ever photographs anything for anyone.',
    tradeOffNegative:
      'Galileo’s evidence for a heliocentric solar system never arrives, and physics, navigation science, and cosmology stall for centuries.',
    unaffected: ['Navigation by sextant', 'Printing and book trade', 'Lens-based eyeglasses'],
    statsDelta: {
      plasticPollution: 0,
      carbonEmissions: 0,
      computeMiniaturization: -20,
      globalTradeSpeed: -5,
      medicalLongevity: -8,
      repairabilityResilience: 0,
    },
  },
  {
    id: 'steam-engine',
    title: 'Steam Engine',
    year: 1712,
    yearLabel: '1712',
    era: 'Industrial',
    city: 'Dudley',
    country: 'England',
    lat: 52.5124,
    lng: -2.0811,
    domain: 'Energy',
    summary:
      'Newcomen\u2019s coal-fired engine let humans pump water, spin mills, and drive pistons without wind, water, or muscle \u2014 the founding stroke of the Industrial Revolution. Power plants, locomotives, and every heat engine still borrow its blueprint.',
    dependencyPreview: 'Powers: Railways, factories, power stations, every heat engine on Earth',
    replacement:
      'Water wheels on every reliable stream, windmills, horse gin engines, and strictly riverside factory siting.',
    tradeOffPositive:
      'The coal age largely never arrives \u2014 skies stay clear, rivers run clean, and industry stays decentralized along waterways.',
    tradeOffNegative:
      'Industrial output, railways, and mechanized agriculture stall for two centuries, holding global living standards near pre-industrial levels.',
    unaffected: ['Textile handcraft guilds', 'Canal barge freight', 'Iron smelting with charcoal'],
    statsDelta: {
      plasticPollution: 0,
      carbonEmissions: -45,
      computeMiniaturization: -25,
      globalTradeSpeed: -40,
      medicalLongevity: -12,
      repairabilityResilience: 18,
    },
  },
  {
    id: 'vaccination',
    title: 'Vaccination',
    year: 1796,
    yearLabel: '1796',
    era: 'Industrial',
    city: 'Berkeley, Gloucestershire',
    country: 'England',
    lat: 51.69,
    lng: -2.458,
    domain: 'Medicine',
    summary:
      'Edward Jenner\u2019s cowpox experiment proved the body could be trained against disease before meeting it, birthing immunology. Smallpox eradication, childhood vaccine schedules, and pandemic response all descend from that country inoculation.',
    dependencyPreview: 'Powers: Childhood immunization, pandemic defense, eradication campaigns',
    replacement:
      'Isolation houses, variolation risk-taking, quarantine fleets, and herbal preventives of unproven worth.',
    tradeOffPositive:
      'Populations stay lean and spread out, and no pathogen can ride dense, vaccinated cities as its breeding ground.',
    tradeOffNegative:
      'Epidemics return generation after generation \u2014 smallpox, polio, and measles keep childhood mortality brutal and cities death-trapped.',
    unaffected: ['Anesthesia and surgery', 'Sanitation engineering', 'Microscopy'],
    statsDelta: {
      plasticPollution: 0,
      carbonEmissions: -3,
      computeMiniaturization: 0,
      globalTradeSpeed: -12,
      medicalLongevity: -55,
      repairabilityResilience: 5,
    },
  },
  {
    id: 'refrigeration',
    title: 'Mechanical Refrigeration',
    year: 1834,
    yearLabel: '1834',
    era: 'Industrial',
    city: 'Perth Amboy, New Jersey',
    country: 'USA',
    lat: 40.5104,
    lng: -74.2795,
    domain: 'Food & Chemistry',
    summary:
      'Jacob Perkins\u2019 vapor-compression loop made cold a machine product instead of a season, transforming food, medicine, and comfort. Supermarkets, cold-chain vaccines, and air conditioning all run on this cycle.',
    dependencyPreview: 'Powers: Food cold chain, vaccine storage, air conditioning, frozen logistics',
    replacement:
      'Ice harvested and stored in sawdust houses, salted and smoked provisions, root cellars, and daily market shopping.',
    tradeOffPositive:
      'Seasonal eating returns, refrigerant chemicals never pollute the atmosphere, and local daily markets anchor community food culture.',
    tradeOffNegative:
      'Food spoilage wastes a third of harvests, vaccines and insulin cannot travel, and heat-wave mortality soars without air conditioning.',
    unaffected: ['Pickling and fermentation', 'Ice trade logistics', 'Stove and oven heating'],
    statsDelta: {
      plasticPollution: 0,
      carbonEmissions: -15,
      computeMiniaturization: -5,
      globalTradeSpeed: -30,
      medicalLongevity: -35,
      repairabilityResilience: 15,
    },
  },
  {
    id: 'telegraph',
    title: 'Electric Telegraph',
    year: 1837,
    yearLabel: '1837',
    era: 'Industrial',
    city: 'London',
    country: 'England',
    lat: 51.5074,
    lng: -0.1278,
    domain: 'Communication',
    summary:
      'Wheatstone, Cooke, and Morse separated communication from transportation, letting a message outrun any horse, ship, or train for the first time in history. Every wire, radio, and internet packet is this idea wearing new clothes.',
    dependencyPreview: 'Powers: Instant messaging, financial tickers, network synchronization, telephony',
    replacement:
      'Rider relays, semaphore hilltop towers, homing pigeons, and messages sailing with the mail ships.',
    tradeOffPositive:
      'Markets stay local and deliberate, distant powers cannot coordinate empires in real time, and correspondence regains the weight of intention.',
    tradeOffNegative:
      'News, prices, and disaster relief travel at the speed of paper, and no synchronized rail, financial, or emergency network can exist.',
    unaffected: ['Printing and journalism', 'Rail and steamship transport', 'Postal systems'],
    statsDelta: {
      plasticPollution: 0,
      carbonEmissions: -5,
      computeMiniaturization: -30,
      globalTradeSpeed: -25,
      medicalLongevity: -8,
      repairabilityResilience: 10,
    },
  },
  {
    id: 'power-grid',
    title: 'Electric Power Grid',
    year: 1882,
    yearLabel: '1882',
    era: 'Industrial',
    city: 'Menlo Park, New Jersey',
    country: 'USA',
    lat: 40.3299,
    lng: -74.614,
    domain: 'Energy',
    summary:
      'Edison\u2019s Pearl Street station turned electricity from a laboratory curiosity into a utility you plug into, launching centralized generation and distribution. Every hospital, data center, and home outlet in 2026 hangs on this grid.',
    dependencyPreview: 'Powers: Homes, hospitals, industry, data centers, every rechargeable device',
    replacement:
      'Local batteries, gas lamps, steam-and-belt factory shafting, and house-by-house generators for the wealthy.',
    tradeOffPositive:
      'Energy stays radically local and small-scale, and no continent-wide blackout, grid collapse, or single point of failure can ever exist.',
    tradeOffNegative:
      'Electric light, refrigeration, radio, and computing become impossible at scale, freezing civilization at a gaslit evening standard.',
    unaffected: ['Mechanical computing research', 'Gas lighting industry', 'Steam turbine theory'],
    statsDelta: {
      plasticPollution: -5,
      carbonEmissions: -40,
      computeMiniaturization: -60,
      globalTradeSpeed: -30,
      medicalLongevity: -35,
      repairabilityResilience: 25,
    },
  },
  {
    id: 'automobile',
    title: 'The Automobile',
    year: 1886,
    yearLabel: '1886',
    era: 'Industrial',
    city: 'Mannheim',
    country: 'Germany',
    lat: 49.4875,
    lng: 8.466,
    domain: 'Transportation',
    summary:
      'Karl Benz\u2019s single-cylinder Patent-Motorwagen put a personal engine on wheels and rewired cities, economies, and daily life around individual mobility. Highways, suburbs, and global car culture all start in that Mannheim workshop.',
    dependencyPreview: 'Powers: Personal mobility, road freight, ambulance services, ride apps',
    replacement:
      'Streetcar and rail networks, bicycles, horse-drawn cabs, and cities rebuilt around walkable transit corridors.',
    tradeOffPositive:
      'Cities grow dense around rail lines instead of parking lots, traffic deaths and smog never arrive, and mass transit absorbs the investment.',
    tradeOffNegative:
      'Door-to-door mobility, rural emergency medicine, and suburban living never materialize, stranding populations far from opportunity.',
    unaffected: ['Railway networks', 'Internal combustion marine engines', 'Motorcycle engineering'],
    statsDelta: {
      plasticPollution: -15,
      carbonEmissions: -25,
      computeMiniaturization: -5,
      globalTradeSpeed: -15,
      medicalLongevity: -8,
      repairabilityResilience: 20,
    },
  },
  {
    id: 'anesthesia',
    title: 'Anesthesia (Ether)',
    year: 1846,
    era: 'Industrial',
    city: 'Boston, Massachusetts',
    country: 'USA',
    lat: 42.3601,
    lng: -71.0589,
    domain: 'Medicine',
    summary:
      'The first public demonstration of ether at Massachusetts General Hospital made surgery painless, splitting the history of medicine in two. Every operating room, dentist chair, and childbirth ward in 2026 depends on it.',
    dependencyPreview: 'Powers: All modern surgery, dentistry, childbirth care, pain management',
    replacement:
      'Alcohol numbing, opium and laughing gas dosing, bite-blocks, mesmerism, and brute-speed surgery on screaming patients.',
    tradeOffPositive:
      'Surgery stays rare and cautiously chosen, opioid mass-dependence never develops, and pain remains a signal the body keeps.',
    tradeOffNegative:
      'Complex surgery, oncology, transplant, and safe childbirth medicine collapse — operations become last-resort torture and mortality soars.',
    unaffected: ['Antiseptic technique', 'Anatomy and pathology science', 'Herbal pharmacology'],
    statsDelta: {
      plasticPollution: 0,
      carbonEmissions: 0,
      computeMiniaturization: 0,
      globalTradeSpeed: -3,
      medicalLongevity: -45,
      repairabilityResilience: 5,
    },
  },
  {
    id: 'telephone',
    title: 'The Telephone',
    year: 1876,
    era: 'Industrial',
    city: 'Boston, Massachusetts',
    country: 'USA',
    lat: 42.3584,
    lng: -71.0598,
    domain: 'Communication',
    summary:
      'Bell’s accidental “Mr. Watson, come here” turned the human voice into an electrical signal that crossed wires and continents. The global telephone network became the first real-time nervous system of civilization — and the substrate the internet later rode on.',
    dependencyPreview: 'Powers: Voice networks, mobile telephony, dial-up infrastructure, emergency 911',
    replacement:
      'Telegraph key offices, handwritten letters, pneumatic tube messages, and human switchboard couriers.',
    tradeOffPositive:
      'Conversation regains permanence and distance, voice phishing and robocalls never exist, and written correspondence flourishes as the medium of record.',
    tradeOffNegative:
      'Real-time voice coordination, emergency calling, and remote business relationships vanish, and the audio infrastructure later needed for broadcasting and data modems is never built.',
    unaffected: ['Telegraph networks', 'Radio broadcasting research', 'Postal systems'],
    statsDelta: {
      plasticPollution: 0,
      carbonEmissions: -5,
      computeMiniaturization: -20,
      globalTradeSpeed: -20,
      medicalLongevity: -12,
      repairabilityResilience: 10,
    },
  },
  {
    id: 'radio',
    title: 'Radio Transmission',
    year: 1895,
    era: 'Industrial',
    city: 'Bologna',
    country: 'Italy',
    lat: 44.4942,
    lng: 11.3464,
    domain: 'Communication',
    summary:
      'Marconi’s spark-gap transmitter proved information could ride invisible electromagnetic waves through open air. Broadcasting, radar, satellite links, and wireless everything descend from that first hilltop burst.',
    dependencyPreview: 'Powers: Broadcasting, Wi-Fi, cellular networks, radar, satellite communication',
    replacement:
      'Wired telegraph and telephone lines, physical newsprint distribution, and harbor signal-flag towers.',
    tradeOffPositive:
      'The electromagnetic spectrum stays silent — no propaganda broadcasts, no constant ambient radiation, and communication becomes a deliberate act again.',
    tradeOffNegative:
      'Ships cannot call for help mid-ocean, aviation loses radar and control, and every wireless technology from broadcasting to Wi-Fi and GPS is unborn.',
    unaffected: ['Telephone line networks', 'Electrical power distribution', 'Newspaper press chains'],
    statsDelta: {
      plasticPollution: 0,
      carbonEmissions: -8,
      computeMiniaturization: -35,
      globalTradeSpeed: -25,
      medicalLongevity: -18,
      repairabilityResilience: 10,
    },
  },
  {
    id: 'airplane',
    title: 'The Airplane',
    year: 1903,
    yearLabel: '1903',
    era: 'Industrial',
    city: 'Kitty Hawk, North Carolina',
    country: 'USA',
    lat: 36.0678,
    lng: -75.7055,
    domain: 'Transportation',
    summary:
      'The Wright brothers\u2019 12-second hop at Kitty Hawk cracked powered, controlled heavier-than-air flight. Intercontinental travel, overnight freight, jet engineering, and air combat all take flight from those sand dunes.',
    dependencyPreview: 'Powers: Intercontinental travel, air freight, medical evacuation, satellite launch heritage',
    replacement:
      'Luxury ocean liner crossings, airships for premium routes, high-speed rail continents, and weeks-long mail delivery.',
    tradeOffPositive:
      'Exotic pathogens cannot circle the globe in a day, long-distance travel stays an occasion rather than a habit, and aviation emissions never exist.',
    tradeOffNegative:
      'Continent-hopping takes days by sea, disaster relief and organ transplant chains lose their air bridge, and the world feels vast again.',
    unaffected: ['Zeppelin and airship technology', 'Helicopter rotor theory', 'Flight physics science'],
    statsDelta: {
      plasticPollution: -5,
      carbonEmissions: -20,
      computeMiniaturization: -5,
      globalTradeSpeed: -35,
      medicalLongevity: -12,
      repairabilityResilience: 10,
    },
  },

  // ─────────── MODERN ───────────
  {
    id: 'bakelite',
    title: 'Synthetic Plastics (Bakelite)',
    year: 1907,
    era: 'Modern',
    city: 'Yonkers, New York',
    country: 'USA',
    lat: 40.9312,
    lng: -73.8987,
    domain: 'Materials',
    summary:
      'Leo Baekeland\u2019s heat-resistant synthetic resin launched the age of moldable, mass-produced materials, putting cheap polymer goods into every factory and home. Modern medicine, electronics, and packaging all still rest on the plastic industry it started.',
    dependencyPreview: 'Powers: Single-use packaging, medical polymers, electronics casings',
    replacement:
      'Molded wood-pulp composites, borosilicate glass, stamped aluminum, natural rubber, and shellac resins.',
    tradeOffPositive:
      'Ocean and soil microplastic pollution nearly vanishes, and consumer goods are built from durable, repairable natural materials.',
    tradeOffNegative:
      'Heavier glass and metal packaging raises freight fuel emissions and sharply increases the cost of sterile medical packaging and cheap consumer goods.',
    unaffected: ['Orbital rocket propulsion', 'Semiconductor physics', 'Wireless radio protocols'],
    statsDelta: {
      plasticPollution: -92,
      carbonEmissions: 24,
      computeMiniaturization: -18,
      globalTradeSpeed: -12,
      medicalLongevity: -8,
      repairabilityResilience: 34,
    },
    butterflyTimeline: [
      {
        era: '1922 (+15 Yrs)',
        title: 'Shellac & Wood-Pulp Molding Boom',
        impact: 'Radio cabinets, electrical insulators, and household dials scale with pressed wood-pulp and natural shellac instead of synthetic phenolic resin.',
        status: 'adapted',
      },
      {
        era: '1942 (+35 Yrs)',
        title: 'Glass & Aluminum Wartime Bottleneck',
        impact: 'Without petrochemical polymers, wartime parachutes, medical tubing, and rations rely on silk, vulcanized rubber, and heavy borosilicate glass.',
        status: 'rewritten',
      },
      {
        era: '1967 (+60 Yrs)',
        title: 'Deposit-Return Supermarkets',
        impact: 'Single-use packaging never takes over retail; standardized glass bottles and waxed-paper cartons dominate grocery logistics.',
        status: 'adapted',
      },
      {
        era: '2026 Outcome',
        title: 'Zero Microplastic Oceans, Heavier Freight',
        impact: 'Marine ecosystems remain free of synthetic microplastics, while electronics and sterile medicine cost more due to glass, metal, and ceramic casings. Orbital rocket propulsion remains untouched.',
        status: 'unaffected',
      },
    ],
  },
  {
    id: 'ammonia',
    title: 'Haber-Bosch Ammonia Process',
    year: 1909,
    era: 'Modern',
    city: 'Karlsruhe',
    country: 'Germany',
    lat: 49.0069,
    lng: 8.4037,
    domain: 'Agriculture',
    summary:
      'Fritz Haber and Carl Bosch industrialized nitrogen fixation, synthesizing fertilizer from air and fueling a global population explosion. Undoing it rolls back the food surplus that sustains eight billion people.',
    dependencyPreview: 'Powers: Industrial fertilizer, global grain yields, modern intensive farming',
    replacement:
      'Precision nitrogen-fixing crop rotation, bio-engineered soil microbes, and urban vertical algae and legume farms.',
    tradeOffPositive:
      'Industrial fertilizer runoff and agricultural nitrous emissions plunge, and rivers and coastal seas recover from dead zones.',
    tradeOffNegative:
      'Global food production falls back on localized bio-agriculture with tighter urban farming loops and far thinner caloric margins.',
    unaffected: ['Digital computing', 'Aviation', 'Wireless telecommunications'],
    statsDelta: {
      plasticPollution: -8,
      carbonEmissions: -35,
      computeMiniaturization: 0,
      globalTradeSpeed: -22,
      medicalLongevity: -18,
      repairabilityResilience: 30,
    },
    butterflyTimeline: [
      {
        era: '1924 (+15 Yrs)',
        title: 'Guano & Legume Rotation Limits',
        impact: 'Global grain yields hit a hard ceiling as nations compete over Chilean nitrate reserves and expand clover-legume crop rotations.',
        status: 'rewritten',
      },
      {
        era: '1944 (+35 Yrs)',
        title: 'Bio-Soil & Composting Institutes',
        impact: 'Agricultural science pivots early toward nitrogen-fixing Rhizobium microbes and municipal nutrient-recovery loops.',
        status: 'adapted',
      },
      {
        era: '1969 (+60 Yrs)',
        title: 'Slower Urbanization Curve',
        impact: 'Without cheap synthetic fertilizer, a larger share of the workforce stays in regional bio-agriculture, keeping cities denser and smaller.',
        status: 'rewritten',
      },
      {
        era: '2026 Outcome',
        title: 'Clean Rivers & Tighter Caloric Margins',
        impact: 'Coastal dead zones and nitrous oxide emissions drop dramatically, while global food security depends on vertical algae farms. Digital computing and aviation advance unaffected.',
        status: 'unaffected',
      },
    ],
  },
  {
    id: 'assembly-line',
    title: 'Moving Assembly Line',
    year: 1913,
    era: 'Modern',
    city: 'Highland Park, Michigan',
    country: 'USA',
    lat: 42.4098,
    lng: -83.0994,
    domain: 'Manufacturing',
    summary:
      'Ford’s moving line chopped the assembly of a Model T from twelve hours to ninety-three minutes, defining mass production itself. Every factory, fast-food kitchen, and scalable service workflow in 2026 borrows its logic.',
    dependencyPreview: 'Powers: Mass manufacturing, affordable cars, electronics assembly, fast food logistics',
    replacement:
      'Station-build craftsmanship, skilled artisan workshops, small-batch batch production, and guild-paced manufacturing.',
    tradeOffPositive:
      'Products are built to last and to be repaired by their makers, artisan manufacturing revives, and repetitive drudgery never defines factory work.',
    tradeOffNegative:
      'Cars, appliances, and electronics stay luxury goods for the rich, and the mass prosperity, wages, and product abundance of the consumer era never arrive.',
    unaffected: ['Rail freight logistics', 'Precision machining', 'Steel and chemical industries'],
    statsDelta: {
      plasticPollution: -20,
      carbonEmissions: -15,
      computeMiniaturization: -40,
      globalTradeSpeed: -25,
      medicalLongevity: -15,
      repairabilityResilience: 45,
    },
  },
  {
    id: 'rocketry',
    title: 'Liquid-Fuel Rocketry',
    year: 1926,
    era: 'Modern',
    city: 'Auburn, Massachusetts',
    country: 'USA',
    lat: 42.0848,
    lng: -71.8281,
    domain: 'Space',
    summary:
      'Robert Goddard\u2019s gasoline-and-liquid-oxygen rocket rose 41 feet into a Massachusetts snowfield and proved spaceflight was engineering, not fantasy. Every satellite, crewed mission, and Mars probe since is his 1926 flight repeated with better budgets.',
    dependencyPreview: 'Powers: All satellites, GPS, weather forecasting, space science, orbital communications',
    replacement:
      'High-altitude balloon observatories, ground-based radar chains, and stratospheric gun-launched sounding shells.',
    tradeOffPositive:
      'Orbit stays pristine \u2014 no space debris field, no orbital surveillance grids, and the night sky belongs to the stars alone.',
    tradeOffNegative:
      'Weather satellites, GPS, global broadcasting, and Earth-science missions never fly \u2014 humanity stays trapped under its own clouds.',
    unaffected: ['Aircraft jet propulsion', 'Telescope astronomy', 'Radio communication'],
    statsDelta: {
      plasticPollution: -5,
      carbonEmissions: -3,
      computeMiniaturization: -10,
      globalTradeSpeed: -10,
      medicalLongevity: -5,
      repairabilityResilience: 5,
    },
  },
  {
    id: 'penicillin',
    title: 'Penicillin (Antibiotics)',
    year: 1928,
    era: 'Modern',
    city: 'London',
    country: 'United Kingdom',
    lat: 51.5171,
    lng: -0.1743,
    domain: 'Medicine',
    summary:
      'Fleming\u2019s mold-derived penicillin made routine bacterial infections survivable and unlocked modern surgery, chemotherapy, and intensive care. Without it, a simple scratch can once again be a death sentence.',
    dependencyPreview: 'Powers: Surgery, chemotherapy, organ transplants, intensive care medicine',
    replacement:
      'Bacteriophage therapy, intensive antiseptic protocols, sulfonamide derivatives, and early monoclonal immune serums.',
    tradeOffPositive:
      'Hospitals pioneer hyper-clean architecture and precision phage labs decades ahead of schedule, and antibiotic resistance never emerges as a crisis.',
    tradeOffNegative:
      'Routine bacterial infections and post-surgical sepsis remain far deadlier, cutting decades off average medical longevity worldwide.',
    unaffected: ['Microprocessors', 'Global telecommunications', 'Renewable energy grids'],
    statsDelta: {
      plasticPollution: 0,
      carbonEmissions: -6,
      computeMiniaturization: 0,
      globalTradeSpeed: -10,
      medicalLongevity: -58,
      repairabilityResilience: 5,
    },
    butterflyTimeline: [
      {
        era: '1943 (+15 Yrs)',
        title: 'Wartime Phage & Sulfa Surge',
        impact: 'Field hospitals rely on bacteriophage cocktails, sulfonamide compounds, and aggressive UV/antiseptic sterilization to fight wound sepsis.',
        status: 'adapted',
      },
      {
        era: '1963 (+35 Yrs)',
        title: 'Surgical & Transplant Bottleneck',
        impact: 'Elective surgeries, joint replacements, and organ transplants remain high-risk procedures due to post-operative bacterial infection.',
        status: 'rewritten',
      },
      {
        era: '1988 (+60 Yrs)',
        title: 'Hyper-Clean Hospital Architecture',
        impact: 'Copper-alloy wards, positive-pressure isolation suites, and precision phage libraries become standard decades earlier.',
        status: 'adapted',
      },
      {
        era: '2026 Outcome',
        title: 'No Antibiotic Resistance, Lower Longevity',
        impact: 'Superbugs never emerge as a clinical crisis, but routine bacterial infections keep global life expectancy decades lower. Microprocessors and telecommunications remain unaffected.',
        status: 'unaffected',
      },
    ],
  },
  {
    id: 'fission',
    title: 'Nuclear Fission',
    year: 1938,
    era: 'Modern',
    city: 'Berlin',
    country: 'Germany',
    lat: 52.52,
    lng: 13.405,
    domain: 'Energy',
    summary:
      'Hahn, Strassmann, and Meitner cracked the uranium atom in a Berlin lab, releasing a million times the energy of chemistry. Nuclear power, radiological medicine, and the deterrence architecture of 2026 all follow from that discovery.',
    dependencyPreview: 'Powers: Baseload nuclear plants, radiotherapy, medical isotopes, naval propulsion',
    replacement:
      'Gigascale coal and gas plants, early renewables, and fear-based deterrence balanced purely by conventional arms.',
    tradeOffPositive:
      'No reactor accidents, no waste repositories, and no atomic arsenals \u2014 the mushroom cloud never enters the human imagination.',
    tradeOffNegative:
      'Coal and gas burn unchecked for decades longer, radiotherapy for cancer and nuclear medicine stall, and clean baseload power vanishes from the grid.',
    unaffected: ['Solar and wind renewables', 'Particle physics research', 'X-ray imaging'],
    statsDelta: {
      plasticPollution: 0,
      carbonEmissions: 40,
      computeMiniaturization: -5,
      globalTradeSpeed: -5,
      medicalLongevity: -12,
      repairabilityResilience: 5,
    },
  },
  {
    id: 'transistor',
    title: 'The Transistor',
    year: 1947,
    era: 'Modern',
    city: 'Murray Hill, New Jersey',
    country: 'USA',
    lat: 40.6951,
    lng: -74.4013,
    domain: 'Computing',
    summary:
      'The transistor replaced fragile vacuum tubes with tiny, reliable solid-state switches, enabling every chip in modern civilization. Undoing it removes the foundation of smartphones, cloud data centers, and consumer AI.',
    dependencyPreview: 'Powers: Every CPU, smartphone, GPU cluster, and memory chip on Earth',
    replacement:
      'Miniaturized cold-cathode vacuum relays, magnetic-core logic, and early optical and fluidic computing mainframes.',
    tradeOffPositive:
      'Room-sized modular machines are dramatically easier to repair and understand, and mass digital surveillance never becomes technically feasible.',
    tradeOffNegative:
      'Smartphones, pocket computers, and modern cloud AI never shrink to consumer scale, freezing computing power at the level of 1950s mainframes.',
    unaffected: ['Antibiotics', 'Vaccines', 'Aviation aerodynamics', 'Container shipping'],
    statsDelta: {
      plasticPollution: -10,
      carbonEmissions: 18,
      computeMiniaturization: -85,
      globalTradeSpeed: -25,
      medicalLongevity: -5,
      repairabilityResilience: 62,
    },
    butterflyTimeline: [
      {
        era: '1962 (+15 Yrs)',
        title: 'Cold-Cathode & Magnetic Core Era',
        impact: 'Instead of silicon ICs, engineers refine miniature cold-cathode vacuum tubes and magnetic-core logic for room-sized mainframes.',
        status: 'adapted',
      },
      {
        era: '1982 (+35 Yrs)',
        title: 'No Personal Computer Revolution',
        impact: 'Homes and offices never get desktop PCs; citizens access shared municipal time-sharing terminals over copper lines.',
        status: 'rewritten',
      },
      {
        era: '2007 (+60 Yrs)',
        title: 'Optical & Fluidic Logic Labs',
        impact: 'High-speed computing remains confined to specialized national optical-switching centers, leaving consumer devices analog and mechanical.',
        status: 'rewritten',
      },
      {
        era: '2026 Outcome',
        title: 'Repairable Analog World, No Cloud AI',
        impact: 'Consumer hardware is modular and lasts decades, and mass digital surveillance never materializes—while container shipping and vaccines operate unaffected.',
        status: 'unaffected',
      },
    ],
  },
  {
    id: 'container',
    title: 'Standardized Shipping Container',
    year: 1956,
    era: 'Modern',
    city: 'Newark, New Jersey',
    country: 'USA',
    lat: 40.6895,
    lng: -74.1745,
    domain: 'Logistics',
    summary:
      'Malcom McLean\u2019s steel box standardized global cargo, collapsing freight costs and fusing distant continents into a single supply chain. Undoing it dissolves the just-in-time world economy that 2026 depends on.',
    dependencyPreview: 'Powers: Global e-commerce, just-in-time manufacturing, supermarket logistics',
    replacement:
      'Break-bulk cargo holds, automated palletized rail-ferries, and decentralized regional micro-factories.',
    tradeOffPositive:
      'Local manufacturing and regional supply resilience surge while transoceanic bunker-fuel emissions drop sharply.',
    tradeOffNegative:
      'Intercontinental shipping slows dramatically and imported goods cost far more, ending the era of globally abundant, cheap merchandise.',
    unaffected: ['Biomedical research', 'Personal computing', 'Space telescopes'],
    statsDelta: {
      plasticPollution: -15,
      carbonEmissions: -28,
      computeMiniaturization: -5,
      globalTradeSpeed: -68,
      medicalLongevity: -4,
      repairabilityResilience: 54,
    },
    butterflyTimeline: [
      {
        era: '1971 (+15 Yrs)',
        title: 'Break-Bulk Ports Stay Labor-Intensive',
        impact: 'Coastal dockyards remain bustling hubs of specialized stevedores loading palletized cargo holds rather than automated gantry cranes.',
        status: 'rewritten',
      },
      {
        era: '1991 (+35 Yrs)',
        title: 'Regional Micro-Factory Networks',
        impact: 'Because transoceanic freight stays slow and costly, apparel, appliances, and electronics are manufactured close to local markets.',
        status: 'adapted',
      },
      {
        era: '2016 (+60 Yrs)',
        title: 'No Just-In-Time Fragility',
        impact: 'Cities maintain deeper local warehouses and rail-ferry corridors, avoiding single-point global supply-chain choke points.',
        status: 'adapted',
      },
      {
        era: '2026 Outcome',
        title: 'Local Resilience, Costlier Imports',
        impact: 'Ocean bunker-fuel emissions drop and regional economies thrive, though imported goods are expensive. Biomedical research and personal computing stay unaffected.',
        status: 'unaffected',
      },
    ],
  },
  {
    id: 'contraceptive-pill',
    title: 'The Contraceptive Pill',
    year: 1960,
    era: 'Modern',
    city: 'Skokie, Illinois',
    country: 'USA',
    lat: 42.0324,
    lng: -87.7416,
    domain: 'Medicine',
    summary:
      'The 1960 approval of Enovid gave humanity a cheap, reliable, woman-controlled way to decouple sex from reproduction. Family size, women’s workforce participation, and global demographic trends all pivot on this pill.',
    dependencyPreview: 'Powers: Family planning, hormonal medicine, demographic trends, women’s workforce participation',
    replacement:
      'Condoms, diaphragms, rhythm-method tracking, surgical sterilization, and back-alley termination networks.',
    tradeOffPositive:
      'Hormonal medication never enters the water supply, and population growth follows slower, more localized paths without pharmaceutical dependence.',
    tradeOffNegative:
      'Unplanned fertility stays the default, women’s mass entry into higher education and careers is delayed by decades, and poverty cycles deepen worldwide.',
    unaffected: ['Condom manufacturing', 'Maternal medicine', 'Demographic science'],
    statsDelta: {
      plasticPollution: 5,
      carbonEmissions: 15,
      computeMiniaturization: 0,
      globalTradeSpeed: -5,
      medicalLongevity: -20,
      repairabilityResilience: 5,
    },
  },
  {
    id: 'led',
    title: 'The Light-Emitting Diode (LED)',
    year: 1962,
    era: 'Modern',
    city: 'Syracuse, New York',
    country: 'USA',
    lat: 43.0481,
    lng: -76.1474,
    domain: 'Electronics',
    summary:
      'Nick Holonyak’s first visible-light diode made electricity shine without heat or filament, and his students later gave us the white LED. Every screen backlight, status light, streetlamp, and efficient bulb in 2026 glows from his lab bench.',
    dependencyPreview: 'Powers: Screens and backlights, indicator lights, LED street and home lighting, fiber-optic links',
    replacement:
      'Incandescent bulbs, neon and fluorescent tubes, cathode-ray-tube displays, and gas-plasma indicator lamps.',
    tradeOffPositive:
      'Warm filament light dominates the nightscape, bluish LED circadian disruption never occurs, and bulky repairable displays keep electronics fixable at home.',
    tradeOffNegative:
      'Lighting consumes five times the electricity, flat-panel displays, cheap indicators, and long-life rural lighting are never born, stranding off-grid development.',
    unaffected: ['Semiconductor logic and memory', 'Power grid engineering', 'Laser research'],
    statsDelta: {
      plasticPollution: -5,
      carbonEmissions: 25,
      computeMiniaturization: -20,
      globalTradeSpeed: -5,
      medicalLongevity: -5,
      repairabilityResilience: 20,
    },
  },
  {
    id: 'arpanet',
    title: 'Packet-Switched Internet (ARPANET)',
    year: 1969,
    era: 'Modern',
    city: 'Los Angeles, California',
    country: 'USA',
    lat: 34.0689,
    lng: -118.4453,
    domain: 'Information',
    summary:
      'UCLA\u2019s first ARPANET node proved that computers could chop messages into packets and route them survivably across a network built to outlast failure. The internet underneath 2026 \u2014 from email to streaming \u2014 is that demonstration still running.',
    dependencyPreview: 'Powers: All networking, email, streaming, cloud platforms, undersea data cables',
    replacement:
      'Dedicated leased lines between institutions, store-and-forward telex relay, and dial-up bulletin boards without interconnection.',
    tradeOffPositive:
      'Computers stay powerful but isolated tools, digital borders are enforceable by default, and no global platform monoculture can form.',
    tradeOffNegative:
      'Global data exchange collapses to physical media and point-to-point wires, severing cloud computing, remote work, and instant global collaboration.',
    unaffected: ['Satellite telephony', 'Mainframe computing', 'Broadcast radio and television'],
    statsDelta: {
      plasticPollution: -5,
      carbonEmissions: -8,
      computeMiniaturization: -40,
      globalTradeSpeed: -35,
      medicalLongevity: -15,
      repairabilityResilience: 30,
    },
  },
  {
    id: 'gps',
    title: 'Global Positioning System (GPS)',
    year: 1978,
    era: 'Modern',
    city: 'Arlington, Virginia',
    country: 'USA',
    lat: 38.8833,
    lng: -77.1027,
    domain: 'Navigation',
    summary:
      'The first NAVSTAR satellites launched from a Pentagon program gave every receiver on Earth free, exact position from orbit. Precision agriculture, aviation routing, logistics tracking, and every map app in your pocket run on this signal.',
    dependencyPreview: 'Powers: Map apps, aviation routing, precision farming, logistics tracking, surveying',
    replacement:
      'Inertial navigation units, Loran radio towers, celestial fixes, and paper maps with compass odometer dead-reckoning.',
    tradeOffPositive:
      'Location stays something you must actively know and navigate, no omnipresent tracking layer wraps the planet, and regional radio navigation keeps skills sharp.',
    tradeOffNegative:
      'Shipping, aviation, and farming lose centimeter-level efficiency, and autonomous vehicles, precision logistics, and turn-by-turn everything simply never arrive.',
    unaffected: ['Cartography and GIS', 'Radio navigation beacons', 'Commercial aviation'],
    statsDelta: {
      plasticPollution: 0,
      carbonEmissions: -8,
      computeMiniaturization: -10,
      globalTradeSpeed: -20,
      medicalLongevity: -5,
      repairabilityResilience: 10,
    },
  },

  // ─────────── DIGITAL ───────────
  {
    id: 'www',
    title: 'World Wide Web (HTTP/HTML)',
    year: 1989,
    era: 'Digital',
    city: 'Geneva',
    country: 'Switzerland',
    lat: 46.233,
    lng: 6.0557,
    domain: 'Information',
    summary:
      'Tim Berners-Lee\u2019s linked documents and open protocols turned the internet from a research network into humanity\u2019s shared memory. Undoing it removes e-commerce, social media, and the modern web itself.',
    dependencyPreview: 'Powers: E-commerce, social media, cloud apps, online news and education',
    replacement:
      'Federated university bulletin boards, regional videotex and Minitel terminals, and direct peer-to-peer packet libraries.',
    tradeOffPositive:
      'Local community networks and offline data resilience thrive, and attention-devouring algorithmic social media never consolidates.',
    tradeOffNegative:
      'Global real-time e-commerce, open knowledge platforms, and instant cross-border collaboration never take shape.',
    unaffected: ['Semiconductor fabrication', 'Surgical medicine', 'Physical transport infrastructure'],
    statsDelta: {
      plasticPollution: -5,
      carbonEmissions: -12,
      computeMiniaturization: -15,
      globalTradeSpeed: -45,
      medicalLongevity: 0,
      repairabilityResilience: 48,
    },
    butterflyTimeline: [
      {
        era: '1999 (+10 Yrs)',
        title: 'Videotex & Bulletin Board Federation',
        impact: 'Instead of browsers and hyperlinks, users dial into regional Minitel-style terminals, Gopher menus, and university BBS nodes.',
        status: 'adapted',
      },
      {
        era: '2009 (+20 Yrs)',
        title: 'No Algorithmic Social Feeds',
        impact: 'Without open web advertising and viral hyperlinking, attention-driven social media platforms and e-commerce giants never consolidate.',
        status: 'rewritten',
      },
      {
        era: '2018 (+29 Yrs)',
        title: 'Print & Local Mesh Renaissance',
        impact: 'Neighborhood newspapers, curated CD/flash encyclopedias, and municipal fiber libraries anchor daily information sharing.',
        status: 'adapted',
      },
      {
        era: '2026 Outcome',
        title: 'Calm Local Networks, Slower Global Commerce',
        impact: 'Offline resilience is high and misinformation spreads far slower, though global real-time collaboration lags. Semiconductor fabrication and surgical medicine proceed unaffected.',
        status: 'unaffected',
      },
    ],
  },
  {
    id: 'smartphone',
    title: 'The Smartphone',
    year: 2007,
    era: 'Digital',
    city: 'Cupertino, California',
    country: 'USA',
    lat: 37.322,
    lng: -122.0322,
    domain: 'Computing',
    summary:
      'The 2007 fusing of multi-touch glass, mobile processors, and app stores put a networked supercomputer in every pocket on the planet. Mobile-first economies, the app industry, and always-on society all date from that keynote.',
    dependencyPreview: 'Powers: Mobile apps, mobile payments, ride-hailing, mobile photography, mobile web',
    replacement:
      'Laptops tethered to fixed networks, pocket cameras, dedicated GPS units, paper tickets, and payphones with calling cards.',
    tradeOffPositive:
      'Attention returns to physical surroundings, the always-online nervous system relaxes, and computing stays a place you go rather than a condition you live in.',
    tradeOffNegative:
      'Billions lose their only computer \u2014 mobile banking, telemedicine, and digital leapfrogging across the developing world simply never happen.',
    unaffected: ['Laptop and desktop computing', 'Cloud data centers', 'Digital camera optics'],
    statsDelta: {
      plasticPollution: -10,
      carbonEmissions: -12,
      computeMiniaturization: -35,
      globalTradeSpeed: -20,
      medicalLongevity: -10,
      repairabilityResilience: 22,
    },
  },
];

function formatTimelineYear(year: number): string {
  if (year < 0) return `c. ${Math.abs(year)} BC`;
  if (year === 0) return '1 AD';
  return String(year);
}

export function getButterflyTimeline(invention: Invention): TimelineStep[] {
  if (invention.butterflyTimeline && invention.butterflyTimeline.length > 0) {
    return invention.butterflyTimeline;
  }

  const y1 = Math.min(2016, invention.year + 10);
  const y2 = Math.min(2021, invention.year + 30);
  const midLabel =
    invention.year < 1850
      ? 'Industrial Convergence'
      : invention.year < 1970
        ? 'Late-20th Century Shift'
        : '2020s Divergence';

  const unaffectedSample =
    invention.unaffected.length > 0
      ? ` Meanwhile, ${invention.unaffected.slice(0, 2).join(' and ').toLowerCase()} continue unaffected.`
      : '';

  return [
    {
      era: `${formatTimelineYear(y1)} (+10 Yrs)`,
      title: `${invention.domain} Workarounds Emerge`,
      impact: `Without ${invention.title}, engineers and societies scale ${invention.replacement.charAt(0).toLowerCase()}${invention.replacement.slice(1)}`,
      status: 'adapted',
    },
    {
      era: `${formatTimelineYear(y2)} (+30 Yrs)`,
      title: `Downstream ${invention.domain} Bottleneck`,
      impact: invention.tradeOffNegative,
      status: 'rewritten',
    },
    {
      era: midLabel,
      title: 'Alternative Equilibrium Scales',
      impact: invention.tradeOffPositive,
      status: 'adapted',
    },
    {
      era: '2026 Outcome',
      title: `2026 Without ${invention.title}`,
      impact: `Civilization adapts around ${invention.domain.toLowerCase()} alternatives.${unaffectedSample}`,
      status: 'unaffected',
    },
  ];
}

export interface CombinedTimelineStep extends TimelineStep {
  sourceTitle: string;
  sourceId: string;
  sourceDomain: string;
  sortOrder: number;
}

export function getCombinedButterflyTimeline(inventions: Invention[]): CombinedTimelineStep[] {
  const sorted = [...inventions].sort((a, b) => a.year - b.year);
  const steps: CombinedTimelineStep[] = [];

  for (const inv of sorted) {
    const timeline = getButterflyTimeline(inv);
    // Include the first 3 intermediate ripples per invention, then merge into a unified 2026 convergence node
    timeline.slice(0, 3).forEach((step, idx) => {
      steps.push({
        ...step,
        sourceTitle: inv.title,
        sourceId: inv.id,
        sourceDomain: inv.domain,
        sortOrder: idx * 10000 + inv.year,
      });
    });
  }

  steps.sort((a, b) => a.sortOrder - b.sortOrder);

  const unaffectedBranches = Array.from(
    new Set(inventions.flatMap((inv) => inv.unaffected))
  ).slice(0, 3);

  steps.push({
    era: '2026 Convergence',
    title: 'Multi-Undo Convergence Effect',
    impact: `Simultaneously removing ${inventions.map((i) => i.title).join(', ')} compounds across ${Array.from(new Set(inventions.map((i) => i.domain))).join(', ')}.${
      unaffectedBranches.length > 0
        ? ` Unrelated branches (${unaffectedBranches.join(', ')}) remain intact.`
        : ''
    }`,
    status: 'unaffected',
    sourceTitle: `${inventions.length} Inventions`,
    sourceId: 'convergence',
    sourceDomain: 'Space',
    sortOrder: 999999,
  });

  return steps;
}
