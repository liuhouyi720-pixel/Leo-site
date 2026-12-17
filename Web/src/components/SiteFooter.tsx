import Link from 'next/link';
import type { SiteConfig } from '@/lib/types';

export function SiteFooter({ site }: { site: SiteConfig }) {
  return (
    <footer className="site-footer">
      <div>
        © 2026 Houyi (Leo) Liu <a href={'mailto:' + site.contactEmail}>{site.contactEmail}</a>
      </div>
      <nav aria-label="Footer">
        {site.navLinks
          .filter((link) => link.href !== '/who-am-i')
          .map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}
        <Link href="/notes">Notes</Link>
        <a href={site.resumePath} target="_blank" rel="noreferrer">
          Resume
        </a>
        <Link href="/who-am-i#contact-me">Contact</Link>
      </nav>
    </footer>
  );
}
