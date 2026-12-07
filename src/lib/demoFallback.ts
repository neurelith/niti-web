import type {
  AuditInfo,
  JobState,
  PendingApproval,
  Recommendation,
  StatusInfo,
  StepEvent,
} from "./api";
import type { TrackerRow } from "../features/clients/Clients";

function nowIso(offsetSeconds = 0): string {
  return new Date(Date.now() + offsetSeconds * 1000).toISOString();
}

export function shouldForceWebDemo(): boolean {
  if (typeof window === "undefined") return false;
  const params = new URLSearchParams(window.location.search);
  if (params.get("sidecar") === "1") return false;
  if (params.get("demo") === "1") return true;
  const host = window.location.hostname;
  return host !== "localhost" && host !== "127.0.0.1" && host !== "::1";
}

let webDemoActive = shouldForceWebDemo();

export function isWebDemoMode(): boolean {
  return webDemoActive;
}

export function activateWebDemoMode(): void {
  webDemoActive = true;
}

interface DemoState {
  status: StatusInfo;
  recommendation: Recommendation;
  approvals: PendingApproval[];
  auditEntries: AuditInfo["entries"];
  auditVerified: boolean;
  tracker: TrackerRow[];
  jobs: Record<string, StepEvent[]>;
}

const initialApprovals: PendingApproval[] = [
  {
    id: "demo-appr-01",
    tool_name: "outbox.queue_email",
    description:
      "Stage client follow-up note to Sharma, R. regarding +₹14,200 unreported savings & FD interest discrepancy with draft computation attached.",
    arguments: {
      client_id: "client_01",
      to: "sharma.r@example.in",
      subject: "ITR FY 2025-26 Draft Computation & AIS Interest Clarification",
      attachment: "client_01_computation.xlsx",
      variance_inr: 14200,
    },
  },
];

const initialAuditEntries: AuditInfo["entries"] = [
  {
    seq: 1,
    action: "mail.scan_maildir",
    detail: JSON.stringify({
      client_id: "client_01",
      matched_messages: 3,
      attachments: ["form16_part_b.pdf", "ais_fy2526.json", "bank_fd_stmt.pdf"],
    }),
    ts: nowIso(-180),
  },
  {
    seq: 2,
    action: "pdf.extract_typed",
    detail: JSON.stringify({
      sources: 3,
      salary_inr: 1840000,
      ais_interest_inr: 46800,
      bank_fd_interest_inr: 32600,
    }),
    ts: nowIso(-140),
  },
  {
    seq: 3,
    action: "tax.reconcile",
    detail: JSON.stringify({
      client_id: "client_01",
      flagged_discrepancy: "+14,200 INR AIS savings & FD interest mismatch",
    }),
    ts: nowIso(-95),
  },
  {
    seq: 4,
    action: "excel.build_computation",
    detail: JSON.stringify({
      workbook: "client_01_computation.xlsx",
      stamp: "DRAFT FOR CA REVIEW",
      recommended_regime: "New Regime u/s 115BAC",
    }),
    ts: nowIso(-45),
  },
];

const initialTracker: TrackerRow[] = [
  {
    client_id: "client_01",
    status: "needs_review",
    pending_items: [
      "ais_interest_variance_14200",
      "outbox_followup_awaiting_partner",
    ],
  },
  {
    client_id: "client_02",
    status: "ready_for_ca",
    pending_items: [],
  },
  {
    client_id: "client_03",
    status: "awaiting_client_docs",
    pending_items: ["missing_80d_receipt"],
  },
];

const state: DemoState = {
  status: {
    online: false,
    outbox_pending: 1,
    model: "qwen3:4b (web demo)",
  },
  recommendation: {
    hardware: {
      gpu_model: "Browser Preview Sandbox",
      total_ram_gb: 16,
      vram_gb: 6,
    },
    recommendation: {
      tier_id: "standard",
      text_model: "qwen3:4b",
      vision_model: "qwen2.5vl:3b",
      label: "Standard CA Workstation (Interactive Browser Preview)",
      warning: null,
    },
  },
  approvals: initialApprovals.map((item) => ({ ...item })),
  auditEntries: initialAuditEntries.map((entry) => ({ ...entry })),
  auditVerified: true,
  tracker: initialTracker.map((row) => ({
    ...row,
    pending_items: [...row.pending_items],
  })),
  jobs: {},
};

