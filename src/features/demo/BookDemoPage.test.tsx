import {
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { MotionProvider } from "../../shared/motion";
import { BookDemoPage } from "./BookDemoPage";

beforeAll(() => {
  if (typeof globalThis.IntersectionObserver === "undefined") {
    class MockIntersectionObserver implements IntersectionObserver {
      readonly root = null;
      readonly rootMargin = "";
      readonly thresholds = [];
      observe(): void {}
      unobserve(): void {}
      disconnect(): void {}
      takeRecords(): IntersectionObserverEntry[] {
        return [];
      }
    }
    vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
  }
});

describe("BookDemoPage", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("validates all required fields across the 3-step intake and submits to /api/demo-request", async () => {
    const fetchSpy = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          ok: true,
          id: "NITI-TEST-42",
          submittedAt: "2026-12-08T10:00:00.000Z",
          channels: ["local-file"],
        }),
        {
          status: 201,
          headers: { "Content-Type": "application/json" },
        },
      ),
    );
    vi.stubGlobal("fetch", fetchSpy);

    render(
      <MotionProvider>
        <BookDemoPage
          theme="obsidian"
          onToggleTheme={vi.fn()}
          onNavigateHome={vi.fn()}
        />
      </MotionProvider>,
    );

    // Step 1 validation prevents advancing when empty
    fireEvent.click(
      screen.getByRole("button", { name: /Continue to Role & Use Case/i }),
    );
    expect(
      screen.getByText("Please enter your full name (at least 2 characters)."),
    ).toBeDefined();
    expect(
      screen.getByText("Please enter a valid work or practice email address."),
    ).toBeDefined();
    expect(
      screen.getByText("Please let us know where you heard about Niti."),
    ).toBeDefined();

    // Fill Step 1: Name, Email, Org, Where did you hear about us
    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: "CA Priya Deshmukh" },
    });
    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: "priya@deshmukhca.in" },
    });
    fireEvent.change(screen.getByLabelText(/Firm or Organization/i), {
      target: { value: "Deshmukh & Partners" },
    });
    fireEvent.click(screen.getByRole("button", { name: "LinkedIn" }));

    // Live dossier updates immediately
    expect(screen.getByText("CA Priya Deshmukh")).toBeDefined();
    expect(screen.getByText("priya@deshmukhca.in")).toBeDefined();
    expect(screen.getByText("3/6")).toBeDefined();

    fireEvent.click(
      screen.getByRole("button", { name: /Continue to Role & Use Case/i }),
    );

    // Step 2: Role + Primary Use Case
    await waitFor(() => {
      expect(screen.getByText("What do you do? *")).toBeDefined();
    });

    fireEvent.click(screen.getByText("Practicing CA / Firm Partner"));
    fireEvent.click(
      screen.getByText("ITR Filing & Form 16 / AIS Reconciliation"),
    );

    fireEvent.click(
      screen.getByRole("button", { name: /Continue to Feature Wishlist/i }),
    );

    // Step 3: Features wishlist + custom notes
    await waitFor(() => {
      expect(
        screen.getByText("Features you would like to have *"),
      ).toBeDefined();
    });

    fireEvent.click(screen.getByText("AIS vs. Bank Interest Auto-Triage"));
    fireEvent.click(screen.getByText("TallyPrime Local Vision Automation"));
    fireEvent.change(
      screen.getByLabelText(/Custom feature requests or firm workflow notes/i),
      { target: { value: "Need multi-branch Tally sync" } },
    );

    expect(screen.getByText("6/6")).toBeDefined();

    fireEvent.click(
      screen.getByRole("button", { name: /Book Demo & Request Trial/i }),
    );

    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledTimes(1);
      expect(screen.getByText("NITI-TEST-42")).toBeDefined();
      expect(
        screen.getByText("Your Niti trial & demo brief is logged."),
      ).toBeDefined();
    });

    const [, init] = fetchSpy.mock.calls[0]!;
    const sent = JSON.parse(init.body as string);
    expect(sent).toMatchObject({
      fullName: "CA Priya Deshmukh",
      email: "priya@deshmukhca.in",
      organization: "Deshmukh & Partners",
      referralSource: "LinkedIn",
      role: "Practicing CA / Firm Partner",
      primaryUseCase: "ITR Filing & Form 16 / AIS Reconciliation",
      desiredFeatures: [
        "AIS vs. Bank Interest Auto-Triage",
        "TallyPrime Local Vision Automation",
      ],
      customFeatures: "Need multi-branch Tally sync",
    });
  });

  it("never fakes success on 503 NOT_CONFIGURED and surfaces explicit mailto fallback", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            ok: false,
            code: "NOT_CONFIGURED",
            error: "No demo collection adapter is configured on this deployment.",
          }),
          { status: 503, headers: { "Content-Type": "application/json" } },
        ),
      ),
    );

    render(
      <MotionProvider>
        <BookDemoPage
          theme="stone"
          onToggleTheme={vi.fn()}
          onNavigateHome={vi.fn()}
          initialUseCase="TallyPrime Ledger & Voucher Automation"
        />
      </MotionProvider>,
    );

    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: "Ankit Verma" },
    });
    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: "ankit@vermaco.in" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: "GitHub / Open Source" }),
    );
    fireEvent.click(
      screen.getByRole("button", { name: /Continue to Role & Use Case/i }),
    );

    await waitFor(() => {
      expect(screen.getByText("Tax Consultant / Advocate")).toBeDefined();
    });
    fireEvent.click(screen.getByText("Tax Consultant / Advocate"));
    fireEvent.click(
      screen.getByRole("button", { name: /Continue to Feature Wishlist/i }),
    );

    await waitFor(() => {
      expect(
        screen.getByText("Air-Gapped Ollama Local Inference"),
      ).toBeDefined();
    });
    fireEvent.click(screen.getByText("Air-Gapped Ollama Local Inference"));

    fireEvent.click(
      screen.getByRole("button", { name: /Book Demo & Request Trial/i }),
    );

    await waitFor(() => {
      expect(
        screen.getByText("Submission could not be saved automatically"),
      ).toBeDefined();
    });
    expect(
      screen.queryByText("Your Niti trial & demo brief is logged."),
    ).toBeNull();

    const mailLink = screen.getByRole("link", {
      name: /Send via Email Client/i,
    });
    expect(mailLink.getAttribute("href")).toContain("mailto:");
    expect(mailLink.getAttribute("href")).toContain("Ankit%20Verma");
  });

  it("does not bypass Step 3 feature validation when launched from Book Demo (Walkthrough Demo)", async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);

    render(
      <MotionProvider>
        <BookDemoPage
          theme="obsidian"
          onToggleTheme={vi.fn()}
          onNavigateHome={vi.fn()}
          initialUseCase="Walkthrough Demo"
        />
      </MotionProvider>,
    );

    expect(
      screen.getByText("Walkthrough Demo · Local-First Onboarding"),
    ).toBeDefined();

    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: "CA Rohan Mehta" },
    });
    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: "rohan@mehtaca.in" },
    });
    fireEvent.click(screen.getByRole("button", { name: "LinkedIn" }));

    // Trying to jump directly from Step 1 -> Step 3 stops on Step 2 because Step 2 is incomplete
    fireEvent.click(screen.getByRole("button", { name: /3\s*Feature Wishlist/i }));
    await waitFor(() => {
      expect(screen.getByText("What do you do? *")).toBeDefined();
    });

    fireEvent.click(screen.getByText("Practicing CA / Firm Partner"));
    fireEvent.click(
      screen.getByText("ITR Filing & Form 16 / AIS Reconciliation"),
    );
    fireEvent.click(
      screen.getByRole("button", { name: /Continue to Feature Wishlist/i }),
    );

    await waitFor(() => {
      expect(
        screen.getByText("Features you would like to have *"),
      ).toBeDefined();
    });

    // Submitting without choosing any feature or writing notes must fail validation
    fireEvent.click(
      screen.getByRole("button", { name: /Book Demo & Request Trial/i }),
    );
    expect(
      screen.getByText(
        "Select at least one feature module or describe what you would like to have.",
      ),
    ).toBeDefined();
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
