import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Transition,
} from "motion/react";
import { useEffect, useState } from "react";
import { snappySpring } from "../motion";
import { cn } from "./cn";

export interface RotatingTextProps {
  texts: readonly string[];
  rotationInterval?: number;
  transition?: Transition;
  className?: string;
}

/**
 * RotatingText grounded in DavidHDev/react-bits spring phrase cycling,
 * composited via transform + opacity only and respecting prefers-reduced-motion.
 */
export function RotatingText({
  texts,
  rotationInterval = 2800,
  transition = snappySpring,
  className,
}: RotatingTextProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion || texts.length <= 1) return undefined;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % texts.length);
    }, rotationInterval);
    return () => clearInterval(timer);
  }, [prefersReducedMotion, rotationInterval, texts.length]);

  const currentText = texts[index % Math.max(1, texts.length)] ?? "";

  if (prefersReducedMotion) {
    return <span className={cn("inline-flex", className)}>{currentText}</span>;
  }

  return (
    <span
      className={cn(
        "relative inline-flex overflow-hidden align-baseline",
        className,
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={`${index}-${currentText}`}
          initial={{ y: "65%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          exit={{ y: "-65%", opacity: 0 }}
          transition={transition}
          className="inline-block will-change-[transform,opacity]"
        >
          {currentText}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
