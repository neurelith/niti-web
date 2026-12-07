import { useCallback, useEffect, useRef, type ReactNode } from "react";
import { cn } from "./cn";

export interface BorderGlowProps {
  children?: ReactNode;
  className?: string;
  borderRadius?: number;
  glowIntensity?: number;
  coneSpread?: number;
  colors?: readonly [string, string, string];
}

/**
 * BorderGlow grounded in DavidHDev/react-bits pointer-tracked conic border glow,
 * optimized to write CSS custom properties via rAF without React state re-renders.
 */
export function BorderGlow({
  children,
  className,
  borderRadius = 16,
  glowIntensity = 0.85,
  coneSpread = 32,
  colors = ["var(--accent-viridian)", "var(--accent-brass)", "var(--accent-viridian)"],
}: BorderGlowProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const pendingRef = useRef<{ angle: number; proximity: number } | null>(null);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      const el = cardRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const dx = event.clientX - rect.left - cx;
      const dy = event.clientY - rect.top - cy;
      let kx = Infinity;
      let ky = Infinity;
      if (dx !== 0) kx = cx / Math.abs(dx);
      if (dy !== 0) ky = cy / Math.abs(dy);
      const proximity = Math.min(Math.max(1 / Math.min(kx, ky), 0), 1);

      let angle = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
      if (angle < 0) angle += 360;

      pendingRef.current = { angle, proximity };
      if (rafRef.current !== null) return;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        if (!cardRef.current || !pendingRef.current) return;
        const { angle: a, proximity: p } = pendingRef.current;
        const glowPower = Math.max(0, (p - 0.55) / 0.45) * glowIntensity;
        cardRef.current.style.setProperty("--bg-angle", `${a.toFixed(1)}deg`);
        cardRef.current.style.setProperty("--bg-glow", glowPower.toFixed(3));
      });
    },
    [glowIntensity],
  );

  const handlePointerLeave = useCallback(() => {
    if (cardRef.current) {
      cardRef.current.style.setProperty("--bg-glow", "0");
    }
  }, []);

  const conicGradient = `conic-gradient(from calc(var(--bg-angle, 45deg) - ${coneSpread}deg) at 50% 50%, transparent 0deg, ${colors[0]} ${coneSpread}deg, ${colors[1]} ${coneSpread * 2}deg, ${colors[2]} ${coneSpread * 2.6}deg, transparent ${coneSpread * 3.4}deg)`;

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        borderRadius: `${borderRadius}px`,
      }}
      className={cn(
        "group/borderglow relative overflow-hidden border border-[var(--niti-hairline-strong)] bg-[var(--niti-surface)] shadow-[var(--niti-specular-top)]",
        className,
      )}
    >
      <div
        aria-hidden="true"
        style={{
          padding: "1.5px",
          borderRadius: `${borderRadius}px`,
          background: conicGradient,
          opacity: "var(--bg-glow, 0)",
          WebkitMask:
            "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          WebkitMaskComposite: "xor",
          mask: "linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)",
        }}
        className="pointer-events-none absolute inset-0 transition-opacity duration-200"
      />
      <div className="relative z-[1]">{children}</div>
    </div>
  );
}
