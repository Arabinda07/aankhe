import { useThemePreference } from "../hooks/useThemePreference";
import { cn } from "../lib/utils";

interface BrandIllustrationProps {
  name: "blank-artifact";
  className?: string;
  alt?: string;
}

export function BrandIllustration({ name, className, alt = "" }: BrandIllustrationProps) {
  const { resolvedTheme } = useThemePreference();
  const isDecorative = alt.length === 0;

  return (
    <img
      key={resolvedTheme}
      onError={event => { if (isDecorative) event.currentTarget.hidden = true; }}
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
