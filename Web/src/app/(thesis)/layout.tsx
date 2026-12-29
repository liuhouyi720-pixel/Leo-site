import type { Metadata } from 'next';
import '@/styles/thesis.css';

export const metadata: Metadata = {
  title: "When Green Acquisitions Deliver | Leo's Site",
  description:
    "Houyi Liu's undergraduate thesis on performance commitments in green M&A: a case study of Zhongyuan Environmental Protection and Zhengzhou Sewage Purification Company.",
  icons: {
    icon: '/projects/green-ma-thesis/assets/favicon.svg',
  },
  alternates: {
    types: {
      'text/markdown': [{ url: '/llms.txt', title: 'LLM Context' }],
    },
  },
};

export default function ThesisLayout({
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
