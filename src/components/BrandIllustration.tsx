import { useThemePreference } from "../hooks/useThemePreference";
import { cn } from "../lib/utils";

export type IllustrationName = "blank-artifact" | "install-prompt" | "privacy-page" | "how-it-works";

interface BrandIllustrationProps {
  name: IllustrationName;
  className?: string;
  alt?: string;
}

export function BrandIllustration({ name, className, alt = "" }: BrandIllustrationProps) {
  const { resolvedTheme } = useThemePreference();
  const isDecorative = alt.length === 0;

  return (
    <img
      src={`/illustrations/${resolvedTheme}/${name}.svg`}
      alt={alt}
      aria-hidden={isDecorative ? "true" : undefined}
      loading="lazy"
      decoding="async"
      className={cn("pointer-events-none select-none", className)}
      width="360"
      height="260"
    />
  );
}
