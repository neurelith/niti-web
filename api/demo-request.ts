export interface DemoRequestInput {
  fullName?: unknown;
  email?: unknown;
  organization?: unknown;
  referralSource?: unknown;
  referralDetail?: unknown;
  role?: unknown;
  primaryUseCase?: unknown;
  desiredFeatures?: unknown;
  customFeatures?: unknown;
  website?: unknown;
  _gotcha?: unknown;
}

export interface NormalizedDemoRecord {
  id: string;
  submittedAt: string;
  fullName: string;
  email: string;
  organization: string;
  referralSource: string;
  referralDetail: string;
  role: string;
  primaryUseCase: string;
  desiredFeatures: string[];
  customFeatures: string;
}

export interface DemoEnvConfig {
  WEBHOOK_URL?: string;
  RESEND_API_KEY?: string;
  DEMO_NOTIFY_EMAIL?: string;
  DEMO_FROM_EMAIL?: string;
  FORMSPREE_ENDPOINT?: string;
}

export interface ProcessDemoOptions {
  fetchImpl?: typeof fetch;
  onLocalPersist?: (record: NormalizedDemoRecord) => Promise<void>;
}

export interface ProcessDemoResponse {
  status: number;
  body: Record<string, unknown>;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function cleanText(value: unknown, maxLen: number): string {
  return typeof value === "string" ? value.trim().slice(0, maxLen) : "";
}

function generateRequestId(): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `NITI-${ts}-${rand}`;
}

export function validateAndNormalizeInput(raw: DemoRequestInput): {
  honeypotTriggered: boolean;
  record?: NormalizedDemoRecord;
  fieldErrors?: Record<string, string>;
} {
  const trap = cleanText(raw.website, 200) || cleanText(raw._gotcha, 200);
  if (trap.length > 0) {
    return { honeypotTriggered: true };
  }

  const fullName = cleanText(raw.fullName, 120);
  const email = cleanText(raw.email, 254).toLowerCase();
  const organization = cleanText(raw.organization, 140);
  const referralSource = cleanText(raw.referralSource, 120);
  const referralDetail = cleanText(raw.referralDetail, 240);
  const role = cleanText(raw.role, 120);
  const primaryUseCase = cleanText(raw.primaryUseCase, 160);
  const customFeatures = cleanText(raw.customFeatures, 2000);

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

  const fieldErrors: Record<string, string> = {};

  if (fullName.length < 2) {
    fieldErrors.fullName = "Please enter your full name (at least 2 characters).";
  }
  if (!email || !EMAIL_PATTERN.test(email)) {
    fieldErrors.email = "Please enter a valid email address.";
  }
  if (referralSource.length < 2) {
    fieldErrors.referralSource = "Please specify where you heard about Niti.";
  }
  if (role.length < 2) {
    fieldErrors.role = "Please select or describe what you do.";
  }
  if (primaryUseCase.length < 2) {
    fieldErrors.primaryUseCase = "Please select a primary use case.";
  }
  if (desiredFeatures.length === 0 && customFeatures.length < 3) {
    fieldErrors.desiredFeatures =
      "Select at least one feature or add custom feature notes.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { honeypotTriggered: false, fieldErrors };
  }

  return {
    honeypotTriggered: false,
    record: {
      id: generateRequestId(),
      submittedAt: new Date().toISOString(),
      fullName,
      email,
      organization,
      referralSource,
      referralDetail,
      role,
      primaryUseCase,
      desiredFeatures,
      customFeatures,
    },
  };
}

