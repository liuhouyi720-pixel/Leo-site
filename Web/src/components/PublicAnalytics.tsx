'use client';

import { Analytics } from '@vercel/analytics/next';
import { usePathname } from 'next/navigation';

export function PublicAnalytics() {
  const pathname = usePathname();
  return pathname.startsWith('/preview/') ? null : <Analytics />;
}
