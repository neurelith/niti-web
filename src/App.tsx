import { AnimatePresence } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { BookDemoPage } from "./features/demo";
import { WelcomePage } from "./features/welcome";
import { applyTheme, readStoredTheme, type ThemeMode } from "./shared/layout";
import { MotionProvider } from "./shared/motion";

type AppRoute = "home" | "book-demo";

function readRouteFromLocation(): AppRoute {
  if (typeof window === "undefined") return "home";
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  return path === "/book-demo" ? "book-demo" : "home";
}

function readInitialUseCaseFromLocation(): string {
  if (typeof window === "undefined") return "";
  return new URLSearchParams(window.location.search).get("useCase") ?? "";
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => readStoredTheme());
  const [route, setRoute] = useState<AppRoute>(() => readRouteFromLocation());
  const [prefillUseCase, setPrefillUseCase] = useState<string>(() =>
    readInitialUseCaseFromLocation(),
  );
  const [pendingSection, setPendingSection] = useState<string | undefined>(
    undefined,
  );

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const onPopState = () => {
      setRoute(readRouteFromLocation());
      setPrefillUseCase(readInitialUseCaseFromLocation());
      setPendingSection(undefined);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "obsidian" ? "stone" : "obsidian"));
  }, []);

  const navigateToBookDemo = useCallback((useCaseContext?: string) => {
    setPrefillUseCase(useCaseContext ?? "");
    setPendingSection(undefined);
    setRoute("book-demo");
    if (typeof window !== "undefined") {
      const targetUrl = useCaseContext
        ? `/book-demo?useCase=${encodeURIComponent(useCaseContext)}`
        : "/book-demo";
      if (
        window.location.pathname !== "/book-demo" ||
        (useCaseContext ? window.location.search !== `?useCase=${encodeURIComponent(useCaseContext)}` : Boolean(window.location.search))
      ) {
        window.history.pushState({ route: "book-demo" }, "", targetUrl);
      }
      if (typeof window.scrollTo === "function") {
        window.scrollTo({ top: 0 });
      }
    }
  }, []);

  const navigateToHome = useCallback((targetSectionId?: string) => {
    setPendingSection(targetSectionId);
    setRoute("home");
    if (typeof window !== "undefined") {
      if (window.location.pathname !== "/" || window.location.search) {
        window.history.pushState({ route: "home" }, "", "/");
      }
      if (!targetSectionId && typeof window.scrollTo === "function") {
        window.scrollTo({ top: 0 });
      }
    }
  }, []);

  return (
    <MotionProvider>
      <AnimatePresence mode="wait">
        {route === "book-demo" ? (
          <BookDemoPage
            key="book-demo-page"
            theme={theme}
            onToggleTheme={toggleTheme}
            onNavigateHome={navigateToHome}
            initialUseCase={prefillUseCase}
          />
        ) : (
          <WelcomePage
            key="welcome-page"
            theme={theme}
            onToggleTheme={toggleTheme}
            onBookDemo={navigateToBookDemo}
            initialSection={pendingSection}
            onInitialSectionHandled={() => setPendingSection(undefined)}
          />
        )}
      </AnimatePresence>
    </MotionProvider>
  );
}
