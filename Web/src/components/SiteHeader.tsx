import Link from 'next/link';

export type ActiveNavKey = 'home' | 'about' | 'experience' | 'projects' | 'perspectives' | 'gallery';

interface SiteHeaderProps {
  activePage?: ActiveNavKey;
  ctaMode?: 'resume' | 'contact';
}

export function SiteHeader({ activePage, ctaMode = 'resume' }: SiteHeaderProps) {
  return (
    <header className="site-header">
      <div className="container">
        <Link className="brand" href="/">
          Leo&apos;s Site
        </Link>
        <nav className="nav-links">
          <Link href="/who-am-i" aria-current={activePage === 'about' ? 'page' : undefined}>
            About
          </Link>
          <Link
            href="/my-experience"
            aria-current={activePage === 'experience' ? 'page' : undefined}
          >
            Experience
          </Link>
          <Link href="/projects" aria-current={activePage === 'projects' ? 'page' : undefined}>
            Projects
          </Link>
          <Link
            href="/perspectives"
            aria-current={activePage === 'perspectives' ? 'page' : undefined}
          >
            Perspectives
          </Link>
          <Link href="/gallery" aria-current={activePage === 'gallery' ? 'page' : undefined}>
            Gallery
          </Link>
          {ctaMode === 'contact' ? (
            <Link href="/who-am-i#contact-me" className="nav-btn">
              Contact
            </Link>
          ) : (
            <a
              href="/Resume Houyi LIU.pdf"
              target="_blank"
              rel="noopener"
              className="nav-btn"
            >
              Resume
            </a>
          )}
        </nav>
      </div>
    </header>
  );
}
