import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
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
  it("renders restored DockingBlueprintRunway, PerspectiveShowcase, CardSwap artifacts, and Try Niti Free / Book Demo CTAs without Open Workspace", async () => {
    const onBookDemo = vi.fn();
    const onToggleTheme = vi.fn();

    render(
      <MotionProvider>
        <WelcomePage
          theme="obsidian"
          onToggleTheme={onToggleTheme}
          onBookDemo={onBookDemo}
        />
      </MotionProvider>,
    );

    // Zero Open Workspace controls anywhere on the landing page
    expect(screen.queryByRole("button", { name: /Open Workspace/i })).toBeNull();
    expect(screen.queryByRole("button", { name: /Open Full Workbench/i })).toBeNull();
    expect(screen.queryByRole("button", { name: /Launch CA Workbench/i })).toBeNull();

    // Restored DockingBlueprintRunway hero stage
    expect(
      screen.getByRole("region", {
        name: "Niti interactive docking blueprint intro",
      }),
    ).toBeDefined();
    expect(
      screen.getByText("LOCAL CA WORKSTATION · ZERO CLOUD EGRESS"),
    ).toBeDefined();
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /Autonomous local intelligence for Indian Chartered Accountants\./,
      }),
    ).toBeDefined();

    // 3D NitiCube rendered inside CAD wireframe stage
    const cube = screen.getByLabelText("Interactive 3D Niti Cube");
    expect(cube).toBeDefined();
    expect(cube.getAttribute("data-interactive")).toBeDefined();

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

    // Practice Artifacts CardSwap section
    expect(screen.getByText("PRACTICE ARTIFACTS")).toBeDefined();
    expect(
      screen.getByRole("region", { name: "Interactive practice artifact deck" }),
    ).toBeDefined();
    fireEvent.click(screen.getByRole("button", { name: "Next artifact card" }));
    expect(
      screen.getByText("Old vs. New Regime (u/s 115BAC) .xlsx Matrix").closest(
        "[aria-hidden]",
      )?.getAttribute("aria-hidden"),
    ).toBe("false");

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

    // Primary Try Niti Free / Book Demo callbacks
    const tryFreeButtons = screen.getAllByRole("button", {
      name: /Try Niti Free/i,
    });
    expect(tryFreeButtons.length).toBeGreaterThanOrEqual(2);
    fireEvent.click(tryFreeButtons[0]!);
    expect(onBookDemo).toHaveBeenCalledTimes(1);

    const bookDemoButtons = screen.getAllByRole("button", {
      name: /Book Demo/i,
    });
    expect(bookDemoButtons.length).toBeGreaterThanOrEqual(1);
    fireEvent.click(bookDemoButtons[0]!);
    expect(onBookDemo).toHaveBeenCalledTimes(2);

    fireEvent.click(
      screen.getByRole("button", { name: "Switch to Warm Stone light theme" }),
    );
    expect(onToggleTheme).toHaveBeenCalledOnce();
  }, 15000);
});
