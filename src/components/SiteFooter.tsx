import { ArrowUpRight } from "@phosphor-icons/react/dist/csr/ArrowUpRight";

export function SiteFooter() {
  return (
    <footer className="reader-gutter mt-12 pb-[calc(1.5rem+var(--safe-area-bottom))]">
      <p className="reading-column type-caption text-parichay-muted">
        © {new Date().getFullYear()}{" "}
        <a
          href="https://arabinda07.github.io/"
          target="_blank"
          rel="noreferrer noopener"
          className="inline-flex min-h-11 items-center gap-1 hover:text-parichay-accent focus-visible:outline-2"
        >
          ARABINDA <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      </p>
    </footer>
  );
}
