import { useEffect, useRef, type ReactNode } from 'react';

export interface GlowCursorProps {
  color?: string;
  intensity?: number;
  trailWidth?: number;
  linger?: number;
  glow?: number;
  clickBurst?: boolean;
  theme?: 'dark' | 'light';
  children?: ReactNode;
}

interface TrailPoint {
  x: number;
  y: number;
  born: number;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
}

interface ShockwaveRing {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  maxRadius: number;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ];
  }
  const num = parseInt(clean, 16);
  if (Number.isNaN(num)) return [95, 139, 255];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export default function GlowCursor({
  color = '#5f8bff',
  intensity = 1.3,
  trailWidth = 3,
  linger = 1.4,
  glow = 1.2,
  clickBurst = true,
  theme = 'dark',
  children,
}: GlowCursorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canvas = canvasRef.current;
    if (!isFinePointer || reducedMotion || !canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const [r, g, b] = hexToRgb(color);
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const trail: TrailPoint[] = [];
    const bursts: BurstParticle[] = [];
    const rings: ShockwaveRing[] = [];
    const pointer = { x: -999, y: -999, sx: -999, sy: -999, active: false, speed: 0 };
    const lingerMs = Math.max(160, linger * 300);

    let rafId = 0;
    let running = false;
    let lastTime = performance.now();

    const ensureLoop = () => {
      if (!running) {
        running = true;
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      if (!pointer.active) {
        pointer.sx = e.clientX;
        pointer.sy = e.clientY;
      }
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;

      const last = trail[trail.length - 1];
      if (!last || Math.hypot(e.clientX - last.x, e.clientY - last.y) >= 2.5) {
        trail.push({ x: e.clientX, y: e.clientY, born: now });
        if (trail.length > 48) trail.shift();
      }
      ensureLoop();
    };

    const onDown = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.sx = e.clientX;
      pointer.sy = e.clientY;
      pointer.active = true;

      if (clickBurst) {
        rings.push({
          x: e.clientX,
          y: e.clientY,
          life: 1,
          maxLife: 0.42,
          maxRadius: 28 * glow,
        });

        const count = 10;
        for (let i = 0; i < count; i++) {
          const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
          const speed = (1.6 + Math.random() * 2.4) * intensity;
          bursts.push({
            x: e.clientX,
            y: e.clientY,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 1,
            maxLife: 0.36 + Math.random() * 0.2,
            size: 1.4 + Math.random() * 1.8,
          });
        }
      }
      ensureLoop();
    };

    const onLeave = () => {
      pointer.active = false;
      ensureLoop();
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      // Smoothly interpolate cursor head toward pointer
      const lerpAlpha = 1 - Math.exp(-dt * 28);
      const dx = pointer.x - pointer.sx;
      const dy = pointer.y - pointer.sy;
      pointer.sx += dx * lerpAlpha;
      pointer.sy += dy * lerpAlpha;
      pointer.speed = Math.hypot(dx, dy);

      // Prune expired trail points
      while (trail.length > 0 && now - trail[0].born > lingerMs) {
        trail.shift();
      }

      ctx.save();
      ctx.globalCompositeOperation = theme === 'dark' ? 'lighter' : 'source-over';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Draw silky smooth quadratic spline trail (zero shadowBlur inside loop)
      if (trail.length > 2) {
        for (let i = 1; i < trail.length - 1; i++) {
          const p0 = trail[i - 1];
          const p1 = trail[i];
          const p2 = trail[i + 1];
          const mx0 = (p0.x + p1.x) * 0.5;
          const my0 = (p0.y + p1.y) * 0.5;
          const mx1 = (p1.x + p2.x) * 0.5;
          const my1 = (p1.y + p2.y) * 0.5;

          const age = Math.max(0, 1 - (now - p1.born) / lingerMs);
          const posFactor = i / trail.length;
          const weight = age * posFactor;
          if (weight <= 0.015) continue;

          // Soft outer bloom pass
          ctx.beginPath();
          ctx.moveTo(mx0, my0);
          ctx.quadraticCurveTo(p1.x, p1.y, mx1, my1);
          ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${(weight * 0.22 * intensity).toFixed(3)})`;
          ctx.lineWidth = Math.max(1.5, trailWidth * 3.4 * glow * weight);
          ctx.stroke();

          // Crisp luminous inner ribbon
          ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${(weight * 0.62 * intensity).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.6, trailWidth * weight);
          ctx.stroke();
        }
      }

      // Draw smooth radial cursor glow head
      if (pointer.active) {
        const haloRadius = Math.max(14, (14 + Math.min(10, pointer.speed * 0.25)) * glow);
        const grad = ctx.createRadialGradient(
          pointer.sx,
          pointer.sy,
          0,
          pointer.sx,
          pointer.sy,
          haloRadius
        );
        grad.addColorStop(0, `rgba(255, 255, 255, ${Math.min(0.85, 0.65 * intensity).toFixed(3)})`);
        grad.addColorStop(0.28, `rgba(${r}, ${g}, ${b}, ${Math.min(0.65, 0.42 * intensity).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(pointer.sx, pointer.sy, haloRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw expanding click shockwave rings
      for (let i = rings.length - 1; i >= 0; i--) {
        const ring = rings[i];
        ring.life -= dt / ring.maxLife;
        if (ring.life <= 0) {
          rings.splice(i, 1);
          continue;
        }
        const progress = 1 - ring.life;
        const eased = 1 - Math.pow(1 - progress, 3);
        const rad = 4 + eased * ring.maxRadius;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, rad, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${(ring.life * 0.55).toFixed(3)})`;
        ctx.lineWidth = 1.5 * ring.life;
        ctx.stroke();
      }

      // Draw click burst particles
      const drag = Math.pow(0.92, dt * 60);
      for (let i = bursts.length - 1; i >= 0; i--) {
        const pt = bursts[i];
        pt.x += pt.vx * dt * 60;
        pt.y += pt.vy * dt * 60;
        pt.vx *= drag;
        pt.vy *= drag;
        pt.life -= dt / pt.maxLife;
        if (pt.life <= 0) {
          bursts.splice(i, 1);
          continue;
        }
        const alpha = Math.max(0, pt.life * 0.85 * intensity);
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size * pt.life * 1.8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * 0.7).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size * pt.life * 0.7, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();

      const settled =
        trail.length === 0 &&
        bursts.length === 0 &&
        rings.length === 0 &&
        (!pointer.active || (Math.abs(dx) < 0.15 && Math.abs(dy) < 0.15));

      if (settled && !pointer.active) {
        running = false;
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [clickBurst, color, glow, intensity, linger, theme, trailWidth]);

  return (
    <>
      {children}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[9999] h-full w-full"
      />
    </>
  );
}
