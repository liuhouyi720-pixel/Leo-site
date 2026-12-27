import type { Metadata } from 'next';
import { PublicAnalytics } from '@/components/PublicAnalytics';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { getSiteConfig } from '@/lib/content';
import '@fontsource-variable/inter';
import '@/styles/tokens.css';
import '@/styles/fiber.css';

export const metadata: Metadata = {
  title: "Leo's Site",
  description:
    'Business analytics, financial models, applied AI tools and essays by Houyi (Leo) Liu.',
};

export default async function SiteRootLayout({ children }: { children: React.ReactNode }) {
  const site = await getSiteConfig();
  return (
    <html lang="en">
      <body>
        <SiteHeader site={site} />
        {children}
        <SiteFooter site={site} />
        <PublicAnalytics />
      </body>
    </html>
  );
}
