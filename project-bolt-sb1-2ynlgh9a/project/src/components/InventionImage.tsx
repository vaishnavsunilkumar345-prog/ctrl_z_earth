import { memo, useEffect, useState } from 'react';
import type { Invention } from '@/data/inventions';
import { useInventionImage } from '@/data/inventionImages';
import ButterflyStepVisual from '@/components/ButterflyStepVisual';

interface InventionImageProps {
  invention: Invention;
  isUndone?: boolean;
  className?: string;
  compact?: boolean;
}

function InventionImage({
  invention,
  isUndone = false,
  className = '',
  compact = false,
}: InventionImageProps) {
  const url = useInventionImage(invention);
  const [errored, setErrored] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setErrored(false);
    setLoaded(false);
  }, [url, invention.id]);

  if (!url || errored) {
    if (compact) {
      return (
        <div
          className={`flex items-center justify-center overflow-hidden rounded-lg border transition-colors duration-300 ${
            isUndone
              ? 'border-rose-400/40 bg-gradient-to-br from-rose-950/80 to-slate-950 text-rose-300'
              : 'border-white/10 bg-gradient-to-br from-slate-800 to-slate-950 text-cyan-300'
          } font-mono text-[10px] font-bold ${className}`}
        >
          {invention.domain.slice(0, 3).toUpperCase()}
        </div>
      );
    }
    return (
      <div className={`overflow-hidden rounded-xl ${className}`}>
        <ButterflyStepVisual
          domain={invention.domain}
          status={isUndone ? 'rewritten' : 'adapted'}
          stepIndex={0}
          active
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden border bg-slate-900/90 transition-colors duration-300 ${
        isUndone ? 'border-rose-400/35' : 'border-white/10'
      } ${className}`}
    >
      {!loaded && (
        <div
          className="absolute inset-0 animate-pulse bg-gradient-to-br from-slate-800/80 via-slate-900 to-slate-800/80"
          aria-hidden
        />
      )}
      <img
        src={url}
        alt={invention.title}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        onError={() => setErrored(true)}
        className={`h-full w-full object-cover transition-all duration-500 ease-out will-change-transform ${
          loaded ? 'scale-100 opacity-100' : 'scale-105 opacity-0'
        } ${isUndone ? 'saturate-50 contrast-110' : ''}`}
      />
      <div
        className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
          isUndone
            ? 'bg-gradient-to-t from-rose-950/75 via-rose-900/15 to-transparent'
            : 'bg-gradient-to-t from-slate-950/60 via-transparent to-transparent'
        }`}
        aria-hidden
      />
    </div>
  );
}

export default memo(InventionImage);
