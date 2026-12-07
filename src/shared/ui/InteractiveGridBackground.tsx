import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { cn } from "./cn";

export interface InteractiveGridBackgroundProps {
  /** Hero landing mode renders a wider responsive dot-matrix field; subtle mode keeps workspace calmer. */
  intensity?: "hero" | "subtle";
  className?: string;
}

interface HalftoneThemePalette {
  baseRgb: string;
  accentRgb: string;
  peakRgb: string;
  minAlpha: number;
  maxWaveAlpha: number;
  maxCursorAlpha: number;
}

const HALFTONE_PALETTES: Record<"obsidian" | "stone", HalftoneThemePalette> = {
  obsidian: {
    baseRgb: "184, 200, 198",
    accentRgb: "50, 184, 136",
    peakRgb: "128, 224, 188",
    minAlpha: 0.018,
    maxWaveAlpha: 0.072,
    maxCursorAlpha: 0.19,
  },
  stone: {
    baseRgb: "17, 22, 20",
    accentRgb: "19, 111, 80",
    peakRgb: "14, 92, 66",
    minAlpha: 0.024,
    maxWaveAlpha: 0.082,
    maxCursorAlpha: 0.17,
  },
};

interface ClickRipple {
  x: number;
  y: number;
  age: number;
}

const BUCKET_COUNT = 5;
const TWO_PI = Math.PI * 2;

function readThemeName(): "obsidian" | "stone" {
  if (typeof document === "undefined") return "obsidian";
  return document.documentElement.getAttribute("data-theme") === "stone"
    ? "stone"
    : "obsidian";
}

