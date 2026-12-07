import { describe, expect, it, vi } from "vitest";
import { POST, processDemoSubmission } from "./demo-request";

const VALID_PAYLOAD = {
  fullName: "CA Rajesh Sharma",
  email: "rajesh@sharmaca.in",
  organization: "Sharma & Associates",
  referralSource: "ICAI / CA Peer Referral",
  role: "Practicing CA / Firm Partner",
  primaryUseCase: "ITR Filing & Form 16 / AIS Reconciliation",
  desiredFeatures: ["AIS vs. Bank Interest Auto-Triage"],
  customFeatures: "Need bulk Form 16 extraction",
};

describe("api/demo-request", () => {
  it("returns 400 VALIDATION_ERROR when required fields are missing or invalid", async () => {
    const res = await processDemoSubmission(
      {
        fullName: "A",
        email: "not-an-email",
        referralSource: "",
        role: "",
        primaryUseCase: "",
        desiredFeatures: [],
      },
      {},
    );

    expect(res.status).toBe(400);
    expect(res.body.ok).toBe(false);
    expect(res.body.code).toBe("VALIDATION_ERROR");
    expect(res.body.fieldErrors).toMatchObject({
      fullName: expect.any(String),
      email: expect.any(String),
      referralSource: expect.any(String),
      role: expect.any(String),
      primaryUseCase: expect.any(String),
      desiredFeatures: expect.any(String),
    });
  });

  it("filters honeypot spam silently without calling persistence adapters", async () => {
    const fetchSpy = vi.fn();
    const persistSpy = vi.fn();

    const res = await processDemoSubmission(
      { ...VALID_PAYLOAD, website: "https://spam-bot.example" },
      { WEBHOOK_URL: "https://example.com/webhook" },
      { fetchImpl: fetchSpy as unknown as typeof fetch, onLocalPersist: persistSpy },
    );

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ ok: true, channels: ["filtered"] });
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(persistSpy).not.toHaveBeenCalled();
  });

  it("returns 503 NOT_CONFIGURED when no delivery adapter is configured", async () => {
    const res = await processDemoSubmission(VALID_PAYLOAD, {});
    expect(res.status).toBe(503);
    expect(res.body.ok).toBe(false);
    expect(res.body.code).toBe("NOT_CONFIGURED");
  });

  it("delivers JSON to WEBHOOK_URL (Google Sheets / generic) and returns 201", async () => {
    const fetchSpy = vi
      .fn()
      .mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 200 }));

    const res = await processDemoSubmission(
      VALID_PAYLOAD,
      { WEBHOOK_URL: "https://script.google.com/macros/s/abc/exec" },
      { fetchImpl: fetchSpy as unknown as typeof fetch },
    );

    expect(res.status).toBe(201);
    expect(res.body.ok).toBe(true);
    expect(res.body.channels).toEqual(["webhook"]);

    const [url, init] = fetchSpy.mock.calls[0]!;
    expect(url).toBe("https://script.google.com/macros/s/abc/exec");
    const body = JSON.parse(init.body as string);
    expect(body).toMatchObject({
      source: "niti-web",
      fullName: "CA Rajesh Sharma",
      email: "rajesh@sharmaca.in",
      referralSource: "ICAI / CA Peer Referral",
      role: "Practicing CA / Firm Partner",
      primaryUseCase: "ITR Filing & Form 16 / AIS Reconciliation",
      desiredFeatures: ["AIS vs. Bank Interest Auto-Triage"],
    });
  });

  it("formats Slack and Discord webhooks and sends Resend + Formspree adapters", async () => {
    const fetchSpy = vi
      .fn()
      .mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 200 }));

    const res = await processDemoSubmission(
      VALID_PAYLOAD,
      {
        WEBHOOK_URL: "https://discord.com/api/webhooks/123/token",
        RESEND_API_KEY: "re_test_key",
        DEMO_NOTIFY_EMAIL: "team@niti.work",
        FORMSPREE_ENDPOINT: "https://formspree.io/f/test",
      },
      { fetchImpl: fetchSpy as unknown as typeof fetch },
    );

    expect(res.status).toBe(201);
    expect(res.body.channels).toEqual(["webhook", "resend", "formspree"]);
    expect(fetchSpy).toHaveBeenCalledTimes(3);

    const discordBody = JSON.parse(fetchSpy.mock.calls[0]![1].body as string);
    expect(discordBody.embeds).toHaveLength(1);
    expect(fetchSpy.mock.calls[1]![0]).toBe("https://api.resend.com/emails");
    expect(fetchSpy.mock.calls[2]![0]).toBe("https://formspree.io/f/test");
  });

  it("returns 502 DELIVERY_FAILED if all configured adapters fail", async () => {
    const fetchSpy = vi
      .fn()
      .mockResolvedValue(new Response("Upstream error", { status: 500 }));

    const res = await processDemoSubmission(
      VALID_PAYLOAD,
      { WEBHOOK_URL: "https://example.com/fail" },
      { fetchImpl: fetchSpy as unknown as typeof fetch },
    );

    expect(res.status).toBe(502);
    expect(res.body.ok).toBe(false);
    expect(res.body.code).toBe("DELIVERY_FAILED");
  });

  it("returns 502 DELIVERY_FAILED when an Apps Script webhook returns HTTP 200 with ok: false", async () => {
    const fetchSpy = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ ok: false, error: "Sheet quota exceeded" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );

    const res = await processDemoSubmission(
      VALID_PAYLOAD,
      { WEBHOOK_URL: "https://script.google.com/macros/s/abc/exec" },
      { fetchImpl: fetchSpy as unknown as typeof fetch },
    );

    expect(res.status).toBe(502);
    expect(res.body.ok).toBe(false);
    expect(res.body.code).toBe("DELIVERY_FAILED");
  });

  it("handles Web Request POST handler with invalid JSON gracefully", async () => {
    const req = new Request("http://localhost/api/demo-request", {
      method: "POST",
      body: "{bad-json",
      headers: { "Content-Type": "application/json" },
    });

    const response = await POST(req);
    expect(response.status).toBe(400);
    const json = (await response.json()) as Record<string, unknown>;
    expect(json.code).toBe("VALIDATION_ERROR");
  });
});
