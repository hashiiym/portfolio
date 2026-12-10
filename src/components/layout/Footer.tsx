import Link from 'next/link';
import { PageContainer } from '@/components/layout/PageContainer';
import { SITE_CONFIG } from '@/lib/site';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <PageContainer>
        <div className="footer-content">
          <div className="footer-left">
            © {currentYear} {SITE_CONFIG.name}
          </div>
          <nav className="footer-links" aria-label="Footer navigation">
            <Link href="/hardware" className="footer-route-link">
              Hardware Lab
            </Link>
            <Link href="/software" className="footer-route-link">
              Software Studio
            </Link>
            <Link href="/journal" className="footer-route-link">
              Journal
            </Link>
            <Link href="/now" className="footer-route-link">
              Now
            </Link>
          </nav>
          <div className="footer-right">Designed &amp; built with intent.</div>
        </div>
      </PageContainer>
    </footer>
  );
}
