import {
  ArrowDown,
  ArrowRight,
  Calculator,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { NitiCube, type CubeAgentState } from "../../../entities/cube";
import { smoothEase } from "../../../shared/motion";
import { BlurFade, Button, RichPopover } from "../../../shared/ui";
import { SharmaAuditDialog } from "./SharmaAuditDialog";

export interface HeroSectionProps {
  onEnterWorkspace: () => void;
  onRunSample?: () => void;
  cubeState?: CubeAgentState;
  cubePaused?: boolean;
}

function computeResponsiveCubeSize(width: number): number {
  if (width < 640) return 144;
  if (width < 1024) return 172;
  return 204;
}

export function HeroSection({
  onEnterWorkspace,
  onRunSample,
  cubeState = "idle",
  cubePaused = false,
}: HeroSectionProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const cubeWrapRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const cubeInView = useInView(cubeWrapRef, { amount: 0.1 });

  const [cubeSizePx, setCubeSizePx] = useState<number>(() =>
    typeof window === "undefined"
      ? 204
      : computeResponsiveCubeSize(window.innerWidth),
  );

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const onResize = () => {
      setCubeSizePx(computeResponsiveCubeSize(window.innerWidth));
    };
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  function scrollToShowcase() {
    const el = document.getElementById("welcome-showcase");
    if (el && typeof el.scrollIntoView === "function") {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return (
    <section
      ref={heroRef}
      aria-label="Niti Local CA Workstation overview"
      className="relative mx-auto w-full max-w-[1160px] px-5 pt-28 pb-10 sm:px-8 sm:pt-32 sm:pb-14 lg:pt-36 lg:pb-16"
    >
      <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-[1.15fr_0.85fr] md:gap-12">
        {/* Left Column: Calm Editorial Thesis & Dual Actions */}
        <div>
          <BlurFade delay={0} duration={0.2}>
            <p className="font-mono-tabular inline-flex items-center gap-2 rounded-full border border-[var(--accent-viridian-border)] bg-[var(--accent-viridian-soft)] px-3 py-1 text-[10.5px] tracking-[0.06em] uppercase text-[var(--accent-viridian)]">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[var(--accent-viridian)]"
              />
              <span>LOCAL CA WORKSTATION · ZERO CLOUD EGRESS</span>
            </p>
          </BlurFade>

          <BlurFade delay={0.04} duration={0.22}>
            <h1 className="font-display-swiss mt-4 max-w-[16ch] text-[32px] text-[var(--niti-text-primary)] sm:text-[44px] lg:text-[54px]">
              <span className="font-normal text-[var(--niti-text-secondary)]">
                Autonomous{" "}
              </span>
              <span className="font-bold text-[var(--niti-text-primary)]">
                local intelligence
              </span>
              <span className="font-normal text-[var(--niti-text-secondary)]">
                {" "}
                for Indian{" "}
              </span>
              <span className="font-bold text-[var(--accent-viridian)]">
                Chartered{" "}
              </span>
              <span className="relative inline-block pb-1.5 font-bold tracking-[-0.028em] text-[var(--accent-viridian)] sm:pb-2">
                Accountants.
                <svg
                  aria-hidden="true"
                  viewBox="0 0 220 5"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute right-0 bottom-0 left-0 h-[5px] w-full overflow-visible"
                >
                  <motion.path
                    d="M 1 2.5 Q 110 4.5 219 2.5"
                    fill="none"
                    stroke="var(--accent-brass)"
                    strokeWidth={2.5}
                    strokeLinecap="round"
                    initial={{ pathLength: prefersReducedMotion ? 1 : 0 }}
                    animate={{ pathLength: 1 }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : { duration: 0.56, delay: 0.16, ease: smoothEase }
                    }
                  />
                </svg>
              </span>
            </h1>
          </BlurFade>

          <BlurFade delay={0.08} duration={0.22}>
            <p className="mt-4 max-w-[54ch] text-[13.5px] leading-[1.6] text-[var(--niti-text-secondary)] sm:text-[15px] sm:leading-[1.65]">
              Cross-verify Form 16 Part B against ITD AIS/TIS statements and
              savings passbooks, generate Old vs. New regime Excel computations,
              and stage Tally ledger flows on your desk without a single client
              byte leaving the firm.
            </p>
          </BlurFade>

          <BlurFade delay={0.12} duration={0.22}>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button
                variant="primary"
                size="md"
                onClick={onEnterWorkspace}
                rightIcon={
                  <ArrowRight size={14} strokeWidth={1.6} aria-hidden="true" />
                }
              >
                Launch Interactive Demo
              </Button>

              <Button
                variant="secondary"
                size="md"
                onClick={scrollToShowcase}
                rightIcon={
                  <ArrowDown size={14} strokeWidth={1.6} aria-hidden="true" />
                }
              >
                See How It Works
              </Button>
            </div>
          </BlurFade>

          {/* Inline Archival Technical Specs */}
          <BlurFade delay={0.16} duration={0.22} className="relative z-[30]">
            <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2">
              <RichPopover
                variant="inline"
                triggerLabel="100% Offline"
                triggerIcon={
                  <Lock size={11} strokeWidth={1.6} aria-hidden="true" />
                }
                eyebrow="ZERO CLOUD EGRESS"
                title="Air-Gapped Local CA Vault"
                description="Form 16 PDFs, AIS JSON files, bank passbooks, and SQLite audit logs stay strictly on your workstation."
                specs={[
                  { label: "Local Sidecar", value: "127.0.0.1:8642" },
                  { label: "Inference", value: "Local Ollama Runtime" },
                  { label: "Outbox Gate", value: "Maildir Partner Sign-Off" },
                ]}
                footerNote="No client byte ever leaves the firm"
                align="left"
                side="bottom"
              />

              <span
                aria-hidden="true"
                className="text-xs text-[var(--niti-text-tertiary)] select-none"
              >
                ·
              </span>

              <RichPopover
                variant="inline"
                triggerLabel="u/s 115BAC"
                triggerIcon={
                  <Calculator size={11} strokeWidth={1.6} aria-hidden="true" />
                }
                eyebrow="FY 2025-26 · AY 2026-27"
                title="Old vs. New Regime Audit Matrix"
                description="Automatic statutory ceiling validation across Section 80C, 80D, and 80TTA alongside default Section 115BAC slabs."
                specs={[
                  { label: "80C Cap", value: "₹1,50,000" },
                  { label: "80TTA Cap", value: "₹10,000 Savings" },
                  { label: "Output Artifact", value: ".xlsx Formula Workbook" },
                ]}
                footerNote="Side-by-side comparison before portal filing"
                align="center"
                side="bottom"
              />

              <span
                aria-hidden="true"
                className="text-xs text-[var(--niti-text-tertiary)] select-none"
              >
                ·
              </span>

              <RichPopover
                variant="inline"
                triggerLabel="Python Decimal"
                triggerIcon={
                  <ShieldCheck size={11} strokeWidth={1.6} aria-hidden="true" />
                }
                eyebrow="ARCHITECTURE ADR-0004"
                title="Zero LLM Tax Arithmetic"
                description="The local model selects tools and workflow steps only. Every slab, cess, surcharge, and interest delta runs deterministically in Python Decimal."
                specs={[
                  { label: "Precision", value: "Exact Decimal Rounding" },
                  { label: "Audit Trail", value: "SHA-256 Hash Chain" },
                  { label: "Verification", value: "ICAI Working-Paper Ready" },
                ]}
                footerNote="100% reproducible computation trace"
                align="right"
                side="bottom"
              />
            </div>
          </BlurFade>

          <BlurFade delay={0.19} duration={0.22} className="relative z-[10]">
            <div className="mt-5 max-w-[520px]">
              <SharmaAuditDialog
                triggerVariant="strip"
                compact={cubeSizePx < 160}
                onRunSample={onRunSample}
                onEnterWorkspace={onEnterWorkspace}
              />
            </div>
          </BlurFade>
        </div>

        {/* Right Column: Immediately Interactive 3D NitiCube inside Architectural Reticle */}
        <div
          ref={cubeWrapRef}
          className="relative flex flex-col items-center justify-center py-4"
        >
          <div className="relative flex w-full items-center justify-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex -translate-y-3 items-center justify-center"
            >
              <div className="absolute h-[260px] w-[260px] rounded-full border border-dashed border-[var(--niti-hairline-strong)] opacity-55 sm:h-[310px] sm:w-[310px]" />
              <div className="absolute h-[196px] w-[196px] rounded-full border border-[var(--accent-brass-border)] opacity-30 sm:h-[236px] sm:w-[236px]" />
            </div>

            <NitiCube
              variant="hero"
              sizePx={cubeSizePx}
              interactive
              showControls
              state={cubeState}
              paused={cubePaused || !cubeInView}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
