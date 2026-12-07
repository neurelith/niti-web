import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../App";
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
});

describe("Landing page routing, deferred polling & workspace handoff", () => {
  beforeEach(() => {
    vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("keeps hero cube solved and interactive under prefers-reduced-motion", async () => {
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query.includes("prefers-reduced-motion"),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    try {
      render(
        <MotionProvider>
          <WelcomePage
            theme="obsidian"
            onToggleTheme={vi.fn()}
            onEnterWorkspace={vi.fn()}
            onRunSample={vi.fn()}
          />
        </MotionProvider>,
      );

      await waitFor(() => {
        const cube = screen.getByLabelText("Interactive 3D Niti Cube");
        expect(cube.getAttribute("data-solved")).toBe("true");
        expect(cube.getAttribute("data-interactive")).toBe("true");
      });
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });

  it("defers sidecar polling on / landing page, enters workspace on CTA click, and returns via Back to Overview", async () => {
    const fetchSpy = vi.fn().mockImplementation(() =>
      Promise.resolve(
        new Response(JSON.stringify({}), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      ),
    );
    vi.stubGlobal("fetch", fetchSpy);

    render(<App />);

    expect(
      screen.getByText("LOCAL CA WORKSTATION · ZERO CLOUD EGRESS"),
    ).toBeDefined();
    expect(screen.queryByText("01 / WORKBENCH")).toBeNull();
    expect(fetchSpy).not.toHaveBeenCalled();

    fireEvent.click(
      screen.getByRole("button", { name: "Launch Interactive Demo" }),
    );

    await waitFor(() => {
      expect(screen.getByText("01 / WORKBENCH")).toBeDefined();
    });

    fireEvent.click(screen.getByRole("button", { name: "Back to Overview" }));

    await waitFor(() => {
      expect(
        screen.getByText("LOCAL CA WORKSTATION · ZERO CLOUD EGRESS"),
      ).toBeDefined();
    });
  });

  it("bypasses landing page directly to workspace when ?workspace=1 is set", async () => {
    const originalUrl = window.location.href;
    window.history.replaceState({}, "", "/?workspace=1");

    try {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockImplementation(() =>
          Promise.resolve(
            new Response(JSON.stringify({}), {
              status: 200,
              headers: { "Content-Type": "application/json" },
            }),
          ),
        ),
      );

      let unmountApp = () => {};
      await act(async () => {
        const rendered = render(<App />);
        unmountApp = rendered.unmount;
        await Promise.resolve();
      });

      expect(
        screen.queryByText("LOCAL CA WORKSTATION · ZERO CLOUD EGRESS"),
      ).toBeNull();
      expect(screen.getByText("01 / WORKBENCH")).toBeDefined();
      expect(
        screen.getByRole("button", { name: "Back to Overview" }),
      ).toBeDefined();

      unmountApp();
    } finally {
      window.history.replaceState({}, "", originalUrl);
    }
  });
});
