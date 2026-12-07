import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { MotionProvider } from "../../shared/motion";
import { WelcomePage } from "./WelcomePage";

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
  if (typeof window.scrollTo === "function") {
    vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  }
});

describe("WelcomePage", () => {
  it("renders editorial hero with immediately interactive cube, OBLIQ perspective showcase tabs, and CA chapters", async () => {
    const onEnterWorkspace = vi.fn();
    const onRunSample = vi.fn();
    const onToggleTheme = vi.fn();

    render(
      <MotionProvider>
        <WelcomePage
          theme="obsidian"
          onToggleTheme={onToggleTheme}
          onEnterWorkspace={onEnterWorkspace}
          onRunSample={onRunSample}
        />
      </MotionProvider>,
    );

    // Calm editorial hero at 0px scroll with no blocking overlay or scroll-hijack HUD
    expect(
      screen.getByText("LOCAL CA WORKSTATION · ZERO CLOUD EGRESS"),
    ).toBeDefined();
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /Autonomous local intelligence for Indian Chartered Accountants\./,
      }),
    ).toBeDefined();
    expect(screen.queryByText("Live Variance Calibration")).toBeNull();
    expect(screen.queryByRole("button", { name: /Replay intro/i })).toBeNull();
    expect(screen.queryByRole("button", { name: /Skip intro/i })).toBeNull();

    // Immediately interactive 3D NitiCube (no 90svh scroll lock)
    const cube = screen.getByLabelText("Interactive 3D Niti Cube");
    expect(cube).toBeDefined();
    expect(cube.getAttribute("data-solved")).toBe("true");
    expect(cube.getAttribute("data-interactive")).toBe("true");

    // Perspective Workbench Showcase with interactive Feed / Approvals / Audit tabs
    expect(
      screen.getByRole("region", { name: "Interactive CA Workbench Preview" }),
    ).toBeDefined();
    expect(
      screen.getByText("AIS Savings & FD Interest Variance Flagged"),
    ).toBeDefined();

    fireEvent.click(screen.getByRole("tab", { name: "Approvals" }));
    await waitFor(() => {
      expect(
        screen.getByText("Partner Authorization Slip · outbox.queue_email"),
      ).toBeDefined();
    });
    fireEvent.click(screen.getByRole("button", { name: "Simulate Sign-Off" }));
    expect(screen.getByText("AUTHORIZED IN PREVIEW")).toBeDefined();

    fireEvent.click(screen.getByRole("tab", { name: "Audit" }));
    await waitFor(() => {
      expect(
        screen.getByText("SHA-256 Tamper-Evident Working Paper Ledger"),
      ).toBeDefined();
    });

    fireEvent.click(screen.getByRole("tab", { name: "Feed" }));
    await waitFor(() => {
      expect(
        screen.getByText("AIS Savings & FD Interest Variance Flagged"),
      ).toBeDefined();
    });

    // Origin-aware RichPopover specs
    const offlineBtn = screen.getByRole("button", { name: /100% Offline/ });
    fireEvent.click(offlineBtn);
    await waitFor(() => {
      expect(screen.getByText("Air-Gapped Local CA Vault")).toBeDefined();
    });
    fireEvent.keyDown(window, { key: "Escape" });

    // Morphing Inspection Dialog for live Sharma ITR-1 / AIS ₹14,200 variance
    fireEvent.click(
      screen.getAllByRole("button", {
        name: "Inspect Sharma ITR-1 AIS variance breakdown",
      })[0]!,
    );
    await waitFor(() => {
      const dialog = screen.getByRole("dialog", {
        name: /Rajesh Sharma · Pre-Filing Variance/,
      });
      expect(dialog).toBeDefined();
      expect(
        within(dialog).getByText("client_01_computation.xlsx"),
      ).toBeDefined();
    });
    fireEvent.keyDown(window, { key: "Escape" });

    // Workflow chapters
    expect(screen.getByText("FILING REALITY")).toBeDefined();
    expect(screen.getByText("DETERMINISTIC PIPELINE")).toBeDefined();
    expect(
      screen.getByRole("region", { name: "Niti local document pipeline" }),
    ).toBeDefined();

    // Reconciliation compare, AccordionOS & BentoShowcase
    expect(screen.getByText("80C / 80D / 80TTA")).toBeDefined();
    expect(screen.getByText("BUILT FOR PRACTICE")).toBeDefined();
    expect(
      screen.getByRole("slider", {
        name: "Compare Before · Unreconciled Client Files and After · Niti Deterministic Reconciliation",
      }),
    ).toBeDefined();

    fireEvent.click(screen.getByRole("tab", { name: "Partner Governance" }));
    await waitFor(() => {
      expect(
        screen.getByText("Maildir Follow-Ups & Tally ERP Partner Control"),
      ).toBeDefined();
    });

    // Closing chapter & primary callbacks
    expect(screen.getByText("LOCAL WORKBENCH")).toBeDefined();

    fireEvent.click(
      screen.getByRole("button", { name: "Launch Interactive Demo" }),
    );
    expect(onEnterWorkspace).toHaveBeenCalledTimes(1);

    fireEvent.click(
      screen.getByRole("button", { name: "Open Full Workbench" }),
    );
    expect(onEnterWorkspace).toHaveBeenCalledTimes(2);

    fireEvent.click(
      screen.getByRole("button", { name: "Launch CA Workbench" }),
    );
    expect(onEnterWorkspace).toHaveBeenCalledTimes(3);

    fireEvent.click(
      screen.getByRole("button", { name: "Try Sharma ITR Demo" }),
    );
    expect(onRunSample).toHaveBeenCalledOnce();

    fireEvent.click(
      screen.getByRole("button", { name: "Switch to Warm Stone light theme" }),
    );
    expect(onToggleTheme).toHaveBeenCalledOnce();
  });
});
