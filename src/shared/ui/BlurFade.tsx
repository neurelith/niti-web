import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { smoothEase } from "../motion";
import { cn } from "./cn";

export interface BlurFadeProps {
  children: ReactNode;
  delay?: number;
  duration?: number;
  yOffset?: number;
  /** Retained for API compatibility; animations use pure GPU-composited transform and opacity. */
  blur?: string;
  inView?: boolean;
  className?: string;
}

export function BlurFade({
  children,
  delay = 0,
  duration = 0.24,
  yOffset = 10,
  inView = false,
  className,
}: BlurFadeProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const clampedDuration = Math.min(0.32, Math.max(0.12, duration));

  const initialVariant = prefersReducedMotion
    ? { opacity: 0 }
    : { opacity: 0, y: yOffset };

  const visibleVariant = prefersReducedMotion
    ? { opacity: 1 }
    : { opacity: 1, y: 0 };

  if (inView) {
    return (
      <motion.div
        initial={initialVariant}
        whileInView={visibleVariant}
        viewport={{ once: true, amount: 0.16 }}
        transition={{
          duration: prefersReducedMotion ? 0.14 : clampedDuration,
          delay: prefersReducedMotion ? 0 : delay,
          ease: smoothEase,
        }}
        className={cn(className)}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={initialVariant}
      animate={visibleVariant}
      transition={{
        duration: prefersReducedMotion ? 0.14 : clampedDuration,
        delay: prefersReducedMotion ? 0 : delay,
        ease: smoothEase,
      }}
      className={cn(className)}
    >
      {children}
    </motion.div>
  );
}
