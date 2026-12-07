import { ArrowRight, CalendarCheck2 } from "lucide-react";
import { motion } from "motion/react";
import { useEffect } from "react";
import type { CubeAgentState } from "../../entities/cube";
import type { ThemeMode } from "../../shared/layout/theme";
import { ScrollTextReveal, smoothTransition } from "../../shared/motion";
import {
  AccordionOS,
  AnimatedBeamPipeline,
  BlurFade,
  Button,
  InteractiveGridBackground,
  SpecularButton,
  SpotlightCard,
} from "../../shared/ui";
import { ArtifactsDeckSection } from "./components/ArtifactsDeckSection";
import { BentoShowcase } from "./components/BentoShowcase";
import { DockingBlueprintRunway } from "./components/DockingBlueprintRunway";
import { LandingNav } from "./components/LandingNav";
import { PerspectiveShowcase } from "./components/PerspectiveShowcase";
import { ReconciliationCompare } from "./components/ReconciliationCompare";

export interface WelcomePageProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onBookDemo: (prefillContext?: string) => void;
  initialSection?: string;
  onInitialSectionHandled?: () => void;
  cubeState?: CubeAgentState;
  cubePaused?: boolean;
}

export function WelcomePage({
  theme,
  onToggleTheme,
  onBookDemo,
  initialSection,
  onInitialSectionHandled,
  cubeState = "idle",
  cubePaused = false,
}: WelcomePageProps) {
  useEffect(() => {
    if (!initialSection || typeof document === "undefined") return undefined;
    const rafId = requestAnimationFrame(() => {
      const target = document.getElementById(initialSection);
      if (target && typeof target.scrollIntoView === "function") {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      onInitialSectionHandled?.();
    });
    return () => cancelAnimationFrame(rafId);
  }, [initialSection, onInitialSectionHandled]);
  return (
    <motion.div
      key="niti-welcome-page"
      initial={{ opacity: 0.001 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={smoothTransition}
      className="relative min-h-screen w-full overflow-x-clip bg-[var(--niti-canvas)] bg-[image:var(--niti-ambient-glow)] text-[var(--niti-text-primary)]"
    >
      <div
        aria-hidden="true"
        className="niti-anodized-noise fixed inset-0 z-0"
      />
      <InteractiveGridBackground intensity="hero" />

      <LandingNav
        theme={theme}
        onToggleTheme={onToggleTheme}
        onBookDemo={() => onBookDemo()}
        currentRoute="home"
      />

      <main className="relative z-[1]">
        {/* Restored 60fps Scroll-Choreographed 3D Cube Solve + CAD Wireframe + Telemetry Runway */}
        <DockingBlueprintRunway
          onBookDemo={onBookDemo}
          cubeState={cubeState}
          cubePaused={cubePaused}
        />

        {/* Scroll-Driven 3D Perspective Workbench Showcase */}
        <PerspectiveShowcase onBookDemo={onBookDemo} />

        <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-24 px-5 pb-28 sm:gap-32 sm:px-8">
          {/* Chapter 1: Scroll-Revealed Filing Thesis + AccordionOS Checkpoint Stage */}
          <section
            id="welcome-reality"
            className="scroll-mt-28 border-y border-[var(--niti-hairline)] py-16 sm:py-20"
          >
            <BlurFade inView delay={0} duration={0.22}>
              <p className="font-mono-tabular mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--accent-viridian-border)] bg-[var(--accent-viridian-soft)] px-2.5 py-0.5 text-[10px] tracking-[0.06em] uppercase text-[var(--accent-viridian)]">
                FILING REALITY
              </p>
            </BlurFade>

            <ScrollTextReveal
              text="Every rupee checked before the portal sees it. Zero client PDFs leave your desk, and the model never guesses tax arithmetic."
              highlightWords={["checked", "Zero", "arithmetic"]}
            />

            <AccordionOS className="mt-14" />
          </section>

          {/* Chapter 2: Deterministic Local CA Pipeline */}
          <section id="welcome-pipeline" className="scroll-mt-28">
            <BlurFade inView delay={0.02} duration={0.22}>
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="font-mono-tabular inline-flex items-center gap-2 rounded-full border border-[var(--accent-brass-border)] bg-[var(--accent-brass-soft)] px-2.5 py-0.5 text-[10px] tracking-[0.06em] uppercase text-[var(--accent-brass)]">
                    DETERMINISTIC PIPELINE
                  </p>
                  <h2 className="font-display-swiss mt-3 text-[32px] text-[var(--niti-text-primary)] sm:text-[40px]">
                    <span className="font-normal text-[var(--niti-text-secondary)]">
                      Four local inputs,{" "}
                    </span>
                    <span className="relative inline-block pb-0.5 font-bold text-[var(--accent-viridian)] after:absolute after:right-0 after:bottom-0 after:left-0 after:h-[2px] after:rounded-full after:bg-[var(--accent-brass)]">
                      one verified ledger.
                    </span>
                  </h2>
                  <p className="mt-3 max-w-[66ch] text-xs leading-relaxed text-[var(--niti-text-secondary)] sm:text-[13px]">
                    Part B TDS schedules, ITD Annual Information Statements,
                    bank passbook credits, and local Maildir notes flow through
                    sandboxed parsers into Section 115BAC comparison workbooks
                    before reaching the partner review desk.
                  </p>
                </div>
                <span className="font-mono-tabular text-xs text-[var(--niti-text-tertiary)]">
                  FY 2025-26 · AY 2026-27
                </span>
              </div>
            </BlurFade>

            <AnimatedBeamPipeline />
          </section>

          {/* Interactive Practice Artifact Deck (React Bits CardSwap + TrueFocus) */}
          <ArtifactsDeckSection onBookDemo={onBookDemo} />

          {/* Chapter 3: Interactive Reconciliation Compare & Governance Pillars */}
          <section id="welcome-reconcile" className="scroll-mt-28">
            <BlurFade inView delay={0.02} duration={0.22}>
              <div className="mb-8">
                <p className="font-mono-tabular text-[11px] tracking-[0.06em] uppercase text-[var(--niti-text-tertiary)]">
                  BUILT FOR PRACTICE
                </p>
                <h2 className="font-display-swiss mt-2 text-[32px] text-[var(--niti-text-primary)] sm:text-[40px]">
                  <span className="font-normal text-[var(--niti-text-secondary)]">
                    Catch{" "}
                  </span>
                  <span className="relative inline-block pb-0.5 font-bold text-[var(--niti-text-primary)] after:absolute after:right-0 after:bottom-0 after:left-0 after:h-[2px] after:rounded-full after:bg-[var(--niti-highlight-amber)]">
                    interest gaps
                  </span>
                  <span className="font-normal text-[var(--niti-text-secondary)]">
                    {" "}
                    before notices arrive.
                  </span>
                </h2>
                <p className="mt-3 max-w-[68ch] text-xs leading-relaxed text-[var(--niti-text-secondary)] sm:text-[13px]">
                  Audit Section 80C, 80D, and 80TTA limits against bank savings
                  interest variances, hold Maildir follow-up notices at partner
                  sign-off, and retain ICAI-ready working papers with
                  cryptographic provenance.
                </p>
              </div>
            </BlurFade>

            <ReconciliationCompare />

            <div className="mt-10">
              <BentoShowcase />
            </div>
          </section>

          {/* Chapter 4: Closing CTA & Archival Footer */}
          <section id="welcome-ready" className="scroll-mt-28">
            <SpotlightCard
              registrationTicks
              className="flex flex-col items-start justify-between gap-6 px-6 py-8 sm:flex-row sm:items-center sm:px-8 sm:py-10"
            >
              <div>
                <p className="font-mono-tabular text-[11px] tracking-[0.06em] uppercase text-[var(--niti-text-tertiary)]">
                  TRY NITI ON YOUR DESK
                </p>
                <h2 className="font-display-swiss mt-2 text-[30px] text-[var(--niti-text-primary)] sm:text-[36px]">
                  <span className="font-normal text-[var(--niti-text-secondary)]">
                    Ready for{" "}
                  </span>
                  <span className="relative inline-block pb-0.5 font-bold text-[var(--niti-text-primary)] after:absolute after:right-0 after:bottom-0 after:left-0 after:h-[2px] after:rounded-full after:bg-[var(--niti-accent)]">
                    AY 2026-27
                  </span>
                  <span className="font-bold text-[var(--niti-text-primary)]">
                    {" "}
                    filing season?
                  </span>
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <SpecularButton
                  tone="obsidian"
                  size="md"
                  onClick={() => onBookDemo()}
                  rightIcon={
                    <ArrowRight size={15} strokeWidth={1.6} aria-hidden="true" />
                  }
                >
                  Try Niti Free
                </SpecularButton>

                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => onBookDemo("Walkthrough Demo")}
                  className="h-10 rounded-full px-4"
                  leftIcon={
                    <CalendarCheck2
                      size={14}
                      strokeWidth={1.6}
                      aria-hidden="true"
                      className="text-[var(--accent-viridian)]"
                    />
                  }
                >
                  Book Demo
                </Button>
              </div>
            </SpotlightCard>

            <footer className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--niti-hairline)] pt-5 text-[11px] text-[var(--niti-text-tertiary)]">
              <span className="font-mono-tabular">
                Niti · Local CA Workstation · Zero Cloud Egress
              </span>
              <span className="font-mono-tabular">
                Python Decimal · SHA-256 Audited
              </span>
            </footer>
          </section>
        </div>
      </main>
    </motion.div>
  );
}
