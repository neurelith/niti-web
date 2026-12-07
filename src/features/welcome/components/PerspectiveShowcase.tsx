import {
  ArrowRight,
  CheckCircle2,
  Lock,
  MailCheck,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useRef, useState } from "react";
import { formatInr } from "../../../lib/format";
import { smoothEase, snappySpring } from "../../../shared/motion";
import { Badge, BorderGlow, Button, Kbd } from "../../../shared/ui";
import { cn } from "../../../shared/ui/cn";
import { SharmaAuditDialog } from "./SharmaAuditDialog";

export interface PerspectiveShowcaseProps {
  onBookDemo: (prefillContext?: string) => void;
}

type PreviewTabId = "feed" | "approvals" | "audit";

const PREVIEW_TABS: readonly {
  id: PreviewTabId;
  label: string;
}[] = [
  { id: "feed", label: "Feed" },
  { id: "approvals", label: "Approvals" },
  { id: "audit", label: "Audit" },
];

const FEED_STEPS = [
  {
    step: "01",
    tool: "pdf.extract_typed",
    title: "Form 16 Part B · ITD AIS JSON · HDFC Passbook",
    detail: "Gross Salary ₹12,40,000 verified locally; zero bytes uploaded.",
    status: "Verified",
    tone: "verified" as const,
  },
  {
    step: "02",
    tool: "tax.reconcile",
    title: "AIS Savings & FD Interest Variance Flagged",
    detail:
      "ITD AIS reports ₹46,800 vs. bank passbook ₹32,600 (+₹14,200 gap · Sec 80TTA ₹10,000 cap applied).",
    status: "+₹14,200 Gap",
    tone: "approval" as const,
  },
  {
    step: "03",
    tool: "tax.compute(FY2025-26.yaml)",
    title: "Old vs. New Regime (u/s 115BAC) · client_01_computation.xlsx",
    detail:
      "Computed deterministically in Python Decimal; ₹18,400 tax delta traced before filing.",
    status: "Draft Ready",
    tone: "verified" as const,
  },
] as const;

const AUDIT_BLOCKS = [
  {
    seq: "#001",
    op: "mail.scan_maildir",
    meta: "3 local attachments matched",
    hash: "4a18e2...c90e",
  },
  {
    seq: "#002",
    op: "pdf.extract_typed",
    meta: "Form 16 + AIS + Bank FD",
    hash: "7b329a...e419",
  },
  {
    seq: "#003",
    op: "tax.reconcile",
    meta: "+₹14,200 interest variance",
    hash: "3c91f0...a204",
  },
  {
    seq: "#004",
    op: "excel.build_computation",
    meta: "client_01_computation.xlsx",
    hash: "9f8a4c...01b7",
  },
] as const;

