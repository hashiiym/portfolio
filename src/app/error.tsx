"use client";

export default function ErrorBoundary({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section role="alert" className="space-y-4 p-6">
      <h2 className="text-xl font-semibold">Unable to load this content</h2>
      <p className="text-sm text-[#AAAAAA]">The server could not retrieve the latest data. Please try again.</p>
      <button type="button" onClick={reset} className="rounded-md border border-[#555] px-4 py-2 text-sm">Retry</button>
    </section>
  );
}
