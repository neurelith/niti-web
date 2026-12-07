import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { MotionProvider, staggerRow } from "../motion";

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
import {
  AccordionOS,
  AnimatedBeamPipeline,
  Badge,
  BlurFade,
  BorderGlow,
  Button,
  Card,
  CardSwap,
  CompareSlider,
  DataTable,
  DecryptedText,
  Drawer,
  InteractiveGridBackground,
  Kbd,
  MorphingDialog,
  MorphingDialogContent,
  MorphingDialogTrigger,
  ProgressiveBlur,
  RichPopover,
  RollingNumber,
  RotatingText,
  SelectableCard,
  SelectableCardGroup,
  Skeleton,
  SpecularButton,
  SpotlightCard,
  Stepper,
  TactileToken,
  TiltedCard,
  TrueFocus,
} from "./index";

describe("shared/motion presets", () => {
  it("caps staggerRow per-row delay at 0.03s and total delay at 0.24s", () => {
    expect(staggerRow(0)).toMatchObject({ delay: 0, duration: 0.22 });
    expect(staggerRow(3)).toMatchObject({ delay: 0.09 });
    expect(staggerRow(20)).toMatchObject({ delay: 0.24 });
    expect(staggerRow(12, 25)).toMatchObject({ delay: 0.12 });
  });
});

