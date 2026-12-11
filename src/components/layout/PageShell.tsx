import type { ReactNode } from 'react';
import { CardNav } from '@/components/layout/CardNav';
import { Footer } from '@/components/layout/Footer';

interface PageShellProps {
  children: ReactNode;
}

export function PageShell({ children }: PageShellProps) {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-bg)] text-[var(--color-text-primary)]">
      <a href="#main-content" className="skip-to-content">
        Skip to content
      </a>
      <CardNav />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}
