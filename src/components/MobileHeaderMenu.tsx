import { DownloadSimple } from "@phosphor-icons/react/dist/csr/DownloadSimple";
import { House } from "@phosphor-icons/react/dist/csr/House";
import { Info } from "@phosphor-icons/react/dist/csr/Info";
import { Plus } from "@phosphor-icons/react/dist/csr/Plus";
import { ArrowClockwise } from "@phosphor-icons/react/dist/csr/ArrowClockwise";
import { ShieldCheck } from "@phosphor-icons/react/dist/csr/ShieldCheck";
import type React from "react";
import { lazy, Suspense, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { HOME_PATH, HOW_IT_WORKS_PATH, PRIVACY_PATH } from "../lib/routes";
import { BottomSheet } from "./primitives/BottomSheet";
import { useInstallPrompt } from "../hooks/useInstallPrompt";

const InstallSheet = lazy(() =>
  import("./InstallSheet").then((module) => ({
    default: module.InstallSheet,
  }))
);

interface MobileHeaderMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  restoreFocus: () => void;
  onRestart: (() => void) | null;
}

export function MobileHeaderMenu({ open, onOpenChange, restoreFocus, onRestart }: MobileHeaderMenuProps) {
  const home = useLocation().pathname === HOME_PATH;
  const { isStandalone } = useInstallPrompt();
  const [isInstallSheetOpen, setIsInstallSheetOpen] = useState(false);
  const [shouldLoadInstallSheet, setShouldLoadInstallSheet] = useState(false);

  const closeMenu = () => onOpenChange(false);

  const openInstallSheet = () => {
    closeMenu();
    setShouldLoadInstallSheet(true);
    setIsInstallSheetOpen(true);
  };

  return (
    <>
      <BottomSheet
        contentId="mobile-header-menu"
        open={open}
        onOpenChange={onOpenChange}
        restoreFocus={restoreFocus}
        title="Menu"
        description="Navigation and app actions."
      >
        <div className="space-y-7">
          <nav aria-label="Mobile site navigation" className="grid gap-2">
            <MenuLink to={HOME_PATH} label="Home" icon={<House size={20} aria-hidden="true" />} onClick={closeMenu} />
            <MenuLink to={HOW_IT_WORKS_PATH} label="How it works" icon={<Info size={20} aria-hidden="true" />} onClick={closeMenu} />
            <MenuLink to={PRIVACY_PATH} label="Privacy" icon={<ShieldCheck size={20} aria-hidden="true" />} onClick={closeMenu} />
            {!home && <MenuLink to="/#onboarding" label="Create your intro" icon={<Plus size={20} aria-hidden="true" />} onClick={closeMenu} />}
          </nav>

          {onRestart && (
            <button type="button" onClick={() => { closeMenu(); onRestart(); }}
              className="type-ui-label inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md px-1 text-parichay-text transition-colors hover:bg-parichay-control-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-parichay-focus focus-visible:ring-offset-2"
            >
              <ArrowClockwise size={20} aria-hidden="true" />
              Restart to update
            </button>
          )}
          {!isStandalone && (
            <button
              type="button"
              onClick={openInstallSheet}
              className="type-ui-label inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md px-1 text-parichay-text transition-colors hover:bg-parichay-control-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-parichay-focus focus-visible:ring-offset-2"
            >
              <DownloadSimple size={20} aria-hidden="true" />
              Install Parichay
            </button>
          )}
        </div>
      </BottomSheet>

      {shouldLoadInstallSheet && (
        <Suspense fallback={null}>
          <InstallSheet
            open={isInstallSheetOpen}
            onOpenChange={setIsInstallSheetOpen}
            restoreFocus={restoreFocus}
          />
        </Suspense>
      )}
    </>
  );
}

function MenuLink({
  to,
  label,
  icon,
  onClick,
}: {
  to: string;
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      className="type-ui-label inline-flex min-h-12 items-center gap-3 aria-[current=page]:font-semibold aria-[current=page]:after:size-1.5 aria-[current=page]:after:bg-parichay-accent aria-[current=page]:after:border px-1 text-parichay-text transition-colors hover:bg-parichay-control-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-parichay-focus focus-visible:ring-offset-2"
    >
      <span className="text-parichay-accent" aria-hidden="true">{icon}</span>
      {label}
    </NavLink>
  );
}
