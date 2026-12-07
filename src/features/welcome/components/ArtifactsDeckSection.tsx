import {
  ArrowRight,
  FileSpreadsheet,
  Lock,
  Monitor,
  ShieldCheck,
} from "lucide-react";
import {
  BlurFade,
  Button,
  CardSwap,
  TrueFocus,
  type CardSwapDeckItem,
} from "../../../shared/ui";

const ARTIFACT_DECK_ITEMS: readonly CardSwapDeckItem[] = [
  {
    id: "form16-ais",
    eyebrow: "ARTIFACT 01 · TAX TRIAGE",
    title: "Form 16 Part B vs. ITD AIS Variance Slip",
    metric: "+₹14,200 Flagged",
    metricTone: "brass",
    body: (
      <div className="font-mono-tabular flex flex-col gap-2">
        <div className="flex justify-between rounded-[var(--radius-sm)] border border-[var(--niti-hairline)] bg-[var(--niti-canvas)] px-3 py-2">
          <span>Employer Form 16 Interest</span>
          <span className="text-[var(--niti-text-primary)]">₹0</span>
        </div>
        <div className="flex justify-between rounded-[var(--radius-sm)] border border-[var(--niti-hairline)] bg-[var(--niti-canvas)] px-3 py-2">
          <span>AIS / Bank Savings & FD</span>
          <span className="text-[var(--accent-brass)]">₹14,200</span>
        </div>
        <p className="font-sans text-[11.5px] text-[var(--niti-text-secondary)]">
          Catches missing bank interest before Section 143(1) demand notices
          arrive.
        </p>
      </div>
    ),
    footer: "Python Decimal · Zero LLM Math",
  },
  {
    id: "regime-xlsx",
    eyebrow: "ARTIFACT 02 · COMPUTATION WORKBOOK",
    title: "Old vs. New Regime (u/s 115BAC) .xlsx Matrix",
    metric: "₹18,400 Saved",
    metricTone: "viridian",
    body: (
      <div className="font-mono-tabular flex flex-col gap-2">
        <div className="flex justify-between rounded-[var(--radius-sm)] border border-[var(--niti-hairline)] bg-[var(--niti-canvas)] px-3 py-2">
          <span>Chapter VI-A (80C + 80D)</span>
          <span className="text-[var(--niti-text-primary)]">₹1,75,000</span>
        </div>
        <div className="flex justify-between rounded-[var(--radius-sm)] border border-[var(--accent-viridian-border)] bg-[var(--accent-viridian-soft)] px-3 py-2">
          <span>Recommended Regime</span>
          <span className="text-[var(--accent-viridian)]">Old Regime</span>
        </div>
        <p className="font-sans text-[11.5px] text-[var(--niti-text-secondary)]">
          Generates formula-backed Excel workbooks stamped DRAFT FOR CA REVIEW.
        </p>
      </div>
    ),
    footer: "client_01_computation.xlsx",
  },
  {
    id: "tally-checkpoint",
    eyebrow: "ARTIFACT 03 · LOCAL ERP FLOW",
    title: "TallyPrime Checkpoint Navigation + Esc ×2 Kill Switch",
    metric: "Partner Controlled",
    metricTone: "neutral",
    body: (
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--niti-hairline)] bg-[var(--niti-canvas)] px-3 py-2 text-[11.5px]">
          <Monitor
            size={14}
            strokeWidth={1.6}
            aria-hidden="true"
            className="shrink-0 text-[var(--accent-viridian)]"
          />
          <span>Local Qwen2.5-VL screen checkpointing</span>
        </div>
        <div className="flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--niti-hairline)] bg-[var(--niti-canvas)] px-3 py-2 text-[11.5px]">
          <Lock
            size={14}
            strokeWidth={1.6}
            aria-hidden="true"
            className="shrink-0 text-[var(--accent-brass)]"
          />
          <span>Hardware Esc ×2 instant abort on any step</span>
        </div>
      </div>
    ),
    footer: "Runs strictly on localhost",
  },
  {
    id: "sha256-seal",
    eyebrow: "ARTIFACT 04 · ICAI WORKING PAPER",
    title: "Tamper-Evident SHA-256 SQLite Audit Chain",
    metric: "Chain Verified",
    metricTone: "viridian",
    body: (
      <div className="font-mono-tabular flex flex-col gap-2">
        <div className="flex items-center justify-between rounded-[var(--radius-sm)] border border-[var(--niti-hairline)] bg-[var(--niti-canvas)] px-3 py-2">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck
              size={13}
              strokeWidth={1.6}
              aria-hidden="true"
              className="text-[var(--accent-viridian)]"
            />
            <span>#004 excel.build</span>
          </span>
          <span className="text-[var(--accent-viridian)]">9f8a4c...01b7</span>
        </div>
        <p className="font-sans text-[11.5px] text-[var(--niti-text-secondary)]">
          Every extracted PDF, reconciled gap, and partner sign-off decision is
          cryptographically linked.
        </p>
      </div>
    ),
    footer: "ICAI Working-Paper Ready",
  },
];

export interface ArtifactsDeckSectionProps {
  onBookDemo: (prefillContext?: string) => void;
}

export function ArtifactsDeckSection({
  onBookDemo,
}: ArtifactsDeckSectionProps) {
  return (
    <section
      id="welcome-artifacts"
      className="scroll-mt-28 border-t border-[var(--niti-hairline)] pt-16 sm:pt-20"
    >
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14">
        <BlurFade inView delay={0} duration={0.22}>
          <div>
            <p className="font-mono-tabular inline-flex items-center gap-2 rounded-full border border-[var(--accent-viridian-border)] bg-[var(--accent-viridian-soft)] px-2.5 py-0.5 text-[10px] tracking-[0.06em] uppercase text-[var(--accent-viridian)]">
              PRACTICE ARTIFACTS
            </p>

            <h2 className="font-display-swiss mt-3 text-[30px] text-[var(--niti-text-primary)] sm:text-[38px]">
              <span className="font-normal text-[var(--niti-text-secondary)]">
                Built around real{" "}
              </span>
              <span className="font-bold text-[var(--niti-text-primary)]">
                working papers.
              </span>
            </h2>

            <div className="mt-4">
              <TrueFocus
                words={["Form 16", "AIS / TIS", "u/s 115BAC", "SHA-256"]}
                className="font-mono-tabular text-xs font-semibold tracking-[0.03em] uppercase"
              />
            </div>

            <p className="mt-4 max-w-[46ch] text-xs leading-relaxed text-[var(--niti-text-secondary)] sm:text-[13.5px]">
              Cycle through the exact outputs Niti produces on your desk:
              reconciled AIS interest slips, deterministic Excel workbooks,
              checkpointed Tally flows, and ICAI audit hashes.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button
                variant="primary"
                size="md"
                onClick={() => onBookDemo()}
                rightIcon={
                  <ArrowRight size={14} strokeWidth={1.6} aria-hidden="true" />
                }
              >
                Try Niti Free
              </Button>
              <Button
                variant="secondary"
                size="md"
                onClick={() =>
                  onBookDemo("Old vs. New Regime (u/s 115BAC) Audit")
                }
                leftIcon={
                  <FileSpreadsheet
                    size={14}
                    strokeWidth={1.6}
                    aria-hidden="true"
                    className="text-[var(--accent-brass)]"
                  />
                }
              >
                Request Sample Pack
              </Button>
            </div>
          </div>
        </BlurFade>

        <div className="mr-7 sm:mr-9">
          <CardSwap items={ARTIFACT_DECK_ITEMS} />
        </div>
      </div>
    </section>
  );
}