describe("shared/ui primitives", () => {
  it("renders Button variants, loading state, and defaults type='button'", () => {
    const onClick = vi.fn();
    render(
      <>
        <Button variant="primary" size="sm" onClick={onClick}>
          Approve filing
        </Button>
        <Button variant="danger" loading>
          Submitting
        </Button>
      </>,
    );

    const primary = screen.getByRole("button", { name: "Approve filing" });
    expect(primary.getAttribute("type")).toBe("button");
    fireEvent.click(primary);
    expect(onClick).toHaveBeenCalledOnce();

    const loadingBtn = screen.getByRole("button", { name: "Submitting" });
    expect(loadingBtn).toHaveProperty("disabled", true);
    expect(loadingBtn.getAttribute("aria-busy")).toBe("true");
  });

  it("renders Badge, Card slots, Kbd, and Skeleton", () => {
    render(
      <Card
        header={<span>Reconciliation Summary</span>}
        footer={
          <span>
            Press <Kbd>Esc</Kbd> to close
          </span>
        }
      >
        <Badge tone="verified" dot mono>
          CHAIN VERIFIED
        </Badge>
        <Skeleton variant="line" width="120px" />
      </Card>,
    );

    expect(screen.getByText("Reconciliation Summary")).toBeDefined();
    expect(screen.getByText("CHAIN VERIFIED")).toBeDefined();
    expect(screen.getByText("Esc").tagName).toBe("KBD");
  });

  it("renders SpotlightCard with corner registration ticks and RollingNumber odometer", () => {
    const { container } = render(
      <MotionProvider>
        <SpotlightCard registrationTicks>
          <RollingNumber value={14200} format={(v) => v.toLocaleString("en-IN")} />
        </SpotlightCard>
      </MotionProvider>,
    );

    const ticks = Array.from(container.querySelectorAll("span")).filter(
      (el) => el.textContent === "+",
    );
    expect(ticks).toHaveLength(4);
    expect(screen.getByText("14,200")).toBeDefined();
  });

  it("renders DataTable numeric alignment, row click, skeleton, and empty state", () => {
    interface LedgerRow {
      id: string;
      client: string;
      diff: string;
    }
    const columns = [
      { key: "client", header: "Client", render: (r: LedgerRow) => r.client },
      {
        key: "diff",
        header: "Variance",
        numeric: true,
        render: (r: LedgerRow) => r.diff,
      },
    ];
    const onRowClick = vi.fn();

    const { rerender } = render(
      <DataTable
        columns={columns}
        rows={[{ id: "c1", client: "Sharma Enterprises", diff: "14,200" }]}
        getRowKey={(r) => r.id}
        onRowClick={onRowClick}
      />,
    );

    const amountCell = screen.getByText("14,200").closest("td");
    expect(amountCell?.className).toContain("text-right");
    expect(amountCell?.className).toContain("font-mono-tabular");

    fireEvent.click(screen.getByText("Sharma Enterprises"));
    expect(onRowClick).toHaveBeenCalledOnce();

    rerender(
      <DataTable
        columns={columns}
        rows={[]}
        getRowKey={(r) => r.id}
        loading
        skeletonRows={2}
      />,
    );
    expect(document.querySelectorAll("tbody tr")).toHaveLength(2);

    rerender(
      <DataTable
        columns={columns}
        rows={[]}
        getRowKey={(r) => r.id}
        emptyState={<span>No pending filings</span>}
      />,
    );
    expect(screen.getByText("No pending filings")).toBeDefined();
  });

  it("closes Drawer on Escape key and backdrop click", () => {
    const onClose = vi.fn();
    render(
      <MotionProvider>
        <Drawer open onClose={onClose} title="Step Inspection">
          <p>Details body</p>
        </Drawer>
      </MotionProvider>,
    );

    const dialog = screen.getByRole("dialog", { name: "Step Inspection" });
    expect(dialog).toBeDefined();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);

    const backdrop = dialog.previousElementSibling;
    expect(backdrop).not.toBeNull();
    fireEvent.click(backdrop!);
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it("sets fixed strip height and shifts non-zero RollingNumber digit wheels off zero", () => {
    const { container } = render(
      <MotionProvider>
        <RollingNumber value={3} />
      </MotionProvider>,
    );

    expect(screen.getByText("3")).toBeDefined();
    const strip = container.querySelector('span[aria-hidden="true"] span span');
    expect(strip).not.toBeNull();
    expect(strip?.className).toContain("h-[11.5em]");
    expect(strip?.className).toContain("shrink-0");
  });

  it("renders AnimatedBeamPipeline, DecryptedText, and interactive CompareSlider", () => {
    render(
      <MotionProvider>
        <AnimatedBeamPipeline />
        <DecryptedText text="14,200" />
        <CompareSlider
          beforeLabel="Raw PDFs"
          afterLabel="Verified Ledger"
          beforeContent={<div>Before state</div>}
          afterContent={<div>After state</div>}
        />
      </MotionProvider>,
    );

    expect(
      screen.getByRole("region", { name: "Niti local document pipeline" }),
    ).toBeDefined();
    expect(screen.getAllByText("14,200")).toHaveLength(2);

    const slider = screen.getByRole("slider", {
      name: "Compare Raw PDFs and Verified Ledger",
    });
    expect(slider.getAttribute("aria-valuemin")).toBe("0");
    expect(slider.getAttribute("aria-valuemax")).toBe("100");
    expect(slider.getAttribute("aria-valuenow")).toBe("50");
    fireEvent.keyDown(slider, { key: "ArrowRight" });
    expect(slider.getAttribute("aria-valuenow")).toBe("55");

    fireEvent.click(
      screen.getByRole("button", { name: "View Before (100%)" }),
    );
    expect(slider.getAttribute("aria-valuenow")).toBe("100");

    fireEvent.click(screen.getByRole("button", { name: "View After (100%)" }));
    expect(slider.getAttribute("aria-valuenow")).toBe("0");

    // Pointer drag updates aria-valuenow directly without React setState churn
    const originalPointerEvent = globalThis.PointerEvent;
    class TestPointerEvent extends MouseEvent {
      readonly pointerId: number;
      constructor(
        type: string,
        params: MouseEventInit & { pointerId?: number } = {},
      ) {
        super(type, params);
        this.pointerId = params.pointerId ?? 1;
      }
    }
    globalThis.PointerEvent =
      TestPointerEvent as unknown as typeof PointerEvent;
    try {
      vi.spyOn(slider, "getBoundingClientRect").mockReturnValue({
        x: 0,
        y: 0,
        left: 0,
        top: 0,
        right: 400,
        bottom: 260,
        width: 400,
        height: 260,
        toJSON: () => ({}),
      });
      fireEvent.pointerDown(slider, { clientX: 300, pointerId: 1 });
      fireEvent.pointerMove(slider, { clientX: 100, pointerId: 1 });
      expect(slider.getAttribute("aria-valuenow")).toBe("25");
      fireEvent.pointerUp(slider, { pointerId: 1 });
      expect(slider.getAttribute("aria-valuenow")).toBe("25");
    } finally {
      globalThis.PointerEvent = originalPointerEvent;
    }
  });

  it("switches AccordionOS tabs via click and keyboard and morphs live CA stage artifacts", async () => {
    render(
      <MotionProvider>
        <AccordionOS autoplayMs={0} />
      </MotionProvider>,
    );

    expect(
      screen.getByText("Section 80C / 80D Ceiling Calculator"),
    ).toBeDefined();

    const firstTab = screen.getByRole("tab", { name: /80C \/ 80D \/ 80TTA/ });
    const triageTab = screen.getByRole("tab", { name: /AIS vs\. Bank Triage/ });
    // Hovering without clicking must not jump layout under cursor
    fireEvent.mouseEnter(triageTab);
    expect(firstTab.getAttribute("aria-selected")).toBe("true");

    fireEvent.click(triageTab);
    await waitFor(() => {
      expect(
        screen.getByText("AIS vs. Form 16 Interest Delta"),
      ).toBeDefined();
    });

    fireEvent.keyDown(triageTab, { key: "ArrowDown" });
    await waitFor(() => {
      expect(
        screen.getByText("Partner Sign-Off Outbox Preview"),
      ).toBeDefined();
    });
  });

  it("renders BlurFade, ProgressiveBlur, origin-aware RichPopover, and accessible MorphingDialog", async () => {
    render(
      <MotionProvider>
        <div>
          <InteractiveGridBackground intensity="hero" />
          <BlurFade>
            <span>Optical Headline</span>
          </BlurFade>
          <ProgressiveBlur direction="bottom" />

          <RichPopover
            triggerLabel="100% Offline"
            title="Air-Gapped Vault"
            description="Zero cloud telemetry."
            specs={[{ label: "Sidecar", value: "127.0.0.1:8642" }]}
            align="right"
            side="bottom"
          />

          <MorphingDialog>
            <MorphingDialogTrigger>Open Inspection</MorphingDialogTrigger>
            <MorphingDialogContent
              title="Sharma Breakdown"
              description="AIS Variance Check"
              footer={<button type="button">Inspect Sheet</button>}
            >
              <p>Dialog Body Content</p>
            </MorphingDialogContent>
          </MorphingDialog>
        </div>
      </MotionProvider>,
    );

    const gridCanvas = screen.getByTestId("interactive-grid-bg");
    expect(gridCanvas).toBeDefined();
    expect(gridCanvas.getAttribute("data-theme-mode")).toBe("obsidian");
    expect(gridCanvas.style.filter).toBe("");

    document.documentElement.setAttribute("data-theme", "stone");
    await waitFor(() => {
      expect(gridCanvas.getAttribute("data-theme-mode")).toBe("stone");
      expect(gridCanvas.style.filter).toBe("");
    });
    document.documentElement.removeAttribute("data-theme");
    expect(screen.getByText("Optical Headline")).toBeDefined();

    // RichPopover toggle, origin alignment, Escape + focus restoration
    const popoverTrigger = screen.getByRole("button", { name: "100% Offline" });
    fireEvent.click(popoverTrigger);
    const popoverDialog = await screen.findByRole("dialog", {
      name: "Air-Gapped Vault",
    });
    expect(popoverDialog.style.transformOrigin).toBe("top right");
    expect(screen.getByText("127.0.0.1:8642")).toBeDefined();
    fireEvent.keyDown(window, { key: "Escape" });
    await waitFor(() => {
      expect(screen.queryByRole("dialog", { name: "Air-Gapped Vault" })).toBeNull();
    });

    // MorphingDialog open, focus trap cycling, backdrop & Escape dismissal
    fireEvent.click(screen.getByRole("button", { name: "Open Inspection" }));
    const morphDialog = await screen.findByRole("dialog", {
      name: "Sharma Breakdown",
    });
    expect(screen.getByText("Dialog Body Content")).toBeDefined();
    expect(morphDialog).toBeDefined();

    await waitFor(() => {
      expect(morphDialog.contains(document.activeElement)).toBe(true);
    });
    fireEvent.keyDown(window, { key: "Tab" });
    expect(morphDialog.contains(document.activeElement)).toBe(true);
    fireEvent.keyDown(window, { key: "Tab", shiftKey: true });
    expect(morphDialog.contains(document.activeElement)).toBe(true);

    fireEvent.keyDown(window, { key: "Escape" });
    await waitFor(() => {
      expect(
        screen.queryByRole("dialog", { name: "Sharma Breakdown" }),
      ).toBeNull();
    });
  });

  it("renders React Bits and Astryx primitives (SpecularButton, CardSwap, Stepper, SelectableCardGroup, TactileToken, RotatingText, TrueFocus)", () => {
    const onSpecClick = vi.fn();
    const onRoleChange = vi.fn();
    const onFeatureChange = vi.fn();
    const onTokenClick = vi.fn();
    const onStepSelect = vi.fn();

    render(
      <MotionProvider>
        <div>
          <SpecularButton tone="viridian" onClick={onSpecClick}>
            Try Niti Free
          </SpecularButton>

          <BorderGlow>
            <TiltedCard>
              <RotatingText texts={["Form 16", "AIS Triage"]} />
              <TrueFocus words={["Sec 115BAC", "SHA-256"]} />
            </TiltedCard>
          </BorderGlow>

          <CardSwap
            items={[
              { id: "c1", eyebrow: "01", title: "Card One", metric: "OK", body: "Body 1" },
              { id: "c2", eyebrow: "02", title: "Card Two", metric: "OK", body: "Body 2" },
            ]}
          />

          <Stepper
            steps={[
              { id: "s1", label: "Step One" },
              { id: "s2", label: "Step Two" },
            ]}
            currentStep={0}
            onStepSelect={onStepSelect}
          >
            <div>Step content</div>
          </Stepper>

          <SelectableCardGroup
            mode="single"
            label="Role"
            value="Partner"
            onValueChange={onRoleChange}
          >
            <SelectableCard value="Partner" title="Partner" />
            <SelectableCard value="Article" title="Article" />
          </SelectableCardGroup>

          <SelectableCardGroup
            mode="multiple"
            label="Features"
            values={["AIS"]}
            onValuesChange={onFeatureChange}
          >
            <SelectableCard value="AIS" title="AIS" />
            <SelectableCard value="Tally" title="Tally" />
          </SelectableCardGroup>

          <TactileToken label="LinkedIn" selected={false} onClick={onTokenClick} />
        </div>
      </MotionProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Try Niti Free" }));
    expect(onSpecClick).toHaveBeenCalledOnce();

    fireEvent.click(screen.getByRole("button", { name: "Next artifact card" }));
    expect(
      screen.getByText("Card Two").closest("[aria-hidden]")?.getAttribute("aria-hidden"),
    ).toBe("false");

    fireEvent.click(screen.getByRole("button", { name: /Step Two/i }));
    expect(onStepSelect).toHaveBeenCalledWith(1);

    fireEvent.click(screen.getByText("Article"));
    expect(onRoleChange).toHaveBeenCalledWith("Article");

    fireEvent.click(screen.getByText("Tally"));
    expect(onFeatureChange).toHaveBeenCalledWith(["AIS", "Tally"]);

    fireEvent.click(screen.getByRole("button", { name: "LinkedIn" }));
    expect(onTokenClick).toHaveBeenCalledOnce();
  });
});
