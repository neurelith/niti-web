import { useReducedMotion } from "motion/react";
import {
  useCallback,
  useEffect,
  useRef,
  type CSSProperties,
  type ReactNode,
} from "react";
import { cn } from "./cn";

export interface TiltedCardProps {
  children: ReactNode;
  rotateAmplitude?: number;
  scaleOnHover?: number;
  glare?: boolean;
  className?: string;
  style?: CSSProperties;
}

/**
 * TiltedCard grounded in DavidHDev/react-bits 3D spring tilt card.
 * Updates CSS transform & glare coordinates directly on the DOM via rAF for 60fps zero-churn performance.
 */
export function TiltedCard({
  children,
  rotateAmplitude = 7,
  scaleOnHover = 1.015,
  glare = true,
  className,
  style,
}: TiltedCardProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const glareRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const targetRef = useRef({ rx: 0, ry: 0, gx: 50, gy: 50, hovered: false });

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const commitFrame = useCallback(() => {
    rafRef.current = null;
    const inner = innerRef.current;
    if (!inner) return;
    const { rx, ry, gx, gy, hovered } = targetRef.current;
    const scale = hovered ? scaleOnHover : 1;
    inner.style.transform = `perspective(960px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale3d(${scale}, ${scale}, 1)`;
    if (glareRef.current) {
      glareRef.current.style.opacity = hovered ? "1" : "0";
      glareRef.current.style.background = `radial-gradient(280px circle at ${gx.toFixed(1)}% ${gy.toFixed(1)}%, var(--niti-spotlight-sheen), transparent 72%)`;
    }
  }, [scaleOnHover]);

  const schedule = useCallback(() => {
    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(commitFrame);
    }
  }, [commitFrame]);

  const onPointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (prefersReducedMotion || !wrapRef.current) return;
      const rect = wrapRef.current.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (event.clientX - rect.left) / rect.width;
      const ny = (event.clientY - rect.top) / rect.height;
      targetRef.current = {
        rx: (0.5 - ny) * rotateAmplitude * 2,
        ry: (nx - 0.5) * rotateAmplitude * 2,
        gx: nx * 100,
        gy: ny * 100,
        hovered: true,
      };
      schedule();
    },
    [prefersReducedMotion, rotateAmplitude, schedule],
  );

  const onPointerLeave = useCallback(() => {
    if (prefersReducedMotion) return;
    targetRef.current = {
      rx: 0,
      ry: 0,
      gx: 50,
      gy: 50,
      hovered: false,
    };
    schedule();
  }, [prefersReducedMotion, schedule]);

  return (
    <div
      ref={wrapRef}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      style={style}
      className={cn("relative", className)}
    >
      <div
        ref={innerRef}
        className="relative transition-transform duration-200 ease-out will-change-transform"
      >
        {glare && !prefersReducedMotion ? (
          <div
            ref={glareRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[2] rounded-[inherit] opacity-0 transition-opacity duration-200"
          />
        ) : null}
        {children}
      </div>
    </div>
  );
}
