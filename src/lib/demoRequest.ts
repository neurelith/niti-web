export interface DemoRequestPayload {
  fullName: string;
  email: string;
  organization?: string;
  referralSource: string;
  referralDetail?: string;
  role: string;
  primaryUseCase: string;
  desiredFeatures: string[];
  customFeatures?: string;
  website?: string;
}

export type DemoRequestField =
  | "fullName"
  | "email"
  | "referralSource"
  | "role"
  | "primaryUseCase"
  | "desiredFeatures";

export type DemoRequestValidationErrors = Partial<
  Record<DemoRequestField, string>
>;

export interface DemoRequestSuccess {
  ok: true;
  id: string;
  submittedAt: string;
  channels: string[];
}

export interface DemoRequestFailure {
  ok: false;
  code:
    | "VALIDATION_ERROR"
    | "NOT_CONFIGURED"
    | "DELIVERY_FAILED"
    | "NETWORK_ERROR"
    | "METHOD_NOT_ALLOWED";
  error: string;
  fieldErrors?: DemoRequestValidationErrors;
}

export type DemoRequestResult = DemoRequestSuccess | DemoRequestFailure;

export const REFERRAL_SOURCES = [
  "ICAI / CA Peer Referral",
  "LinkedIn",
  "X (Twitter)",
  "GitHub / Open Source",
  "YouTube / Walkthrough",
  "Google Search",
  "Other",
] as const;

export const PRACTICE_ROLES = [
  {
    value: "Practicing CA / Firm Partner",
    description: "Managing partners, signing CAs, and practice leads",
  },
  {
    value: "Tax Consultant / Advocate",
    description: "ITR, TDS, and assessment representation specialists",
  },
  {
    value: "Article Assistant / Audit Staff",
    description: "Reconciliation, working papers, and client prep",
  },
  {
    value: "Corporate Finance / CFO Team",
    description: "In-house statutory compliance & vendor TDS",
  },
  {
    value: "Independent Bookkeeper",
    description: "Tally ledger entry, passbooks, and monthly close",
  },
  {
    value: "Other",
    description: "Specify your role or firm structure in notes",
  },
] as const;

export const PRIMARY_USE_CASES = [
  {
    value: "ITR Filing & Form 16 / AIS Reconciliation",
    description:
      "Cross-check Form 16 Part B, AIS/TIS, and bank interest before ITD upload",
  },
  {
    value: "TallyPrime Ledger & Voucher Automation",
    description:
      "Checkpoint-guided local ERP posting with Esc x2 kill switch",
  },
  {
    value: "Old vs. New Regime (u/s 115BAC) Audit",
    description:
      "Deterministic Python Decimal .xlsx workbooks for client review",
  },
  {
    value: "Partner Sign-Off & Client Follow-Ups",
    description:
      "Hold Maildir drafts and reconciliation slips at human approval",
  },
  {
    value: "ICAI Working-Paper & SHA-256 Audit Trail",
    description:
      "Tamper-evident provenance across client folders and filings",
  },
  {
    value: "Custom Practice Workflow",
    description:
      "Firm-specific spreadsheets, GST matching, or multi-branch ops",
  },
] as const;

export const FEATURE_OPTIONS = [
  { value: "AIS vs. Bank Interest Auto-Triage", tag: "Reconciliation" },
  { value: "Sec 115BAC Excel Computation Generator", tag: "Python Decimal" },
  { value: "TallyPrime Local Vision Automation", tag: "ERP Flow" },
  { value: "Air-Gapped Ollama Local Inference", tag: "Zero Cloud Egress" },
  { value: "Partner Approval Desk & Maildir Gate", tag: "HITL Control" },
  { value: "SHA-256 Audit Working-Paper Chain", tag: "ICAI Ready" },
  { value: "GSTR-2B / 3B & TDS 26AS Matching", tag: "Compliance" },
  { value: "Multi-Client Batch Folder Processing", tag: "Practice Scale" },
] as const;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function sanitizeDemoPayload(
  raw: Partial<DemoRequestPayload>,
): DemoRequestPayload {
  const cleanText = (v: unknown, max: number) =>
    typeof v === "string" ? v.trim().slice(0, max) : "";

  const desiredFeatures = Array.isArray(raw.desiredFeatures)
    ? Array.from(
        new Set(
          raw.desiredFeatures
            .filter((item): item is string => typeof item === "string")
            .map((item) => item.trim().slice(0, 120))
            .filter(Boolean),
        ),
      ).slice(0, 20)
    : [];

  return {
    fullName: cleanText(raw.fullName, 120),
    email: cleanText(raw.email, 254).toLowerCase(),
    organization: cleanText(raw.organization, 140),
    referralSource: cleanText(raw.referralSource, 120),
    referralDetail: cleanText(raw.referralDetail, 240),
    role: cleanText(raw.role, 120),
    primaryUseCase: cleanText(raw.primaryUseCase, 160),
    desiredFeatures,
    customFeatures: cleanText(raw.customFeatures, 2000),
    website: cleanText(raw.website, 200),
  };
}