function buildWebhookPayload(
  webhookUrl: string,
  record: NormalizedDemoRecord,
): unknown {
  const lower = webhookUrl.toLowerCase();
  const featureList =
    record.desiredFeatures.length > 0
      ? record.desiredFeatures.join(", ")
      : "None selected";

  if (lower.includes("discord.com/api/webhooks") || lower.includes("discordapp.com/api/webhooks")) {
    return {
      content: `New Niti Demo Request (${record.id})`,
      embeds: [
        {
          title: `${record.fullName} — ${record.role}`,
          color: 0x34c79b,
          fields: [
            { name: "Email", value: record.email, inline: true },
            {
              name: "Firm / Org",
              value: record.organization || "Not specified",
              inline: true,
            },
            { name: "Heard From", value: record.referralSource, inline: true },
            { name: "Primary Use Case", value: record.primaryUseCase },
            { name: "Requested Features", value: featureList },
            ...(record.customFeatures
              ? [{ name: "Custom Notes", value: record.customFeatures.slice(0, 1000) }]
              : []),
          ],
          timestamp: record.submittedAt,
        },
      ],
    };
  }

  if (lower.includes("hooks.slack.com")) {
    return {
      text: `New Niti Demo Request (${record.id}): ${record.fullName} (${record.email}) — ${record.role}`,
      blocks: [
        {
          type: "header",
          text: { type: "plain_text", text: `Niti Demo Request · ${record.id}` },
        },
        {
          type: "section",
          fields: [
            { type: "mrkdwn", text: `*Name:*\n${record.fullName}` },
            { type: "mrkdwn", text: `*Email:*\n${record.email}` },
            { type: "mrkdwn", text: `*Role:*\n${record.role}` },
            { type: "mrkdwn", text: `*Heard From:*\n${record.referralSource}` },
          ],
        },
        {
          type: "section",
          text: {
            type: "mrkdwn",
            text: `*Primary Use Case:* ${record.primaryUseCase}\n*Features:* ${featureList}${record.customFeatures ? `\n*Notes:* ${record.customFeatures}` : ""}`,
          },
        },
      ],
    };
  }

  // Generic JSON (Google Sheets Apps Script, Zapier, Make, n8n, custom webhook)
  return {
    source: "niti-web",
    ...record,
  };
}

function formatPlainTextEmail(record: NormalizedDemoRecord): string {
  return [
    `Niti Demo / Trial Request (${record.id})`,
    `Submitted: ${record.submittedAt}`,
    "",
    `Full Name: ${record.fullName}`,
    `Email: ${record.email}`,
    `Firm / Organization: ${record.organization || "-"}`,
    `What they do: ${record.role}`,
    `Heard about Niti from: ${record.referralSource}${record.referralDetail ? ` (${record.referralDetail})` : ""}`,
    `Primary Use Case: ${record.primaryUseCase}`,
    `Desired Features: ${record.desiredFeatures.join(", ") || "-"}`,
    `Custom Feature Notes: ${record.customFeatures || "-"}`,
  ].join("\n");
}

