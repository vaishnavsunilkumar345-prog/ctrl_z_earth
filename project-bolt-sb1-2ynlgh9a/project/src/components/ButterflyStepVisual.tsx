import { memo, useId } from 'react';
import type { TimelineStatus } from '@/data/inventions';

interface ButterflyStepVisualProps {
  domain: string;
  status: TimelineStatus;
  stepIndex: number;
  active: boolean;
}

const PALETTES: Record<
  TimelineStatus,
  { bg1: string; bg2: string; primary: string; secondary: string; glow: string }
> = {
  rewritten: {
    bg1: '#1a0b16',
    bg2: '#090d1a',
    primary: '#fb7185',
    secondary: '#fbbf24',
    glow: 'rgba(251, 113, 133, 0.35)',
  },
  adapted: {
    bg1: '#071b24',
    bg2: '#090d1a',
    primary: '#22d3ee',
    secondary: '#34d399',
    glow: 'rgba(34, 211, 238, 0.35)',
  },
  unaffected: {
    bg1: '#0f172a',
    bg2: '#070b14',
    primary: '#94a3b8',
    secondary: '#818cf8',
    glow: 'rgba(129, 140, 248, 0.3)',
  },
};

function DomainArtwork({
  domain,
  primary,
  secondary,
}: {
  domain: string;
  primary: string;
  secondary: string;
}) {
  const d = domain.toLowerCase();

  if (d.includes('comput') || d.includes('electron')) {
    return (
      <g>
        <rect x="108" y="26" width="64" height="44" rx="6" fill="none" stroke={primary} strokeWidth="1.8" />
        <rect x="122" y="38" width="36" height="20" rx="3" fill={primary} fillOpacity="0.16" stroke={secondary} strokeWidth="1.2" />
        {[34, 44, 54].map((y) => (
          <g key={y}>
            <line x1="94" y1={y} x2="108" y2={y} stroke={primary} strokeWidth="1.5" />
            <line x1="172" y1={y} x2="186" y2={y} stroke={primary} strokeWidth="1.5" />
          </g>
        ))}
        <circle cx="140" cy="48" r="3" fill={secondary} />
      </g>
    );
  }

  if (d.includes('med') || d.includes('food')) {
    return (
      <g>
        <path
          d="M112 24 C128 36, 152 36, 168 24 M112 72 C128 60, 152 60, 168 72"
          fill="none"
          stroke={primary}
          strokeWidth="2"
        />
        <path
          d="M112 72 C128 48, 152 48, 168 24"
          fill="none"
          stroke={secondary}
          strokeWidth="1.6"
          strokeDasharray="3 3"
        />
        <circle cx="140" cy="48" r="14" fill={primary} fillOpacity="0.12" stroke={primary} strokeWidth="1.5" />
        <path d="M140 41 V55 M133 48 H147" stroke={secondary} strokeWidth="2.2" strokeLinecap="round" />
      </g>
    );
  }

  if (d.includes('space') || d.includes('navig')) {
    return (
      <g>
        <ellipse cx="140" cy="50" rx="46" ry="16" transform="rotate(-18 140 50)" fill="none" stroke={secondary} strokeWidth="1.3" strokeDasharray="4 3" />
        <circle cx="140" cy="50" r="16" fill={primary} fillOpacity="0.18" stroke={primary} strokeWidth="1.8" />
        <path d="M132 48 Q140 40 150 48" fill="none" stroke={secondary} strokeWidth="1.4" />
        <circle cx="176" cy="36" r="3.5" fill={secondary} />
      </g>
    );
  }

  if (d.includes('agri')) {
    return (
      <g>
        <path d="M140 74 V32" stroke={secondary} strokeWidth="2" strokeLinecap="round" />
        <path d="M140 56 C124 54, 118 42, 126 34 C136 36, 140 46, 140 56 Z" fill={primary} fillOpacity="0.22" stroke={primary} strokeWidth="1.5" />
        <path d="M140 46 C156 44, 162 32, 154 24 C144 26, 140 36, 140 46 Z" fill={secondary} fillOpacity="0.22" stroke={secondary} strokeWidth="1.5" />
        <path d="M104 74 Q140 66 176 74" fill="none" stroke={primary} strokeWidth="1.4" strokeOpacity="0.6" />
      </g>
    );
  }

  if (d.includes('logist') || d.includes('transport')) {
    return (
      <g>
        <path d="M96 64 L108 74 H172 L184 64 Z" fill={primary} fillOpacity="0.18" stroke={primary} strokeWidth="1.7" />
        <rect x="114" y="44" width="22" height="18" rx="2" fill={secondary} fillOpacity="0.2" stroke={secondary} strokeWidth="1.4" />
        <rect x="140" y="38" width="24" height="24" rx="2" fill={primary} fillOpacity="0.18" stroke={primary} strokeWidth="1.4" />
        <path d="M88 78 Q114 72 140 78 T192 78" fill="none" stroke={secondary} strokeWidth="1.3" strokeOpacity="0.7" />
      </g>
    );
  }

  if (d.includes('comm') || d.includes('info')) {
    return (
      <g>
        <circle cx="140" cy="52" r="6" fill={secondary} />
        <path d="M124 42 A20 20 0 0 1 156 42" fill="none" stroke={primary} strokeWidth="1.7" strokeLinecap="round" />
        <path d="M114 34 A34 34 0 0 1 166 34" fill="none" stroke={secondary} strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.8" />
        <path d="M140 58 V76 M128 76 H152" stroke={primary} strokeWidth="1.8" strokeLinecap="round" />
      </g>
    );
  }

  if (d.includes('energy')) {
    return (
      <g>
        <circle cx="140" cy="48" r="22" fill={primary} fillOpacity="0.1" stroke={primary} strokeWidth="1.6" />
        <path d="M143 30 L129 50 H141 L137 66 L151 46 H139 Z" fill={secondary} fillOpacity="0.85" />
      </g>
    );
  }

  // Materials, Manufacturing, Engineering, Infrastructure, Science, Warfare
  return (
    <g>
      <circle cx="132" cy="50" r="16" fill={primary} fillOpacity="0.14" stroke={primary} strokeWidth="1.8" strokeDasharray="5 3" />
      <circle cx="132" cy="50" r="6" fill={primary} fillOpacity="0.5" />
      <circle cx="156" cy="38" r="11" fill={secondary} fillOpacity="0.14" stroke={secondary} strokeWidth="1.6" strokeDasharray="4 3" />
      <circle cx="156" cy="38" r="4" fill={secondary} />
      <path d="M100 72 L122 58 M164 46 L184 34" stroke={primary} strokeWidth="1.2" strokeOpacity="0.6" />
    </g>
  );
}

