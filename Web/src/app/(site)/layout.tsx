import type { Metadata } from 'next';
import { Analytics } from '@vercel/analytics/next';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { AgentModeShell } from '@/components/AgentModeShell';
import { getLlmsMarkdown } from '@/lib/agent';
import { getSiteConfig } from '@/lib/content';
import '@fontsource-variable/inter';
import '@/styles/tokens.css';
import '@/styles/fiber.css';
import '@/styles/agent.css';

export const metadata: Metadata = {
  title: "Leo's Site",
  description:
    'Business analytics, financial models, applied AI tools and essays by Houyi (Leo) Liu.',
  alternates: {
    types: {
      'text/markdown': [{ url: '/llms.txt', title: 'LLM Context' }],
    },
  },
};

export default async function SiteRootLayout({ children }: { children: React.ReactNode }) {
  const [site, llmsMarkdown] = await Promise.all([getSiteConfig(), getLlmsMarkdown()]);
  return (
    <html lang="en">
      <body>
        <SiteHeader site={site} />
        <AgentModeShell llmsMarkdown={llmsMarkdown}>{children}</AgentModeShell>
        <SiteFooter site={site} />
        <Analytics />
      </body>
    </html>
  );
}