export function buildSampleEvents(): StepEvent[] {
  return [
    {
      kind: "plan",
      step: 1,
      title: "Plan: Reconcile Sharma, R. (FY 2025-26) across Maildir, AIS, and Bank PDFs",
      detail: "Bounded deterministic workflow (ADR-0004: pure Python arithmetic only).",
      ts: nowIso(-8),
    },
    {
      kind: "tool_call",
      step: 2,
      title: "pdf.extract_typed -> Form 16 Part B, ITD AIS JSON, Bank FD Statements",
      detail: "Validated 100% of salary, TDS, and interest heads into typed models.",
      ts: nowIso(-6),
    },
    {
      kind: "tool_result",
      step: 3,
      title: "tax.reconcile -> +₹14,200 Unreported AIS Savings & FD Interest Flagged",
      detail: "AIS reports ₹46,800 vs. bank passbook ₹32,600; highlighted in computation sheet.",
      ts: nowIso(-4),
    },
    {
      kind: "tool_result",
      step: 4,
      title: "tax.compute(FY2025-26.yaml) -> New Regime (u/s 115BAC) lower by ₹18,450",
      detail: "Computed with Python Decimal; stamped client_01_computation.xlsx DRAFT FOR CA REVIEW.",
      ts: nowIso(-2),
    },
    {
      kind: "approval_required",
      step: 5,
      title: "Policy Gate -> Held outbox.queue_email for partner sign-off",
      detail: "Follow-up email to sharma.r@example.in staged in Approvals tab (never sent automatically).",
      ts: nowIso(-1),
    },
    {
      kind: "job_done",
      step: 6,
      title: "Completed deterministic draft in 0.2 s (browser preview)",
      detail: "Draft workbook ready to download; SHA-256 audit ledger updated.",
      ts: nowIso(0),
    },
  ];
}

export function createDemoJob(instruction: string): { job_id: string } {
  const jobId = `demo-job-${Date.now()}`;
  const clean = instruction.trim() || "Reconcile client FY 2025-26 ITR";

  state.jobs[jobId] = [
    {
      kind: "plan",
      step: 1,
      title: `Plan: "${clean}"`,
      detail: "Selective SKILL.md pack loaded; policy check active.",
      ts: nowIso(0),
    },
    {
      kind: "tool_call",
      step: 2,
      title: "tax.reconcile(client_01) · policy class: auto",
      detail: "Scanning local Maildir + Form 16 + ITD AIS + Bank FD figures.",
      ts: nowIso(1),
    },
    {
      kind: "tool_result",
      step: 3,
      title: "Verified Math: +₹14,200 AIS interest variance confirmed",
      detail: "Updated computation table with FY2025-26.yaml slabs and Section 87A rebate rules.",
      ts: nowIso(2),
    },
    {
      kind: "job_done",
      step: 4,
      title: "Task finished — staged in Approval Queue & Audit Ledger",
      detail: "Partner review required before any external email leaves the offline outbox.",
      ts: nowIso(3),
    },
  ];

  state.auditEntries.push({
    seq: state.auditEntries.length + 1,
    action: "agent.command",
    detail: JSON.stringify({ instruction: clean, mode: "browser_demo", status: "completed" }),
    ts: nowIso(0),
  });

  return { job_id: jobId };
}

export function getDemoJobEvents(jobId: string): StepEvent[] {
  return state.jobs[jobId] ?? buildSampleEvents();
}

export function getDemoStatus(): StatusInfo {
  return { ...state.status };
}

export function getDemoRecommendation(): Recommendation {
  return {
    hardware: { ...state.recommendation.hardware },
    recommendation: { ...state.recommendation.recommendation },
  };
}

export function getDemoApprovals(): PendingApproval[] {
  return state.approvals.map((item) => ({ ...item }));
}

export function resolveDemoApproval(
  id: string,
  decision: "approve" | "edit" | "reject",
): { resolved: string } {
  state.approvals = state.approvals.filter((item) => item.id !== id);
  if (decision === "approve") {
    state.status.outbox_pending = Math.max(0, state.status.outbox_pending - 1);
    state.tracker = state.tracker.map((row) =>
      row.client_id === "client_01"
        ? { ...row, status: "approved_ready", pending_items: [] }
        : row,
    );
  }
  state.auditEntries.push({
    seq: state.auditEntries.length + 1,
    action: `approval.${decision}`,
    detail: JSON.stringify({ approval_id: id, decision, offline_mode: true }),
    ts: nowIso(0),
  });
  return { resolved: decision };
}

export function getDemoAudit(): AuditInfo {
  return {
    entries: state.auditEntries.map((entry) => ({ ...entry })),
    verified: state.auditVerified,
  };
}

export function getDemoClients(): {
  tracker: TrackerRow[];
  outbox: Record<string, number>;
} {
  return {
    tracker: state.tracker.map((row) => ({
      ...row,
      pending_items: [...row.pending_items],
    })),
    outbox: { pending: state.status.outbox_pending },
  };
}

export function getDemoJobState(id: string): JobState {
  const events = getDemoJobEvents(id);
  return {
    id,
    status: "done",
    events,
    outcome: {
      status: "done",
      summary: "Deterministic tax reconciliation completed in browser preview.",
      steps_used: events.length,
    },
  };
}

export function getDemoWorkbookDataUrl(): string {
  const csv = [
    "NITI - DRAFT FOR CA REVIEW (FY 2025-26 / AY 2026-27)",
    "Client,Sharma R. (client_01),Regime Recommendation,New Regime u/s 115BAC",
    "",
    "Head of Income,Form 16 / Bank (INR),AIS Reported (INR),Variance (INR),Audit Status",
    "Gross Salary,1840000,1840000,0,Matched",
    "Savings & FD Interest,32600,46800,+14200,FLAGGED FOR REVIEW",
    "Gross Total Income,1872600,1886800,+14200,Python Decimal Checked",
  ].join("\n");
  return `data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`;
}
