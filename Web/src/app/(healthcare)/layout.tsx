import type { Metadata } from 'next';
import '@/styles/reflection.css';

export const metadata: Metadata = {
  title:
    "Beyond the Financial Model: Reflections on the Cornell–Vanderbilt Healthcare Case Competition | Leo's Site",
  description:
    'Houyi Liu reflects on developing a three-year growth model for Imagine Pediatrics and presenting with his Gies team at the national finals in Nashville.',
  alternates: {
    types: {
      'text/markdown': [{ url: '/llms.txt', title: 'LLM Context' }],
    },
  },
};

export default function HealthcareLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body id="top">{children}</body>
    </html>
  );
}
