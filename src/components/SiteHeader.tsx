import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { List } from "@phosphor-icons/react/dist/csr/List";
import { Link, NavLink, useLocation } from "react-router-dom";
import { HOW_IT_WORKS_PATH, MANUAL_PATH_PREFIX, PRIVACY_PATH } from "../lib/routes";
import { scheduleServiceWorkerRegistration } from "../lib/serviceWorkerRegistration";
import { cn } from "../lib/utils";
import { ParichayMark } from "./ParichayMark";
// Capture beforeinstallprompt before the lazy mobile menu opens.
import "../hooks/useInstallPrompt";
import { Moon } from "@phosphor-icons/react/dist/csr/Moon";
import { Sun } from "@phosphor-icons/react/dist/csr/Sun";
import { useThemePreference } from "../hooks/useThemePreference";

const MobileHeaderMenu = lazy(() =>
  import("./MobileHeaderMenu").then((module) => ({
    default: module.MobileHeaderMenu,
  }))
);

export function SiteHeader() {
  const { pathname } = useLocation();
  const [restart, setRestart] = useState<(() => void) | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [shouldLoadMobileMenu, setShouldLoadMobileMenu] = useState(false);
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);
  const restartFromMenu = pathname.startsWith(MANUAL_PATH_PREFIX) ? null : restart;

  useEffect(() => {
    scheduleServiceWorkerRegistration((update) => setRestart(() => update));
  }, []);

  const prepareMobileMenu = () => setShouldLoadMobileMenu(true);
  const openMobileMenu = () => {
    setShouldLoadMobileMenu(true);
    setIsMobileMenuOpen(true);
  };

  return (
    <header className="site-header reader-gutter pt-4 sm:pt-8">
      <div className="workspace @container flex min-h-14 flex-wrap items-center justify-between gap-2">
        <NavLink
          to="/"
          end
          className="inline-flex min-h-11 items-center text-parichay-text transition-colors duration-200 hover:text-parichay-accent focus-visible:outline-2 focus-visible:outline-offset-2"
          aria-label="Parichay home"
        >
          <ParichayMark />
        </NavLink>
        <div className="ml-auto flex items-center gap-1 @min-[36rem]:gap-4">
          <nav className="type-ui-label hidden items-center gap-5 @min-[36rem]:flex" aria-label="Site">
            <NavLink to={HOW_IT_WORKS_PATH} className={infoNavClassName}>How it works</NavLink>
            <NavLink to={PRIVACY_PATH} className={infoNavClassName}>Privacy</NavLink>
            {pathname === PRIVACY_PATH && (
              <Link to="/#onboarding" className="inline-flex min-h-11 items-center text-parichay-accent">Create your intro</Link>
            )}
          </nav>
          <ThemeControl />
          <button
            ref={mobileMenuButtonRef}
            type="button"
            aria-label="Open menu"
            aria-controls={isMobileMenuOpen ? "mobile-header-menu" : undefined}
            aria-expanded={isMobileMenuOpen}
            onClick={openMobileMenu}
            onFocus={prepareMobileMenu}
            onPointerEnter={prepareMobileMenu}
            className={cn(
              "inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-md text-parichay-muted transition-colors hover:text-parichay-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-parichay-focus focus-visible:ring-offset-2",
              !restartFromMenu && "@min-[36rem]:hidden"
            )}
          >
            <List size={24} aria-hidden="true" />
          </button>
        </div>
      </div>
      {shouldLoadMobileMenu && (
        <Suspense fallback={null}>
          <MobileHeaderMenu
            open={isMobileMenuOpen}
            onOpenChange={setIsMobileMenuOpen}
            restoreFocus={() => mobileMenuButtonRef.current?.focus()}
            onRestart={restartFromMenu}
          />
        </Suspense>
      )}
    </header>
  );
}

function ThemeControl() {
  const { resolvedTheme, setPreference } = useThemePreference();
  const target = resolvedTheme === "dark" ? "light" : "dark";
  const Icon = target === "dark" ? Moon : Sun;
  return (
    <button
      type="button"
      aria-label={`Switch to ${target} mode`}
      onClick={() => setPreference(target)}
      className="inline-flex min-h-11 min-w-11 items-center justify-center text-parichay-text hover:text-parichay-accent"
    >
      <Icon size={23} aria-hidden="true" />
    </button>
  );
}

function infoNavClassName({ isActive }: { isActive: boolean }) {
  return cn(
    "min-h-11 shrink-0 inline-flex items-center justify-center gap-2 transition-colors hover:text-parichay-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-parichay-focus focus-visible:ring-offset-2",
    isActive ? "font-semibold text-parichay-text before:size-1.5 before:bg-parichay-accent before:border before:border-current" : "text-parichay-muted"
  );
}
