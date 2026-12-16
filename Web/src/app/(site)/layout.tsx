import type { Metadata } from 'next';
import '@/styles/style.css';

export const metadata: Metadata = {
  title: "Leo's Site",
  description:
    'Business analytics, AI consulting, and project thinking translated into clear stories, practical frameworks, and shipped work.',
};

export default function SiteRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
