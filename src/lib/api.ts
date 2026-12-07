/**
 * Typed client for the Python sidecar (localhost only), with automatic
 * interactive browser demo fallback when deployed standalone without a sidecar.
 */

import {
  activateWebDemoMode,
  buildSampleEvents,
  createDemoJob,
  getDemoApprovals,
  getDemoAudit,
  getDemoClients,
  getDemoJobState,
  getDemoRecommendation,
  getDemoStatus,
  isWebDemoMode,
  resolveDemoApproval,
} from "./demoFallback";

const BASE = "http://127.0.0.1:8642";

export interface StatusInfo {
  online: boolean;
  outbox_pending: number;
  model: string;
}

export interface Recommendation {
  hardware: {
    gpu_model: string | null;
    total_ram_gb: number;
    vram_gb: number | null;
  };
  recommendation: {
    tier_id: string;
    text_model: string;
    vision_model: string | null;
    label: string;
    warning: string | null;
  };
}

export interface StepEvent {
  kind: string;
  step: number;
  title: string;
  detail: string | null;
  ts: string;
}

export interface JobState {
  id: string;
  status: string;
  events: StepEvent[];
  outcome: { status: string; summary: string; steps_used: number } | null;
}

export interface PendingApproval {
  id: string;
  tool_name: string;
  description: string;
  arguments: Record<string, unknown>;
}

export interface AuditInfo {
  entries: { seq: number; action: string; detail: string; ts: string }[];
  verified: boolean;
}

async function get<T>(path: string): Promise<T> {
  const response = await fetch(`${BASE}${path}`);
  if (!response.ok) throw new Error(`${path} -> ${response.status}`);
  return (await response.json()) as T;
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`${path} -> ${response.status}`);
  return (await response.json()) as T;
}

async function withDemoFallback<T>(
  remote: () => Promise<T>,
  fallback: () => T,
): Promise<T> {
  if (isWebDemoMode()) {
    return fallback();
  }
  try {
    return await remote();
  } catch {
    activateWebDemoMode();
    return fallback();
  }
}

export const api = {
  sample: () =>
    withDemoFallback(
      () => post<StepEvent[]>("/sample-run", {}),
      () => buildSampleEvents(),
    ),
  health: () =>
    withDemoFallback(
      () => get<{ status: string }>("/health"),
      () => ({ status: "ok" }),
    ),
  status: () =>
    withDemoFallback(
      () => get<StatusInfo>("/status"),
      () => getDemoStatus(),
    ),
  recommendation: () =>
    withDemoFallback(
      () => get<Recommendation>("/models/recommend"),
      () => getDemoRecommendation(),
    ),
  command: (instruction: string, clientId: string | null) =>
    withDemoFallback(
      () =>
        post<{ job_id: string }>("/command", {
          instruction,
          client_id: clientId,
          wait: false,
        }),
      () => createDemoJob(instruction),
    ),
  job: (id: string) =>
    withDemoFallback(
      () => get<JobState>(`/jobs/${id}`),
      () => getDemoJobState(id),
    ),
  approvals: () =>
    withDemoFallback(
      () => get<PendingApproval[]>("/approvals/pending"),
      () => getDemoApprovals(),
    ),
  resolveApproval: (
    id: string,
    decision: "approve" | "edit" | "reject",
    args?: Record<string, unknown>,
  ) =>
    withDemoFallback(
      () =>
        post<{ resolved: string }>(`/approvals/${id}/resolve`, {
          decision,
          args: args ?? null,
        }),
      () => resolveDemoApproval(id, decision),
    ),
  outbox: () =>
    withDemoFallback(
      () => get<Record<string, number>>("/outbox"),
      () => ({ pending: getDemoStatus().outbox_pending }),
    ),
  flushOutbox: () =>
    withDemoFallback(
      () => post<{ sent: number; offline: boolean }>("/outbox/flush", {}),
      () => ({ sent: 0, offline: true }),
    ),
  audit: () =>
    withDemoFallback(
      () => get<AuditInfo>("/audit"),
      () => getDemoAudit(),
    ),
  clients: () =>
    withDemoFallback(
      () =>
        get<{
          tracker: { client_id: string; status: string; pending_items: string[] }[];
          outbox: Record<string, number>;
        }>("/clients"),
      () => getDemoClients(),
    ),
};
