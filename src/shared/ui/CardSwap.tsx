import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { snappySpring } from "../motion";
import { cn } from "./cn";

export interface CardSwapDeckItem {
  id: string;
  eyebrow: string;
  title: string;
  metric: string;
  metricTone?: "viridian" | "brass" | "neutral";
  body: ReactNode;
  footer?: string;
}

export interface CardSwapProps {
  items: readonly CardSwapDeckItem[];
  autoplayMs?: number;
  className?: string;
}

/**
 * CardSwap grounded in DavidHDev/react-bits interactive 3D stacked card deck,
 * built on pure GPU-composited Motion transforms with drag/click/keyboard navigation.
 */
export function CardSwap({
  items,
  autoplayMs = 0,
  className,
}: CardSwapProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const didDragRef = useRef(false);

  const count = items.length;
  const safeActive = count > 0 ? activeIndex % count : 0;

  const goNext = () => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev + 1) % count);
  };

  const goPrev = () => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev - 1 + count) % count);
  };

  useEffect(() => {
    if (autoplayMs <= 0 || paused || prefersReducedMotion || count <= 1) {
      return undefined;
    }
    const id = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, autoplayMs);
    return () => clearInterval(id);
  }, [autoplayMs, count, paused, prefersReducedMotion]);

  if (count === 0) return null;

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className={cn("flex flex-col gap-4", className)}
    >
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="Interactive practice artifact deck"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") {
            e.preventDefault();
            goNext();
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            goPrev();
          }
        }}
        className="relative h-[300px] w-full select-none focus-visible:outline-none sm:h-[310px]"
        style={{ perspective: "1100px" }}
      >
        {items.map((item, idx) => {
          const offset = (idx - safeActive + count) % count;
          const isFront = offset === 0;
          const visible = offset < 4;
          const translateX = offset * 12;
          const translateY = offset * -8;
          const translateZ = -offset * 46;
          const scale = 1 - offset * 0.045;
          const rotateZ = offset * 1.2;
          const opacity = visible ? 1 - offset * 0.16 : 0;

          return (
            <motion.div
              key={item.id}
              aria-hidden={!isFront}
              onClick={() => {
                if (didDragRef.current) {
                  didDragRef.current = false;
                  return;
                }
                if (isFront) {
                  goNext();
                } else {
                  setActiveIndex(idx);
                }
              }}
              drag={isFront && !prefersReducedMotion ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.28}
              onDragEnd={(_e, info) => {
                if (info.offset.x < -55) {
                  didDragRef.current = true;
                  goNext();
                } else if (info.offset.x > 55) {
                  didDragRef.current = true;
                  goPrev();
                }
              }}
              animate={
                prefersReducedMotion
                  ? {
                      opacity: isFront ? 1 : 0,
                      x: 0,
                      y: 0,
                      scale: 1,
                    }
                  : {
                      x: translateX,
                      y: translateY,
                      z: translateZ,
                      scale,
                      rotateZ,
                      opacity,
                    }
              }
              transition={snappySpring}
              style={{
                zIndex: count - offset,
                transformOrigin: "center bottom",
                pointerEvents: isFront || visible ? "auto" : "none",
              }}
              className={cn(
                "absolute inset-0 flex cursor-pointer flex-col justify-between rounded-2xl border border-[var(--niti-hairline-strong)] bg-[var(--niti-surface-elevated)] p-5 shadow-[var(--niti-specular-top),var(--niti-dock-shadow)] will-change-transform sm:p-6",
                isFront && "hover:border-[var(--accent-brass-border)]",
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-[var(--niti-hairline)] pb-3">
                  <span className="font-mono-tabular text-[10px] tracking-[0.06em] uppercase text-[var(--niti-text-tertiary)]">
                    {item.eyebrow}
                  </span>
                  <span
                    className={cn(
                      "font-mono-tabular rounded-full border px-2.5 py-0.5 text-[10.5px] font-medium",
                      item.metricTone === "brass"
                        ? "border-[var(--accent-brass-border)] bg-[var(--accent-brass-soft)] text-[var(--niti-approval-text)]"
                        : item.metricTone === "neutral"
                          ? "border-[var(--niti-hairline-strong)] bg-[var(--niti-canvas)] text-[var(--niti-text-secondary)]"
                          : "border-[var(--accent-viridian-border)] bg-[var(--accent-viridian-soft)] text-[var(--accent-viridian)]",
                    )}
                  >
                    {item.metric}
                  </span>
                </div>

                <h3 className="font-display-swiss mt-3.5 text-lg font-semibold text-[var(--niti-text-primary)] sm:text-xl">
                  {item.title}
                </h3>

                <div className="mt-3 text-xs leading-relaxed text-[var(--niti-text-secondary)]">
                  {item.body}
                </div>
              </div>

              <div className="font-mono-tabular flex items-center justify-between border-t border-[var(--niti-hairline)] pt-3 text-[11px] text-[var(--niti-text-tertiary)]">
                <span>{item.footer ?? "Click or drag card to cycle"}</span>
                <span>
                  {String(idx + 1).padStart(2, "0")} /{" "}
                  {String(count).padStart(2, "0")}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Deck Controls */}
      <div className="flex items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-1.5">
          {items.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              aria-label={`Show card ${idx + 1}: ${item.title}`}
              onClick={() => setActiveIndex(idx)}
              className={cn(
                "h-1.5 cursor-pointer rounded-full transition-[width,background-color] duration-200",
                idx === safeActive
                  ? "w-6 bg-[var(--accent-viridian)]"
                  : "w-1.5 bg-[var(--niti-hairline-strong)] hover:bg-[var(--niti-text-tertiary)]",
              )}
            />
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous artifact card"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--niti-hairline-strong)] bg-[var(--niti-surface)] text-[var(--niti-text-secondary)] transition-colors hover:bg-[var(--niti-surface-hover)] hover:text-[var(--niti-text-primary)]"
          >
            <ChevronLeft size={14} strokeWidth={1.6} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next artifact card"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--niti-hairline-strong)] bg-[var(--niti-surface)] text-[var(--niti-text-secondary)] transition-colors hover:bg-[var(--niti-surface-hover)] hover:text-[var(--niti-text-primary)]"
          >
            <ChevronRight size={14} strokeWidth={1.6} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
