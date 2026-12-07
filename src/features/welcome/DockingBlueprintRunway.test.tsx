import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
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

describe("Landing page routing, reduced-motion runway & /book-demo History navigation", () => {
  beforeEach(() => {
    vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    window.history.replaceState({}, "", "/");
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    window.history.replaceState({}, "", "/");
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
            onBookDemo={vi.fn()}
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

  it("never polls desktop sidecar, routes / -> /book-demo on Try Niti Free, and supports browser popstate back/forward", async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);

    render(<App />);

    expect(
      screen.getByText("LOCAL CA WORKSTATION · ZERO CLOUD EGRESS"),
    ).toBeDefined();
    expect(screen.queryByRole("button", { name: /Open Workspace/i })).toBeNull();
    expect(fetchSpy).not.toHaveBeenCalled();

    const tryFreeButtons = screen.getAllByRole("button", {
      name: /Try Niti Free/i,
    });
    fireEvent.click(tryFreeButtons[0]!);

    await waitFor(() => {
      expect(window.location.pathname).toBe("/book-demo");
      expect(
        screen.getByText("TRY NITI FREE · BOOK DEMO"),
      ).toBeDefined();
    });

    // Browser back via popstate returns to /
    await act(async () => {
      window.history.replaceState({}, "", "/");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });

    await waitFor(() => {
      expect(
        screen.getByText("LOCAL CA WORKSTATION · ZERO CLOUD EGRESS"),
      ).toBeDefined();
    });

    // Direct load of /book-demo renders intake page immediately
    await act(async () => {
      window.history.replaceState({}, "", "/book-demo");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });

    await waitFor(() => {
      expect(screen.getByLabelText(/Full Name/i)).toBeDefined();
    });

    fireEvent.click(
      screen.getByRole("button", { name: "Back to Niti Overview" }),
    );
    await waitFor(() => {
      expect(window.location.pathname).toBe("/");
      expect(
        screen.getByText("LOCAL CA WORKSTATION · ZERO CLOUD EGRESS"),
      ).toBeDefined();
    });

    // Clicking Pipeline in LandingNav from /book-demo returns to / and scrolls to #welcome-pipeline
    fireEvent.click(screen.getAllByRole("button", { name: /Try Niti Free/i })[0]!);
    await waitFor(() => {
      expect(window.location.pathname).toBe("/book-demo");
      expect(screen.getByLabelText(/Full Name/i)).toBeDefined();
    });

    const scrollIntoViewMock = vi.fn();
    const originalScrollIntoView = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = scrollIntoViewMock;
    try {
      fireEvent.click(screen.getByRole("button", { name: "Pipeline" }));
      await waitFor(() => {
        expect(window.location.pathname).toBe("/");
        expect(scrollIntoViewMock).toHaveBeenCalled();
      });
    } finally {
      Element.prototype.scrollIntoView = originalScrollIntoView;
    }
  });
});
