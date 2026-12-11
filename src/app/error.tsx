'use client';

export default function ErrorBoundary({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section
      role="alert"
      className="min-h-[50vh] flex items-center justify-center px-6 py-24 bg-[var(--color-bg)] text-[var(--color-text-primary)]"
    >
      <div className="w-full max-w-lg rounded border border-[var(--color-border)] bg-[var(--color-surface)] p-8 space-y-4">
        <span className="technical-label">CONTENT SYNC ERROR</span>
        <h2 className="font-display text-2xl font-bold text-white">
          Unable to load this content
        </h2>
        <p className="font-sans text-sm leading-relaxed text-[var(--color-text-secondary)]">
          The server could not retrieve the latest data. Please try again.
        </p>
        <button
          type="button"
          onClick={reset}
          className="showcase-lab-link cursor-pointer"
        >
          Retry
        </button>
      </div>
    </section>
  );
}
