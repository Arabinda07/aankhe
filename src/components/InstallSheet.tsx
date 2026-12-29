import { useInstallPrompt } from "../hooks/useInstallPrompt";
import { BottomSheet } from "./primitives/BottomSheet";
import { SoftButton } from "./SoftButton";

interface InstallSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  restoreFocus: () => void;
}

export function InstallSheet({ open, onOpenChange, restoreFocus }: InstallSheetProps) {
  const { canPrompt, isStandalone, prompt, status } = useInstallPrompt();

  const handleInstall = async () => {
    if (await prompt()) onOpenChange(false);
  };

  return (
    <BottomSheet
      open={open}
      onOpenChange={onOpenChange}
      restoreFocus={restoreFocus}
      title="Install Parichay"
      description="Open Parichay from your home screen."
    >
      {canPrompt ? (
        <SoftButton className="w-full" onClick={handleInstall}>Install app</SoftButton>
      ) : (
        <div role="status" className="type-body">
          {isStandalone ? (
            <p>Already on your home screen</p>
          ) : status === "ios" ? (
            <p>In Safari, tap Share, then Add to Home Screen. Confirm the name Parichay.</p>
          ) : (
            <>
              <p className="type-ui-label">Use your browser menu</p>
              <p className="mt-2">Choose Install app or Add to home screen. If neither appears, you can keep using Parichay in this tab.</p>
            </>
          )}
        </div>
      )}
    </BottomSheet>
  );
}