export async function processDemoSubmission(
  rawBody: unknown,
  env: DemoEnvConfig,
  options: ProcessDemoOptions = {},
): Promise<ProcessDemoResponse> {
  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    return {
      status: 400,
      body: {
        ok: false,
        code: "VALIDATION_ERROR",
        error: "Request body must be a valid JSON object.",
      },
    };
  }

  const parsed = validateAndNormalizeInput(rawBody as DemoRequestInput);

  if (parsed.honeypotTriggered) {
    return {
      status: 200,
      body: {
        ok: true,
        id: "accepted",
        submittedAt: new Date().toISOString(),
        channels: ["filtered"],
      },
    };
  }

  if (parsed.fieldErrors || !parsed.record) {
    return {
      status: 400,
      body: {
        ok: false,
        code: "VALIDATION_ERROR",
        error: "Please check the required fields and try again.",
        fieldErrors: parsed.fieldErrors ?? {},
      },
    };
  }

  const record = parsed.record;
  const fetchFn = options.fetchImpl ?? fetch;
  const tasks: { name: string; run: () => Promise<void> }[] = [];

  if (options.onLocalPersist) {
    const persist = options.onLocalPersist;
    tasks.push({
      name: "local-file",
      run: () => persist(record),
    });
  }

  const webhookUrl = env.WEBHOOK_URL?.trim();
  if (webhookUrl) {
    tasks.push({
      name: "webhook",
      run: async () => {
        const res = await fetchFn(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(buildWebhookPayload(webhookUrl, record)),
        });
        if (!res.ok) {
          throw new Error(`Webhook failed with status ${res.status}`);
        }
        const contentType = res.headers.get("content-type") ?? "";
        if (contentType.includes("application/json")) {
          const payload = (await res.json().catch(() => null)) as {
            ok?: unknown;
            error?: unknown;
          } | null;
          if (payload && payload.ok === false) {
            throw new Error(
              typeof payload.error === "string"
                ? payload.error
                : "Webhook rejected submission (ok: false)",
            );
          }
        }
      },
    });
  }

  const resendKey = env.RESEND_API_KEY?.trim();
  const notifyEmail = env.DEMO_NOTIFY_EMAIL?.trim();
  if (resendKey && notifyEmail) {
    tasks.push({
      name: "resend",
      run: async () => {
        const res = await fetchFn("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${resendKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from:
              env.DEMO_FROM_EMAIL?.trim() || "Niti Demo <onboarding@resend.dev>",
            to: [notifyEmail],
            reply_to: record.email,
            subject: `Niti Demo Request: ${record.fullName} (${record.role})`,
            text: formatPlainTextEmail(record),
          }),
        });
        if (!res.ok) {
          throw new Error(`Resend failed with status ${res.status}`);
        }
      },
    });
  }

  const formspreeUrl = env.FORMSPREE_ENDPOINT?.trim();
  if (formspreeUrl) {
    tasks.push({
      name: "formspree",
      run: async () => {
        const res = await fetchFn(formspreeUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            ...record,
            _subject: `Niti Demo Request (${record.id}) — ${record.fullName}`,
          }),
        });
        if (!res.ok) {
          throw new Error(`Formspree failed with status ${res.status}`);
        }
      },
    });
  }

  if (tasks.length === 0) {
    return {
      status: 503,
      body: {
        ok: false,
        code: "NOT_CONFIGURED",
        error:
          "No demo collection adapter is configured on this deployment (set WEBHOOK_URL, RESEND_API_KEY + DEMO_NOTIFY_EMAIL, or FORMSPREE_ENDPOINT).",
      },
    };
  }

  const results = await Promise.allSettled(tasks.map((t) => t.run()));
  const succeededChannels: string[] = [];
  const errors: string[] = [];

  results.forEach((result, idx) => {
    const channelName = tasks[idx]?.name ?? "unknown";
    if (result.status === "fulfilled") {
      succeededChannels.push(channelName);
    } else {
      errors.push(
        `${channelName}: ${result.reason instanceof Error ? result.reason.message : String(result.reason)}`,
      );
    }
  });

  if (succeededChannels.length === 0) {
    return {
      status: 502,
      body: {
        ok: false,
        code: "DELIVERY_FAILED",
        error:
          "We could not persist your demo request right now. Please retry or email us directly.",
        details: errors,
      },
    };
  }

  return {
    status: 201,
    body: {
      ok: true,
      id: record.id,
      submittedAt: record.submittedAt,
      channels: succeededChannels,
    },
  };
}

function jsonResponse(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

export async function OPTIONS(): Promise<Response> {
  return new Response(null, {
    status: 204,
    headers: {
      Allow: "POST, OPTIONS",
      "Cache-Control": "no-store",
    },
  });
}

export async function POST(request: Request): Promise<Response> {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return jsonResponse(400, {
      ok: false,
      code: "VALIDATION_ERROR",
      error: "Invalid JSON payload.",
    });
  }

  const runtimeProcess = (
    globalThis as {
      process?: { env?: Record<string, string | undefined> };
    }
  ).process;
  const envSource = runtimeProcess?.env ?? {};

  const result = await processDemoSubmission(rawBody, {
    WEBHOOK_URL: envSource.WEBHOOK_URL,
    RESEND_API_KEY: envSource.RESEND_API_KEY,
    DEMO_NOTIFY_EMAIL: envSource.DEMO_NOTIFY_EMAIL,
    DEMO_FROM_EMAIL: envSource.DEMO_FROM_EMAIL,
    FORMSPREE_ENDPOINT: envSource.FORMSPREE_ENDPOINT,
  });

  return jsonResponse(result.status, result.body);
}
