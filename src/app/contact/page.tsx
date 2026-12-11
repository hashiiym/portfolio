import type { Metadata } from 'next';
import { PageShell } from '@/components/layout/PageShell';
import { ContactSection } from '@/components/home/ContactSection';
import { getPublicProfile } from '@/lib/supabase-public';

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Get in touch with Muhammed Hashim C H for collaborations, embedded engineering, and software projects.',
  alternates: { canonical: '/contact' },
};

export default async function ContactPage() {
  const profile = await getPublicProfile();

  return (
    <PageShell>
      <div className="pt-10 sm:pt-16">
        <ContactSection profile={profile} />
      </div>
    </PageShell>
  );
}