function clamp01(value: number): number {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

/**
 * Demand-driven interactive halftone dot-matrix background.
 * Renders a crisp static archival matrix at 0% idle CPU/GPU cost, waking
 * cleanly on pointer hover or click ripples without full-viewport CSS blur filters.
 */
export function InteractiveGridBackground({
  intensity = "hero",
  className,
}: InteractiveGridBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [themeMode, setThemeMode] = useState<"obsidian" | "stone">(() =>
    readThemeName(),
  );
  const paletteRef = useRef<HalftoneThemePalette>(
    HALFTONE_PALETTES[readThemeName()],
  );
  paletteRef.current = HALFTONE_PALETTES[themeMode];

  useEffect(() => {
    if (
      typeof document === "undefined" ||
      typeof MutationObserver === "undefined"
    ) {
      return undefined;
    }
    const syncTheme = () => {
      const nextTheme = readThemeName();
      setThemeMode(nextTheme);
      paletteRef.current = HALFTONE_PALETTES[nextTheme];
    };
    syncTheme();
    const themeObserver = new MutationObserver(syncTheme);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => themeObserver.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (typeof window === "undefined" || !canvas) return undefined;
    if (
      typeof navigator !== "undefined" &&
      /\bjsdom\b/i.test(navigator.userAgent)
    ) {
      return undefined;
    }

    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext("2d");
    } catch {
      ctx = null;
    }
    if (!ctx) return undefined;

    const context = ctx;
    const isHero = intensity === "hero";
    const pitch = isHero ? 22 : 26;
    const baseRadius = isHero ? 0.85 : 0.7;
    const maxRadius = isHero ? 1.85 : 1.4;
    const cursorRadiusPx = isHero ? 210 : 150;
    const cursorRadiusSq = cursorRadiusPx * cursorRadiusPx;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let rafId: number | null = null;
    let lastTime = 0;
    let pointerInfluence = 0;
    let pointerInside = false;

    const pointer = {
      targetX: -1000,
      targetY: -1000,
      x: -1000,
      y: -1000,
    };
    const ripples: ClickRipple[] = [];

    const bucketX: number[][] = Array.from({ length: BUCKET_COUNT }, () => []);
    const bucketY: number[][] = Array.from({ length: BUCKET_COUNT }, () => []);

    const drawFrame = (dtSec: number) => {
      const palette = paletteRef.current;
      context.clearRect(0, 0, width, height);

      for (let r = ripples.length - 1; r >= 0; r -= 1) {
        ripples[r]!.age += dtSec;
        if (ripples[r]!.age > 0.75) {
          ripples.splice(r, 1);
        }
      }

      const targetInfluence = pointerInside ? 1 : 0;
      pointerInfluence +=
        (targetInfluence - pointerInfluence) * (1 - Math.exp(-dtSec * 8));
      if (!pointerInside && pointerInfluence < 0.005) {
        pointerInfluence = 0;
      } else if (pointerInside && 1 - pointerInfluence < 0.005) {
        pointerInfluence = 1;
      }

      if (pointerInside) {
        if (pointer.x < -500) {
          pointer.x = pointer.targetX;
          pointer.y = pointer.targetY;
        } else {
          const lerp = 1 - Math.exp(-dtSec * 14);
          pointer.x += (pointer.targetX - pointer.x) * lerp;
          pointer.y += (pointer.targetY - pointer.y) * lerp;
          if (Math.abs(pointer.targetX - pointer.x) < 0.35) {
            pointer.x = pointer.targetX;
          }
          if (Math.abs(pointer.targetY - pointer.y) < 0.35) {
            pointer.y = pointer.targetY;
          }
        }
      }

      for (let b = 0; b < BUCKET_COUNT; b += 1) {
        bucketX[b]!.length = 0;
        bucketY[b]!.length = 0;
      }

      const invWidth = 1 / Math.max(1, width);
      const invHeight = 1 / Math.max(1, height);
      const scaleAlpha = isHero ? 1 : 0.62;
      const hasCursor = pointerInfluence > 0.005 && pointer.x > -200;
      const hasRipples = ripples.length > 0;

      for (let y = pitch * 0.5; y < height; y += pitch) {
        const ny = y * invHeight;
        const horizonRaw = isHero ? clamp01((ny - 0.32) / 0.68) : 0;
        const horizonFactor = horizonRaw * horizonRaw * 0.24;
        const yWave = Math.cos(y * 0.008) * 1.15;

        for (let x = pitch * 0.5; x < width; x += pitch) {
          const nx = x * invWidth;
          const w1 = Math.sin(x * 0.011 + yWave);
          const w2 = Math.cos((x * 0.72 + y * 0.86) * 0.009);
          const waveMix = clamp01(0.45 + 0.26 * w1 + 0.2 * w2);

          const hx = (x - width * 0.5) * invWidth;
          const horizonMound =
            horizonFactor * Math.max(0, 1 - Math.abs(hx) * 1.35);

          const readingDamp =
            isHero && nx < 0.62 && ny > 0.14 && ny < 0.86 ? 0.55 : 1;

          let cursorBoost = 0;
          if (hasCursor) {
            const dx = x - pointer.x;
            const dy = y - pointer.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < cursorRadiusSq) {
              const dist = Math.sqrt(distSq);
              const prox = 1 - dist / cursorRadiusPx;
              const ringMod = Math.sin(dist * 0.055) * 0.08 + 0.92;
              cursorBoost = prox * prox * ringMod * pointerInfluence;
            }
          }

          let rippleBoost = 0;
          if (hasRipples) {
            for (let r = 0; r < ripples.length; r += 1) {
              const wave = ripples[r]!;
              const dx = x - wave.x;
              const dy = y - wave.y;
              const dist = Math.sqrt(dx * dx + dy * dy);
              const front = wave.age * 460;
              const band = Math.abs(dist - front);
              if (band < 60) {
                const strength =
                  (1 - band / 60) * (1 - wave.age / 0.75) * 0.85;
                if (strength > rippleBoost) rippleBoost = strength;
              }
            }
          }

          const energy = clamp01(
            (waveMix * 0.36 + horizonMound) * readingDamp +
              Math.max(cursorBoost, rippleBoost * 0.85) * 0.92,
          );

          const bucket = Math.min(
            BUCKET_COUNT - 1,
            Math.floor(energy * BUCKET_COUNT),
          );
          bucketX[bucket]!.push(x);
          bucketY[bucket]!.push(y);
        }
      }

      for (let b = 0; b < BUCKET_COUNT; b += 1) {
        const xs = bucketX[b]!;
        const ys = bucketY[b]!;
        const count = xs.length;
        if (count === 0) continue;

        const ratio = b / (BUCKET_COUNT - 1);
        const radius =
          baseRadius + (maxRadius - baseRadius) * (ratio * ratio * 0.65 + ratio * 0.35);

        let fillColor: string;
        if (b <= 1) {
          const alpha =
            (palette.minAlpha + ratio * palette.maxWaveAlpha * 0.42) *
            scaleAlpha;
          fillColor = `rgba(${palette.baseRgb}, ${alpha.toFixed(3)})`;
        } else if (b <= 2) {
          const alpha =
            (palette.minAlpha + ratio * palette.maxWaveAlpha * 0.85) *
            scaleAlpha;
          fillColor = `rgba(${palette.accentRgb}, ${alpha.toFixed(3)})`;
        } else {
          const alpha =
            (palette.maxWaveAlpha * 0.52 +
              ratio * ratio * palette.maxCursorAlpha * 0.6) *
            scaleAlpha;
          fillColor = `rgba(${palette.peakRgb}, ${alpha.toFixed(3)})`;
        }

        context.beginPath();
        for (let i = 0; i < count; i += 1) {
          const cx = xs[i]!;
          const cy = ys[i]!;
          context.moveTo(cx + radius, cy);
          context.arc(cx, cy, radius, 0, TWO_PI);
        }
        context.fillStyle = fillColor;
        context.fill();
      }
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawFrame(0.016);
    };

    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastTime = 0;
    };

    const needsAnimation = () => {
      if (prefersReducedMotion) return false;
      if (ripples.length > 0) return true;
      const targetInfluence = pointerInside ? 1 : 0;
      if (Math.abs(targetInfluence - pointerInfluence) > 0.005) return true;
      if (
        pointerInside &&
        (Math.abs(pointer.targetX - pointer.x) > 0.35 ||
          Math.abs(pointer.targetY - pointer.y) > 0.35)
      ) {
        return true;
      }
      return false;
    };

    const tick = (now: number) => {
      rafId = null;
      if (document.visibilityState === "hidden") {
        lastTime = 0;
        return;
      }
      const prev = lastTime || now;
      const dtSec = Math.min(0.05, Math.max(0.001, (now - prev) / 1000));
      lastTime = now;

      drawFrame(dtSec);
      if (needsAnimation()) {
        rafId = requestAnimationFrame(tick);
      } else {
        lastTime = 0;
      }
    };

    const startLoop = () => {
      if (prefersReducedMotion || document.visibilityState === "hidden") {
        return;
      }
      if (rafId === null && needsAnimation()) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      pointer.targetX = event.clientX;
      pointer.targetY = event.clientY;
      pointerInside = true;
      if (prefersReducedMotion) return;
      startLoop();
    };

    const onPointerDown = (event: PointerEvent) => {
      if (prefersReducedMotion) return;
      if (ripples.length >= 3) ripples.shift();
      ripples.push({ x: event.clientX, y: event.clientY, age: 0 });
      startLoop();
    };

    const onPointerLeave = () => {
      pointerInside = false;
      startLoop();
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        stopLoop();
      } else if (needsAnimation()) {
        startLoop();
      }
    };

    const themeObserver = new MutationObserver(() => {
      drawFrame(0.016);
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(resize)
        : null;
    resizeObserver?.observe(document.documentElement);

    resize();

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);
    window.addEventListener("blur", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      stopLoop();
      themeObserver.disconnect();
      resizeObserver?.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("mouseleave", onPointerLeave);
      window.removeEventListener("blur", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [intensity, prefersReducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="interactive-grid-bg"
      data-theme-mode={themeMode}
      className={cn(
        "pointer-events-none fixed inset-0 z-0 h-full w-full select-none",
        className,
      )}
    />
  );
}