export function PerspectiveShowcase({ onBookDemo }: PerspectiveShowcaseProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [activeTab, setActiveTab] = useState<PreviewTabId>("feed");
  const [slipDecision, setSlipDecision] = useState<
    "pending" | "approved" | "held"
  >("pending");

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start 0.85", "start 0.25"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    mass: 0.6,
    restDelta: 0.001,
  });

  const rotateX = useTransform(smoothProgress, [0, 1], [14, 0]);
  const scale = useTransform(smoothProgress, [0, 1], [0.95, 1]);
  const y = useTransform(smoothProgress, [0, 1], [22, 0]);

  return (
    <section
      id="welcome-showcase"
      ref={stageRef}
      aria-label="Interactive CA Workbench Preview"
      className="relative mx-auto w-full max-w-[1160px] scroll-mt-28 px-5 pt-4 pb-16 sm:px-8 sm:pt-8 sm:pb-24"
    >
      <div style={{ perspective: "1000px" }}>
        <motion.div
          style={
            prefersReducedMotion
              ? undefined
              : {
                  rotateX,
                  scale,
                  y,
                  transformOrigin: "center bottom",
                }
          }
          className="will-change-transform"
        >
          <BorderGlow borderRadius={16}>
            {/* Workbench Preview Window Chrome */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--niti-hairline)] bg-[var(--niti-surface-elevated)] px-4 py-3 sm:px-6">
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 shrink-0 rounded-full bg-[var(--accent-viridian)]"
                />
                <span className="font-mono-tabular truncate text-[11px] font-medium text-[var(--niti-text-primary)]">
                  client_01 · Rajesh Sharma (ITR-1 · FY 2025-26)
                </span>
                <span className="font-mono-tabular hidden text-[10px] text-[var(--niti-text-tertiary)] lg:inline">
                  · Zero Cloud Egress
                </span>
              </div>

              {/* Interactive Feed / Approvals / Audit Tab Switcher */}
              <div
                role="tablist"
                aria-label="Workbench preview tabs"
                className="inline-flex items-center gap-1 rounded-full border border-[var(--niti-hairline-strong)] bg-[var(--niti-canvas)] p-1"
              >
                {PREVIEW_TABS.map((tab) => {
                  const isActive = tab.id === activeTab;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveTab(tab.id)}
                      className={cn(
                        "relative cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-[var(--niti-focus-ring)] focus-visible:outline-none",
                        isActive
                          ? "text-[var(--niti-text-primary)]"
                          : "text-[var(--niti-text-secondary)] hover:text-[var(--niti-text-primary)]",
                      )}
                    >
                      {isActive ? (
                        <motion.span
                          layoutId="showcase-preview-pill"
                          transition={snappySpring}
                          aria-hidden="true"
                          className="absolute inset-0 rounded-full border border-[var(--niti-hairline-strong)] bg-[var(--niti-surface-elevated)] shadow-[var(--niti-specular-top)]"
                        />
                      ) : null}
                      <span className="relative z-[1]">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <Button
                variant="secondary"
                size="sm"
                onClick={() => onBookDemo("ITR Filing & Form 16 / AIS Reconciliation")}
                rightIcon={
                  <ArrowRight size={13} strokeWidth={1.6} aria-hidden="true" />
                }
              >
                Book Firm Demo
              </Button>
            </div>

            {/* Preview Body */}
            <div className="bg-[var(--niti-canvas)]/70 p-4 sm:p-6">
              <AnimatePresence mode="wait">
                {activeTab === "feed" ? (
                  <motion.div
                    key="preview-feed"
                    initial={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : { opacity: 0, y: 6 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: -4 }
                    }
                    transition={{ duration: 0.18, ease: smoothEase }}
                    className="flex flex-col gap-4"
                  >
                    {/* Summary Strip */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div className="rounded-[var(--radius-md)] border border-[var(--niti-hairline)] bg-[var(--niti-surface)] p-3.5">
                        <p className="font-mono-tabular text-[10px] tracking-[0.06em] uppercase text-[var(--niti-text-tertiary)]">
                          Form 16 Gross Salary
                        </p>
                        <p className="font-mono-tabular mt-1 text-xl font-semibold text-[var(--niti-text-primary)]">
                          ₹{formatInr(1240000)}
                        </p>
                      </div>

                      <div className="rounded-[var(--radius-md)] border border-[var(--accent-brass-border)] bg-[var(--accent-brass-soft)] p-3.5">
                        <p className="font-mono-tabular text-[10px] tracking-[0.06em] uppercase text-[var(--accent-brass)]">
                          AIS Interest Variance
                        </p>
                        <p className="font-mono-tabular mt-1 text-xl font-semibold text-[var(--niti-approval-text)]">
                          +₹{formatInr(14200)}
                        </p>
                      </div>

                      <div className="rounded-[var(--radius-md)] border border-[var(--accent-viridian-border)] bg-[var(--accent-viridian-soft)] p-3.5">
                        <p className="font-mono-tabular text-[10px] tracking-[0.06em] uppercase text-[var(--accent-viridian)]">
                          Regime Tax Savings
                        </p>
                        <p className="font-mono-tabular mt-1 text-xl font-semibold text-[var(--niti-verified-text)]">
                          ₹{formatInr(18400)}
                        </p>
                      </div>
                    </div>

                    {/* Deterministic Step Feed */}
                    <div className="divide-y divide-[var(--niti-hairline)] rounded-[var(--radius-md)] border border-[var(--niti-hairline-strong)] bg-[var(--niti-surface)]">
                      {FEED_STEPS.map((item) => (
                        <div
                          key={item.step}
                          className="flex flex-col justify-between gap-2 px-4 py-3 sm:flex-row sm:items-center"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-mono-tabular text-[10px] text-[var(--niti-text-tertiary)]">
                                {item.step}
                              </span>
                              <span className="font-mono-tabular inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent-viridian)]">
                                <Terminal
                                  size={11}
                                  strokeWidth={1.6}
                                  aria-hidden="true"
                                />
                                {item.tool}
                              </span>
                            </div>
                            <p className="mt-1 text-xs font-medium text-[var(--niti-text-primary)]">
                              {item.title}
                            </p>
                            <p className="mt-0.5 text-[11.5px] text-[var(--niti-text-secondary)]">
                              {item.detail}
                            </p>
                          </div>

                          <Badge
                            tone={item.tone}
                            dot
                            mono
                            className="shrink-0 self-start sm:self-center"
                          >
                            {item.status}
                          </Badge>
                        </div>
                      ))}
                    </div>

                    {/* Bottom Interactive Action Row */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() =>
                            onBookDemo("ITR Filing & Form 16 / AIS Reconciliation")
                          }
                          rightIcon={
                            <ArrowRight
                              size={13}
                              strokeWidth={1.6}
                              aria-hidden="true"
                            />
                          }
                        >
                          Try Niti Free
                        </Button>

                        <SharmaAuditDialog
                          triggerVariant="inline"
                          onBookDemo={() =>
                            onBookDemo("ITR Filing & Form 16 / AIS Reconciliation")
                          }
                        />
                      </div>

                      <span className="font-mono-tabular inline-flex items-center gap-1.5 text-[11px] text-[var(--niti-text-tertiary)]">
                        <Lock size={11} strokeWidth={1.6} aria-hidden="true" />
                        <span>Python Decimal · Zero LLM Arithmetic</span>
                      </span>
                    </div>
                  </motion.div>
                ) : activeTab === "approvals" ? (
                  <motion.div
                    key="preview-approvals"
                    initial={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : { opacity: 0, y: 6 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: -4 }
                    }
                    transition={{ duration: 0.18, ease: smoothEase }}
                    className="flex flex-col gap-4"
                  >
                    <div className="rounded-[var(--radius-md)] border border-[var(--niti-hairline-strong)] bg-[var(--niti-surface)] p-4 sm:p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--niti-hairline)] pb-3">
                        <div className="flex items-center gap-2">
                          <MailCheck
                            size={15}
                            strokeWidth={1.6}
                            aria-hidden="true"
                            className="text-[var(--accent-brass)]"
                          />
                          <span className="text-xs font-semibold text-[var(--niti-text-primary)]">
                            Partner Authorization Slip · outbox.queue_email
                          </span>
                        </div>
                        <Badge
                          tone={
                            slipDecision === "approved" ? "verified" : "approval"
                          }
                          dot
                          mono
                        >
                          {slipDecision === "approved"
                            ? "AUTHORIZED IN PREVIEW"
                            : slipDecision === "held"
                              ? "HELD IN MAILDIR"
                              : "AWAITING PARTNER SIGN-OFF"}
                        </Badge>
                      </div>

                      <div className="font-mono-tabular mt-3 grid grid-cols-1 gap-2 text-[11px] sm:grid-cols-3">
                        <div className="rounded-[var(--radius-sm)] border border-[var(--niti-hairline)] bg-[var(--niti-canvas)] px-3 py-2">
                          <span className="text-[var(--niti-text-tertiary)]">
                            Recipient:{" "}
                          </span>
                          <span className="text-[var(--niti-text-primary)]">
                            sharma.r@example.in
                          </span>
                        </div>
                        <div className="rounded-[var(--radius-sm)] border border-[var(--niti-hairline)] bg-[var(--niti-canvas)] px-3 py-2">
                          <span className="text-[var(--niti-text-tertiary)]">
                            Attachment:{" "}
                          </span>
                          <span className="text-[var(--niti-text-primary)]">
                            client_01_computation.xlsx
                          </span>
                        </div>
                        <div className="rounded-[var(--radius-sm)] border border-[var(--accent-brass-border)] bg-[var(--accent-brass-soft)] px-3 py-2">
                          <span className="text-[var(--accent-brass)]">
                            Flagged Variance:{" "}
                          </span>
                          <span className="font-semibold text-[var(--niti-approval-text)]">
                            +₹{formatInr(14200)}
                          </span>
                        </div>
                      </div>

                      <div className="mt-3 rounded-[var(--radius-sm)] border border-[var(--niti-hairline)] bg-[var(--niti-canvas)] p-3.5 text-xs leading-relaxed text-[var(--niti-text-secondary)]">
                        <p className="font-medium text-[var(--niti-text-primary)]">
                          Subject: AY 2026-27 Draft Computation & AIS Savings
                          Interest Clarification
                        </p>
                        <p className="mt-1.5">
                          Dear Rajesh, our deterministic reconciliation flagged
                          ₹14,200 of additional bank & FD interest in your ITD AIS
                          compared to the submitted passbook. Please confirm the
                          interest certificate before we lock the ITR-1 portal
                          JSON.
                        </p>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--niti-hairline)] pt-3.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => setSlipDecision("approved")}
                            leftIcon={
                              <CheckCircle2
                                size={13}
                                strokeWidth={1.6}
                                aria-hidden="true"
                              />
                            }
                          >
                            Simulate Sign-Off
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => setSlipDecision("held")}
                          >
                            Hold in Outbox
                          </Button>
                          <span className="font-mono-tabular hidden items-center gap-1.5 pl-2 text-[11px] text-[var(--niti-text-tertiary)] sm:inline-flex">
                            <Kbd>A</Kbd> Approve · <Kbd>R</Kbd> Reject in live
                            desk
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            onBookDemo("Partner Sign-Off & Client Follow-Ups")
                          }
                          className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[var(--accent-viridian)] hover:underline"
                        >
                          <span>Request Partner Desk Walkthrough</span>
                          <ArrowRight
                            size={12}
                            strokeWidth={1.6}
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="preview-audit"
                    initial={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : { opacity: 0, y: 6 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: -4 }
                    }
                    transition={{ duration: 0.18, ease: smoothEase }}
                    className="flex flex-col gap-4"
                  >
                    <div className="rounded-[var(--radius-md)] border border-[var(--niti-hairline-strong)] bg-[var(--niti-surface)] p-4 sm:p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--niti-hairline)] pb-3">
                        <div className="flex items-center gap-2">
                          <ShieldCheck
                            size={15}
                            strokeWidth={1.6}
                            aria-hidden="true"
                            className="text-[var(--accent-viridian)]"
                          />
                          <span className="text-xs font-semibold text-[var(--niti-text-primary)]">
                            SHA-256 Tamper-Evident Working Paper Ledger
                          </span>
                        </div>
                        <Badge tone="verified" dot mono>
                          CHAIN VERIFIED · 4 BLOCKS
                        </Badge>
                      </div>

                      <div className="font-mono-tabular mt-3 flex flex-col gap-2 text-xs">
                        {AUDIT_BLOCKS.map((block) => (
                          <div
                            key={block.seq}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--niti-hairline)] bg-[var(--niti-canvas)] px-3.5 py-2.5"
                          >
                            <div className="flex items-center gap-3">
                              <span className="text-[var(--niti-text-tertiary)]">
                                {block.seq}
                              </span>
                              <span className="font-medium text-[var(--niti-text-primary)]">
                                {block.op}
                              </span>
                              <span className="hidden text-[11px] text-[var(--niti-text-secondary)] sm:inline">
                                · {block.meta}
                              </span>
                            </div>
                            <span className="text-[11px] text-[var(--accent-viridian)]">
                              sha256:{block.hash}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="font-mono-tabular mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--niti-hairline)] pt-3 text-[11px] text-[var(--niti-text-secondary)]">
                        <span>
                          ICAI working-paper provenance stored in local SQLite
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onBookDemo(
                              "ICAI Working-Paper & SHA-256 Audit Trail",
                            )
                          }
                          className="inline-flex cursor-pointer items-center gap-1 font-sans text-xs font-medium text-[var(--accent-viridian)] hover:underline"
                        >
                          <span>Book Audit Trail Demo</span>
                          <ArrowRight
                            size={12}
                            strokeWidth={1.6}
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </BorderGlow>
        </motion.div>
      </div>
    </section>
  );
}
