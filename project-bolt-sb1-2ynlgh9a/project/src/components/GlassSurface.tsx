import { memo, type CSSProperties, type ReactNode } from 'react';

export interface GlassSurfaceProps {
  children?: ReactNode;
  width?: number | string;
  height?: number | string;
  borderRadius?: number;
  borderWidth?: number;
  brightness?: number;
  opacity?: number;
  blur?: number;
  displace?: number;
  backgroundOpacity?: number;
  saturation?: number;
  distortionScale?: number;
  redOffset?: number;
  greenOffset?: number;
  blueOffset?: number;
  refraction?: boolean;
  renderer?: 'auto' | 'svg' | 'css';
  className?: string;
  style?: CSSProperties;
}

function GlassSurface({
  children,
  width,
  height,
  borderRadius = 16,
  borderWidth = 0.07,
  brightness = 50,
  opacity = 0.94,
  blur = 14,
  backgroundOpacity = 0.1,
  saturation = 1.15,
  refraction = true,
  className = '',
  style,
}: GlassSurfaceProps) {
  const rimAlpha = Math.min(0.42, Math.max(0.08, borderWidth * 2.4));
  const bgAlpha = Math.max(0.04, Math.min(0.45, backgroundOpacity));
  const lightLevel = Math.max(0.15, Math.min(0.95, brightness / 100));

  const containerStyle: CSSProperties = {
    ...(width !== undefined ? { width } : {}),
    ...(height !== undefined ? { height } : {}),
    borderRadius: `${borderRadius}px`,
    ...style,
  };

  return (
    <div className={`relative ${className}`} style={containerStyle}>
      {/* GPU-composited Liquid Glass Backdrop (no heavy CPU SVG feTurbulence filter over WebGL) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{
          borderRadius: `${borderRadius}px`,
          opacity,
          transform: 'translateZ(0)',
          background: [
            `linear-gradient(135deg, rgba(255,255,255,${(bgAlpha * 1.35 * lightLevel).toFixed(3)}) 0%, rgba(15,23,42,${(0.56 + bgAlpha * 0.6).toFixed(3)}) 48%, rgba(8,47,73,${(0.42 + bgAlpha * 0.5).toFixed(3)}) 100%)`,
          ].join(', '),
          backdropFilter: `blur(${blur}px) saturate(${Math.max(1.1, saturation * 1.35)}) brightness(${0.92 + lightLevel * 0.22})`,
          WebkitBackdropFilter: `blur(${blur}px) saturate(${Math.max(1.1, saturation * 1.35)}) brightness(${0.92 + lightLevel * 0.22})`,
          boxShadow: [
            `inset 0 1px 0 0 rgba(255, 255, 255, ${(rimAlpha * 1.25).toFixed(3)})`,
            `inset 0 -1px 0 0 rgba(125, 211, 252, ${(rimAlpha * 0.55).toFixed(3)})`,
            `inset 1px 0 14px rgba(255, 255, 255, ${(rimAlpha * 0.22).toFixed(3)})`,
            `0 20px 50px rgba(0, 0, 0, 0.52)`,
          ].join(', '),
          border: `1px solid rgba(255, 255, 255, ${rimAlpha.toFixed(3)})`,
        }}
      >
        {/* Pure CSS chromatic specular edge sheen */}
        {refraction && (
          <div
            className="absolute inset-0 opacity-60"
            style={{
              borderRadius: `${borderRadius}px`,
              background:
                'radial-gradient(110% 75% at 8% 0%, rgba(56, 189, 248, 0.14), transparent 55%), radial-gradient(95% 70% at 94% 100%, rgba(129, 140, 248, 0.13), transparent 55%), linear-gradient(180deg, rgba(255,255,255,0.06) 0%, transparent 28%)',
            }}
          />
        )}
      </div>

      {/* Content */}
      <div className="relative z-10 h-full w-full">{children}</div>
    </div>
  );
}

export default memo(GlassSurface);