export function validateDemoRequest(
  payload: DemoRequestPayload,
): DemoRequestValidationErrors {
  const errors: DemoRequestValidationErrors = {};
  const clean = sanitizeDemoPayload(payload);

  if (clean.fullName.length < 2) {
    errors.fullName = "Please enter your full name (at least 2 characters).";
  }

  if (!clean.email || !EMAIL_PATTERN.test(clean.email)) {
    errors.email = "Please enter a valid work or practice email address.";
  }

  if (clean.referralSource.length < 2) {
    errors.referralSource = "Please let us know where you heard about Niti.";
  }

  if (clean.role.length < 2) {
    errors.role = "Please select or describe what you do.";
  }

  if (clean.primaryUseCase.length < 2) {
    errors.primaryUseCase = "Please pick your primary use case for Niti.";
  }

  if (
    clean.desiredFeatures.length === 0 &&
    (!clean.customFeatures || clean.customFeatures.length < 3)
  ) {
    errors.desiredFeatures =
      "Select at least one feature module or describe what you would like to have.";
  }

  return errors;
}

export function resolveDemoEndpoint(): string {
  const metaEnv = (
    import.meta as ImportMeta & { env?: Record<string, string | undefined> }
  ).env;
  const configured =
    typeof metaEnv?.VITE_DEMO_ENDPOINT === "string"
      ? metaEnv.VITE_DEMO_ENDPOINT.trim()
      : "";
  return configured || "/api/demo-request";
}

export async function submitDemoRequest(
  payload: DemoRequestPayload,
): Promise<DemoRequestResult> {
  const clean = sanitizeDemoPayload(payload);
  const fieldErrors = validateDemoRequest(clean);

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      error: "Please complete all required fields before submitting.",
      fieldErrors,
    };
  }

  const endpoint = resolveDemoEndpoint();

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(clean),
    });

    const data = (await response.json().catch(() => null)) as Record<
      string,
      unknown
    > | null;

    if (!response.ok) {
      const code =
        data?.code === "VALIDATION_ERROR" ||
        data?.code === "NOT_CONFIGURED" ||
        data?.code === "DELIVERY_FAILED" ||
        data?.code === "METHOD_NOT_ALLOWED"
          ? data.code
          : response.status === 404 || response.status === 503
            ? "NOT_CONFIGURED"
            : "DELIVERY_FAILED";

      return {
        ok: false,
        code,
        error:
          typeof data?.error === "string"
            ? data.error
            : `Submission failed (${response.status}). Please retry or use the direct email brief.`,
        fieldErrors:
          data?.fieldErrors && typeof data.fieldErrors === "object"
            ? (data.fieldErrors as DemoRequestValidationErrors)
            : undefined,
      };
    }

    // Formspree returns { ok: true, next: ... } while our /api/demo-request returns { ok: true, id, submittedAt, channels }
    const id =
      typeof data?.id === "string"
        ? data.id
        : `niti-${Date.now().toString(36).toUpperCase()}`;
    const submittedAt =
      typeof data?.submittedAt === "string"
        ? data.submittedAt
        : new Date().toISOString();
    const channels = Array.isArray(data?.channels)
      ? data.channels.filter((c): c is string => typeof c === "string")
      : ["endpoint"];

    return {
      ok: true,
      id,
      submittedAt,
      channels,
    };
  } catch {
    return {
      ok: false,
      code: "NETWORK_ERROR",
      error:
        "Could not reach the demo collection endpoint. Check your connection or send your brief directly via email.",
    };
  }
}

export function formatDemoSummaryText(payload: DemoRequestPayload): string {
  const clean = sanitizeDemoPayload(payload);
  return [
    "Niti Trial / Demo Request",
    "-------------------------",
    `Name: ${clean.fullName || "-"}`,
    `Email: ${clean.email || "-"}`,
    `Firm / Organization: ${clean.organization || "-"}`,
    `What they do: ${clean.role || "-"}`,
    `Heard about Niti from: ${clean.referralSource || "-"}${clean.referralDetail ? ` (${clean.referralDetail})` : ""}`,
    `Primary use case: ${clean.primaryUseCase || "-"}`,
    `Requested features: ${clean.desiredFeatures.length > 0 ? clean.desiredFeatures.join(", ") : "-"}`,
    `Additional feature notes: ${clean.customFeatures || "-"}`,
  ].join("\n");
}

export function buildDemoMailtoUrl(
  payload: DemoRequestPayload,
  recipient = "hello@niti.work",
): string {
  const clean = sanitizeDemoPayload(payload);
  const subject = `Niti Demo Request — ${clean.fullName || "CA Practice"} (${clean.role || "Trial"})`;
  const body = formatDemoSummaryText(clean);
  return `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
