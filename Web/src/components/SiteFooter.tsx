import Link from 'next/link';

interface SiteFooterProps {
  withSectionClass?: boolean;
  variant?: 'home' | 'about' | 'experience' | 'projects' | 'perspectives' | 'article' | 'gallery';
}

export function SiteFooter({
  withSectionClass = true,
  variant = 'home',
}: SiteFooterProps) {
  const isHome = variant === 'home';
  const isAbout = variant === 'about';
  const isExperience = variant === 'experience';
  const email = isAbout ? 'liuhy0720@outlook.com' : 'houyi.leo@example.com';
  const iconEmail = 'houyi.leo@example.com';

  return (
    <footer className={withSectionClass ? 'footer section' : 'footer'}>
      <div className="container">
        <div className="top-line" />
        <div className="footer-main">
          <div>
            <div className="brand" style={{ color: '#222' }}>
              Leo&apos;s Site
            </div>
            <div className="socials">
              <a
                className="social"
                href="https://www.linkedin.com/in/houyi-liu-leo"
                target="_blank"
                rel="noopener"
              >
                in
              </a>
              {isHome || isAbout ? (
                <a
                  className="social"
                  href="https://app.joinhandshake.com/profiles/houyi_leo"
                  target="_blank"
                  rel="noopener"
                >
                  H
                </a>
              ) : (
                <Link className="social" href="/perspectives">
                  P
                </Link>
              )}
              <a className="social" href={`mailto:${iconEmail}`}>
                @
              </a>
              <a
                className="social"
                href="/Resume Houyi LIU.pdf"
                target="_blank"
                rel="noopener"
              >
                CV
              </a>
            </div>
          </div>

          <div>
            <h4>Pages</h4>
            <ul>
              {!isHome && (
                <li>
                  <Link href="/">Home</Link>
                </li>
              )}
              {!isAbout && (
                <li>
                  <Link href="/who-am-i">About</Link>
                </li>
              )}
              {!isExperience && (
                <li>
                  <Link href="/my-experience">Experience</Link>
                </li>
              )}
              {variant !== 'projects' && variant !== 'perspectives' && variant !== 'article' && (
                <li>
                  <Link href="/projects">Projects</Link>
                </li>
              )}
              {isExperience && (
                <li>
                  <Link href="/gallery">Gallery</Link>
                </li>
              )}
            </ul>
          </div>

          <div>
            <h4>Writing</h4>
            <ul>
              <li>
                <Link href="/perspectives">Perspectives</Link>
              </li>
              {isHome && (
                <li>
                  <Link href="/article?id=fire-from-silicon-valley">Featured Article</Link>
                </li>
              )}
              <li>
                <Link href="/notes">Notes</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4>{isHome ? 'Connect' : 'Contact'}</h4>
            <ul>
              {isHome ? (
                <>
                  <li>
                    <a
                      href="https://www.linkedin.com/in/houyi-liu-leo"
                      target="_blank"
                      rel="noopener"
                    >
                      LinkedIn
                    </a>
                  </li>
                  <li>
                    <a href="/Resume Houyi LIU.pdf" target="_blank" rel="noopener">
                      Resume
                    </a>
                  </li>
                  <li>
                    <a href={`mailto:${email}`}>Email</a>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <a href={`mailto:${email}`}>Email</a>
                  </li>
                  <li>
                    <a href="/Resume Houyi LIU.pdf" target="_blank" rel="noopener">
                      Resume
                    </a>
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
