import { Check } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { smoothEase } from "../motion";
import { cn } from "./cn";

export interface StepItem {
  id: string;
  label: string;
  caption?: string;
}

export interface StepperProps {
  steps: readonly StepItem[];
  currentStep: number;
  onStepSelect?: (stepIndex: number) => void;
  children: ReactNode;
  className?: string;
}

/**
 * Stepper grounded in DavidHDev/react-bits multi-step flow component,
 * with accessible step pills and compositor-only slide/opacity transitions.
 */
export function Stepper({
  steps,
  currentStep,
  onStepSelect,
  children,
  className,
}: StepperProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <div className={cn("flex flex-col gap-6", className)}>
      {/* Step Header Track */}
      <nav aria-label="Demo request steps" className="w-full">
        <ol className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-3">
          {steps.map((step, idx) => {
            const isActive = idx === currentStep;
            const isComplete = idx < currentStep;
            return (
              <li key={step.id}>
                <button
                  type="button"
                  onClick={() => onStepSelect?.(idx)}
                  aria-current={isActive ? "step" : undefined}
                  className={cn(
                    "flex w-full cursor-pointer items-center gap-3 rounded-[var(--radius-md)] border px-3.5 py-2.5 text-left transition-[background-color,border-color,color] duration-150",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--niti-focus-ring)]",
                    isActive
                      ? "border-[var(--accent-viridian-border)] bg-[var(--accent-viridian-soft)] text-[var(--niti-text-primary)]"
                      : isComplete
                        ? "border-[var(--accent-brass-border)] bg-[var(--niti-surface)] text-[var(--niti-text-primary)]"
                        : "border-[var(--niti-hairline)] bg-[var(--niti-surface)]/70 text-[var(--niti-text-secondary)] hover:border-[var(--niti-hairline-strong)] hover:text-[var(--niti-text-primary)]",
                  )}
                >
                  <span
                    className={cn(
                      "font-mono-tabular inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold transition-colors",
                      isActive
                        ? "border-[var(--accent-viridian)] bg-[var(--accent-viridian)] text-[#09120e]"
                        : isComplete
                          ? "border-[var(--accent-brass)] bg-[var(--accent-brass-soft)] text-[var(--accent-brass)]"
                          : "border-[var(--niti-hairline-strong)] bg-[var(--niti-canvas)] text-[var(--niti-text-tertiary)]",
                    )}
                  >
                    {isComplete ? (
                      <Check size={12} strokeWidth={2.2} aria-hidden="true" />
                    ) : (
                      idx + 1
                    )}
                  </span>

                  <span className="min-w-0">
                    <span className="block truncate text-xs font-semibold">
                      {step.label}
                    </span>
                    {step.caption ? (
                      <span className="block truncate text-[10.5px] text-[var(--niti-text-tertiary)]">
                        {step.caption}
                      </span>
                    ) : null}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Active Step Panel */}
      <AnimatePresence mode="wait">
        <motion.div
          key={steps[currentStep]?.id ?? currentStep}
          initial={
            prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }
          }
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
          transition={{ duration: 0.18, ease: smoothEase }}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
