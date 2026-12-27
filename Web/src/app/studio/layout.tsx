import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/inter';
import '@/styles/tokens.css';
import './studio.css';

export const metadata: Metadata = {
  title: 'Website Studio · Media Manager',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
  appleWebApp: { capable: true, title: 'Studio', statusBarStyle: 'default' },
  manifest: '/studio.webmanifest',
  icons: { apple: '/studio.png' },
};

export const viewport: Viewport = { themeColor: '#fafafa', viewportFit: 'cover' };

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