function ButterflyStepVisual({
  domain,
  status,
  stepIndex,
  active,
}: ButterflyStepVisualProps) {
  const uid = useId().replace(/:/g, '');
  const pal = PALETTES[status];
  const gradId = `bv-bg-${uid}`;

  return (
    <div className="relative mb-3 overflow-hidden rounded-lg border border-white/10 bg-slate-950/80">
      <svg
        viewBox="0 0 280 96"
        className="block h-24 w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={pal.bg1} />
            <stop offset="100%" stopColor={pal.bg2} />
          </linearGradient>
        </defs>
        <rect width="280" height="96" fill={`url(#${gradId})`} />

        {/* Subtle cosmic grid & stars */}
        <path
          d="M0 78 H280 M0 56 H280 M70 0 V96 M140 0 V96 M210 0 V96"
          stroke="rgba(255,255,255,0.04)"
          strokeWidth="1"
        />
        <circle cx={26 + stepIndex * 11} cy="18" r="1.2" fill="#e2e8f0" opacity="0.6" />
        <circle cx={245 - stepIndex * 14} cy="22" r="1.4" fill={pal.secondary} opacity="0.7" />
        <circle cx="52" cy="68" r="1" fill="#94a3b8" opacity="0.5" />
        <circle cx="222" cy="70" r="1.1" fill={pal.primary} opacity="0.6" />

        {/* Soft ambient glow */}
        <circle
          cx="140"
          cy="48"
          r="38"
          fill={pal.glow}
          className={active ? 'animate-orbit-pulse' : 'opacity-20'}
        />

        <g className={active ? 'animate-float-slow' : ''}>
          <DomainArtwork domain={domain} primary={pal.primary} secondary={pal.secondary} />
        </g>
      </svg>
      <span className="absolute bottom-1.5 right-2 rounded bg-slate-950/75 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-slate-400 backdrop-blur-sm">
        {domain}
      </span>
    </div>
  );
}

export default memo(ButterflyStepVisual);
