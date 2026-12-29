import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";

export function BelowFold({ children, eager = false }: { children: ReactNode; eager?: boolean }) {
  const marker = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(() => eager || !("IntersectionObserver" in window));

  useEffect(() => {
    if (visible || eager || !marker.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setVisible(true);
    });
    observer.observe(marker.current);
    return () => observer.disconnect();
  }, [visible, eager]);

  return visible || eager
    ? <Suspense fallback={null}>{children}</Suspense>
    : <div ref={marker} className="h-px w-full" aria-hidden="true" />;
}
