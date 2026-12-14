import { useEffect, useId, useRef } from 'react';

export interface BlobCursorProps {
  material?: 'chrome' | 'solid';
  color?: string;
  blend?: React.CSSProperties['mixBlendMode'];
  size?: number;
  morph?: number;
  morphSpeed?: number;
  depth?: number;
  trail?: number;
  lag?: number;
  goo?: number;
  stretch?: number;
  wobble?: number;
  drip?: number;
  shine?: number;
  splash?: boolean;
  splashCount?: number;
  splashSpeed?: number;
  splashSize?: number;
  splashGravity?: number;
  regrow?: number;
  shadow?: boolean;
  hideCursor?: boolean;
}

interface TrailNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

interface SplashParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
}

export default function BlobCursor({
  material = 'chrome',
  color = '#3B82F6',
  blend = 'normal',
  size = 32,
  morph = 0,
  morphSpeed = 0.4,
  depth = 1,
  trail = 16,
  lag = 0.55,
  goo = 1,
  stretch = 0.6,
  wobble = 1,
  drip = 0,
  shine = 1,
  splash = true,
  splashCount = 6,
  splashSpeed = 0.5,
  splashSize = 0.5,
  splashGravity = 0,
  regrow = 0.5,
  shadow = false,
  hideCursor = true,
}: BlobCursorProps) {
  const uid = useId().replace(/:/g, '');
  const filterId = `blob-goo-${uid}`;
  const gradId = `blob-chrome-${uid}`;
  const svgRef = useRef<SVGSVGElement>(null);
  const trailRefs = useRef<(SVGEllipseElement | null)[]>([]);
  const shineRef = useRef<SVGEllipseElement>(null);
  const splashGroupRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    if (!isFinePointer) return;

    const prevCursor = document.documentElement.style.cursor;
    let styleEl: HTMLStyleElement | null = null;
    if (hideCursor) {
      document.documentElement.style.cursor = 'none';
      styleEl = document.createElement('style');
      styleEl.textContent = '*, *::before, *::after { cursor: none !important; }';
      document.head.appendChild(styleEl);
    }

    const pointer = {
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
      active: false,
    };

    const count = Math.max(1, trail);
    const nodes: TrailNode[] = Array.from({ length: count }, () => ({
      x: pointer.x,
      y: pointer.y,
      vx: 0,
      vy: 0,
    }));

    const particles: SplashParticle[] = [];
    let scaleRecover = 1;
    let rafId = 0;
    let lastTime = performance.now();

    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const onDown = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      scaleRecover = Math.max(0.45, 1 - regrow * 0.5);

      if (!splash) return;
      for (let i = 0; i < splashCount; i++) {
        const angle = (Math.PI * 2 * i) / splashCount + (Math.random() - 0.5) * 0.5;
        const speed = (2.2 + Math.random() * 2.6) * (0.4 + splashSpeed * 1.4);
        particles.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          r: Math.max(2, size * 0.22 * splashSize * (0.65 + Math.random() * 0.7)),
          life: 1,
          maxLife: 0.45 + Math.random() * 0.25,
        });
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });

    const baseRadius = size / 2;
    const followBase = Math.max(0.08, Math.min(0.92, 1 - lag * 0.65));

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (svgRef.current) {
        svgRef.current.style.opacity = pointer.active ? '1' : '0';
      }

      scaleRecover += (1 - scaleRecover) * Math.min(1, dt * (4 + regrow * 8));

      // Lead node tracks pointer; subsequent nodes trail smoothly.
      const prevX = nodes[0].x;
      const prevY = nodes[0].y;
      nodes[0].x += (pointer.x - nodes[0].x) * followBase;
      nodes[0].y += (pointer.y - nodes[0].y) * followBase;
      nodes[0].vx = nodes[0].x - prevX;
      nodes[0].vy = nodes[0].y - prevY;

      const trailFollow = Math.max(0.12, Math.min(0.85, 1 - lag * 0.72));
      for (let i = 1; i < count; i++) {
        const prev = nodes[i - 1];
        const cur = nodes[i];
        const nx = cur.x + (prev.x - cur.x) * trailFollow;
        const ny = cur.y + (prev.y - cur.y) * trailFollow;
        cur.vx = nx - cur.x;
        cur.vy = ny - cur.y;
        cur.x = nx;
        cur.y = ny;
      }

      const t = now * 0.001;
      for (let i = 0; i < count; i++) {
        const el = trailRefs.current[i];
        if (!el) continue;
        const node = nodes[i];
        const ratio = 1 - i / count;
        const r = baseRadius * (0.28 + 0.72 * Math.pow(ratio, 0.75)) * (i === 0 ? scaleRecover : 1);

        const speed = Math.hypot(node.vx, node.vy);
        const stretchAmt = Math.min(0.65, speed * 0.035 * stretch);
        const wobbleOffset =
          wobble > 0 ? Math.sin(t * (3 + morphSpeed * 4) + i * 0.7) * wobble * 0.06 : 0;
        const morphOffset =
          morph > 0 ? Math.cos(t * (2 + morphSpeed * 5) + i) * morph * 0.12 : 0;

        const rx = r * (1 + stretchAmt + wobbleOffset + morphOffset);
        const ry = r * Math.max(0.55, 1 - stretchAmt * 0.55 - wobbleOffset - morphOffset);
        const angle = speed > 0.2 ? (Math.atan2(node.vy, node.vx) * 180) / Math.PI : 0;
        const dripY = drip > 0 ? Math.sin(t * 2 + i) * drip * 2 : 0;

        el.setAttribute('cx', node.x.toFixed(2));
        el.setAttribute('cy', (node.y + dripY).toFixed(2));
        el.setAttribute('rx', rx.toFixed(2));
        el.setAttribute('ry', ry.toFixed(2));
        el.setAttribute('transform', `rotate(${angle.toFixed(1)} ${node.x.toFixed(2)} ${(node.y + dripY).toFixed(2)})`);
      }

      // Specular chrome highlight on the lead blob
      if (shineRef.current) {
        const head = nodes[0];
        const hr = baseRadius * scaleRecover;
        shineRef.current.setAttribute('cx', (head.x - hr * 0.28).toFixed(2));
        shineRef.current.setAttribute('cy', (head.y - hr * 0.28).toFixed(2));
        shineRef.current.setAttribute('rx', (hr * 0.36).toFixed(2));
        shineRef.current.setAttribute('ry', (hr * 0.22).toFixed(2));
        shineRef.current.setAttribute(
          'transform',
          `rotate(-35 ${(head.x - hr * 0.28).toFixed(2)} ${(head.y - hr * 0.28).toFixed(2)})`
        );
      }

      // Update splash droplets
      if (splashGroupRef.current) {
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.vy += splashGravity * 0.25;
          p.vx *= 0.94;
          p.vy *= 0.94;
          p.life -= dt / p.maxLife;
          if (p.life <= 0) particles.splice(i, 1);
        }

        const existing = splashGroupRef.current.children;
        while (existing.length < particles.length) {
          const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
          splashGroupRef.current.appendChild(c);
        }
        while (existing.length > particles.length) {
          splashGroupRef.current.removeChild(existing[existing.length - 1]);
        }
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          const c = existing[i] as SVGCircleElement;
          c.setAttribute('cx', p.x.toFixed(2));
          c.setAttribute('cy', p.y.toFixed(2));
          c.setAttribute('r', Math.max(0.5, p.r * p.life).toFixed(2));
          c.setAttribute('fill', material === 'chrome' ? `url(#${gradId})` : color);
          c.setAttribute('opacity', Math.max(0, p.life).toFixed(2));
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      if (hideCursor) {
        document.documentElement.style.cursor = prevCursor;
        styleEl?.remove();
      }
    };
  }, [
    color,
    drip,
    hideCursor,
    lag,
    material,
    morph,
    morphSpeed,
    regrow,
    size,
    splash,
    splashCount,
    splashGravity,
    splashSize,
    splashSpeed,
    stretch,
    trail,
    wobble,
    gradId,
  ]);

  const blurStd = Math.max(2, goo * (size * 0.22));

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] h-full w-full opacity-0 transition-opacity duration-150"
      style={{ mixBlendMode: blend }}
    >
      <defs>
        <filter id={filterId} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation={blurStd} result="blur" />
          <feColorMatrix
            in="blur"
            mode="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
            result="goo"
          />
          {depth > 0 && (
            <>
              <feSpecularLighting
                in="goo"
                surfaceScale={2.5 * depth}
                specularConstant={0.85 * shine}
                specularExponent={24}
                lightingColor="#ffffff"
                result="spec"
              >
                <fePointLight x="-200" y="-200" z="300" />
              </feSpecularLighting>
              <feComposite in="spec" in2="goo" operator="in" result="specIn" />
              <feComposite in="specIn" in2="goo" operator="over" />
            </>
          )}
        </filter>

        <radialGradient id={gradId} cx="32%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#eff6ff" />
          <stop offset="28%" stopColor="#93c5fd" />
          <stop offset="65%" stopColor={color} />
          <stop offset="100%" stopColor="#1e3a8a" />
        </radialGradient>
      </defs>

      <g
        filter={goo > 0 ? `url(#${filterId})` : undefined}
        style={shadow ? { filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.45))' } : undefined}
      >
        {Array.from({ length: Math.max(1, trail) }).map((_, i) => (
          <ellipse
            key={i}
            ref={(el) => {
              trailRefs.current[i] = el;
            }}
            fill={material === 'chrome' ? `url(#${gradId})` : color}
          />
        ))}
        <g ref={splashGroupRef} />
      </g>

      {material === 'chrome' && shine > 0 && (
        <ellipse
          ref={shineRef}
          fill="rgba(255,255,255,0.75)"
          opacity={Math.min(1, shine * 0.85)}
        />
      )}
    </svg>
  );
}
