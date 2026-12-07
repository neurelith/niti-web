import { motion, useReducedMotion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { snappySpring } from "../motion";
import { cn } from "./cn";

export interface TrueFocusProps {
  words: readonly string[];
  manualMode?: boolean;
  pauseBetweenAnimations?: number;
  borderColor?: string;
  className?: string;
}

interface FocusRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * TrueFocus grounded in DavidHDev/react-bits corner-bracket focus reticle.
 * Uses pure opacity + scale on unfocused words (zero CSS filter: blur()) for 60fps smoothness.
 */
export function TrueFocus({
  words,
  manualMode = false,
  pauseBetweenAnimations = 1800,
  borderColor = "var(--accent-brass)",
  className,
}: TrueFocusProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [activeIndex, setActiveIndex] = useState(0);
  const [rect, setRect] = useState<FocusRect | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    if (manualMode || prefersReducedMotion || words.length <= 1) return undefined;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % words.length);
    }, pauseBetweenAnimations);
    return () => clearInterval(timer);
  }, [manualMode, pauseBetweenAnimations, prefersReducedMotion, words.length]);

  useIsomorphicLayoutEffect(() => {
    const container = containerRef.current;
    const target = wordRefs.current[activeIndex];
    if (!container || !target) return;

    const measure = () => {
      setRect({
        x: target.offsetLeft,
        y: target.offsetTop,
        width: target.offsetWidth,
        height: target.offsetHeight,
      });
    };

    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    return () => observer.disconnect();
  }, [activeIndex, words]);

  const gap = 6;
  const cornerSize = 9;

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative inline-flex flex-wrap items-center gap-x-2.5 gap-y-1 select-none",
        className,
      )}
    >
      {words.map((word, idx) => {
        const isActive = idx === activeIndex;
        return (
          <span
            key={word}
            ref={(el) => {
              wordRefs.current[idx] = el;
            }}
            onMouseEnter={() => setActiveIndex(idx)}
            className={cn(
              "relative cursor-default px-1 py-0.5 transition-opacity duration-200",
              isActive
                ? "text-[var(--niti-text-primary)] opacity-100"
                : "text-[var(--niti-text-secondary)] opacity-55",
            )}
          >
            {word}
          </span>
        );
      })}

      {rect && !prefersReducedMotion ? (
        <motion.div
          aria-hidden="true"
          animate={{
            x: rect.x - gap,
            y: rect.y - gap,
            width: rect.width + gap * 2,
            height: rect.height + gap * 2,
          }}
          transition={snappySpring}
          className="pointer-events-none absolute top-0 left-0"
        >
          <span
            style={{ borderColor, width: cornerSize, height: cornerSize }}
            className="absolute top-0 left-0 rounded-tl-[2px] border-t-2 border-l-2"
          />
          <span
            style={{ borderColor, width: cornerSize, height: cornerSize }}
            className="absolute top-0 right-0 rounded-tr-[2px] border-t-2 border-r-2"
          />
          <span
            style={{ borderColor, width: cornerSize, height: cornerSize }}
            className="absolute bottom-0 left-0 rounded-bl-[2px] border-b-2 border-l-2"
          />
          <span
            style={{ borderColor, width: cornerSize, height: cornerSize }}
            className="absolute right-0 bottom-0 rounded-br-[2px] border-r-2 border-b-2"
          />
        </motion.div>
      ) : null}
    </div>
  );
}
