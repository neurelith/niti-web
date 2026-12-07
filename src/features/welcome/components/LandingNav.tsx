import { ArrowLeft, ArrowRight, Moon, Sun } from "lucide-react";
import type { ThemeMode } from "../../../shared/layout/theme";
import { Button } from "../../../shared/ui";

export interface LandingNavProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onBookDemo: () => void;
  currentRoute?: "home" | "book-demo";
  onNavigateHome?: (targetSectionId?: string) => void;
}

const NAV_ANCHORS = [
  { id: "welcome-showcase", label: "Workbench" },
  { id: "welcome-pipeline", label: "Pipeline" },
  { id: "welcome-artifacts", label: "Artifacts" },
  { id: "welcome-reconcile", label: "Reconcile" },
] as const;

export function LandingNav({
  theme,
  onToggleTheme,
  onBookDemo,
  currentRoute = "home",
  onNavigateHome,
}: LandingNavProps) {
  const isObsidian = theme === "obsidian";
  const isDemoPage = currentRoute === "book-demo";

  function scrollToSection(id: string) {
    if (isDemoPage && onNavigateHome) {
      onNavigateHome(id);
      return;
    }
    const el = document.getElementById(id);
    if (el && typeof el.scrollIntoView === "function") {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function handleBrandClick() {
    if (isDemoPage && onNavigateHome) {
      onNavigateHome();
      return;
    }
    if (typeof window !== "undefined" && typeof window.scrollTo === "function") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-[var(--z-popover)] flex justify-center px-4 sm:top-5">
      <header className="pointer-events-auto flex h-12 w-full max-w-[820px] items-center justify-between gap-3 rounded-full border border-[var(--niti-dock-border)] bg-[var(--niti-dock-bg)] px-3.5 shadow-[var(--niti-specular-top),var(--niti-dock-shadow)] backdrop-blur-md sm:px-4">
        <button
          type="button"
          onClick={handleBrandClick}
          aria-label={isDemoPage ? "Niti — Back to home" : "Niti — Scroll to top"}
          className="flex shrink-0 cursor-pointer items-center gap-2 rounded-full py-1 pr-2 pl-1 text-left transition-opacity hover:opacity-85 focus-visible:ring-2 focus-visible:ring-[var(--niti-focus-ring)] focus-visible:outline-none"
        >
          <img
            src="/niti-emblem.svg"
            alt=""
            width={20}
            height={20}
            aria-hidden="true"
            className="h-5 w-5 rounded-[5px]"
          />
          <span className="text-[13px] font-semibold tracking-[-0.02em] text-[var(--niti-text-primary)]">
            Niti
          </span>
        </button>

        <nav
          aria-label="Landing page sections"
          className="hidden items-center gap-0.5 sm:flex sm:gap-1"
        >
          {NAV_ANCHORS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollToSection(item.id)}
              className="cursor-pointer rounded-full px-2.5 py-1.5 text-xs font-medium text-[var(--niti-text-secondary)] transition-colors duration-150 hover:bg-[var(--niti-surface-hover)] hover:text-[var(--niti-text-primary)] focus-visible:ring-2 focus-visible:ring-[var(--niti-focus-ring)] focus-visible:outline-none md:px-3"
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={
              isObsidian
                ? "Switch to Warm Stone light theme"
                : "Switch to Obsidian dark theme"
            }
            title={
              isObsidian ? "Warm Stone (Daytime)" : "Obsidian Graphite (Dark)"
            }
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--niti-hairline)] bg-[var(--niti-surface)]/70 text-[var(--niti-text-secondary)] transition-[transform,background-color,border-color,color] duration-150 hover:border-[var(--niti-hairline-strong)] hover:bg-[var(--niti-surface-hover)] hover:text-[var(--niti-text-primary)] active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-[var(--niti-focus-ring)] focus-visible:outline-none"
          >
            {isObsidian ? (
              <Sun size={14} strokeWidth={1.6} aria-hidden="true" />
            ) : (
              <Moon size={14} strokeWidth={1.6} aria-hidden="true" />
            )}
          </button>

          {isDemoPage ? (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onNavigateHome?.()}
              className="rounded-full px-3.5"
              leftIcon={
                <ArrowLeft size={13} strokeWidth={1.6} aria-hidden="true" />
              }
            >
              Back to Overview
            </Button>
          ) : (
            <Button
              variant="primary"
              size="sm"
              onClick={onBookDemo}
              className="rounded-full px-3.5"
              rightIcon={
                <ArrowRight size={13} strokeWidth={1.6} aria-hidden="true" />
              }
            >
              Try Niti Free
            </Button>
          )}
        </div>
      </header>
    </div>
  );
}
