import { useEffect, useState } from 'react';

/**
 * Delays unmounting until an exit animation finishes so panels and modals
 * animate smoothly both in and out.
 */
export function useAnimatedMount(open: boolean, exitMs = 220) {
  const [rendered, setRendered] = useState(open);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (open) {
      setRendered(true);
      setClosing(false);
      return;
    }
    if (!rendered) return;
    setClosing(true);
    const timer = window.setTimeout(() => {
      setRendered(false);
      setClosing(false);
    }, exitMs);
    return () => window.clearTimeout(timer);
  }, [open, exitMs, rendered]);

  return { rendered, closing };
}
