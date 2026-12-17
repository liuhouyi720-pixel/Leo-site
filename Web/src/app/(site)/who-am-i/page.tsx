import Link from 'next/link';
import { ContactForm } from '@/components/ContactForm';
import { getAboutContent, getSiteConfig } from '@/lib/content';

export const metadata = { title: "About | Leo's Site" };

export default async function WhoAmIPage() {
  const [about, site] = await Promise.all([getAboutContent(), getSiteConfig()]);
  return (
    <main>
      <section className="split about">
        <div>
          <h1>{about.title}</h1>
          <p className="lead">{about.introduction}</p>
          {about.sections.map((section, i) => (
            <section key={section.title} id={i === 0 ? 'skills' : undefined}>
              <h2>{section.title}</h2>
              <p>{section.content}</p>
            </section>
          ))}
        </div>
        <img src="/image/IMG_2191.jpg" alt="Houyi (Leo) Liu" />
      </section>
      <nav className="directory" aria-label="More about Leo">
        <Link href="/my-experience#education">Education →</Link>
        <a href="#skills">Core skills ↑</a>
        <Link href="/my-experience">Experience timeline →</Link>
        <Link href="/projects">Selected projects →</Link>
        <Link href="/perspectives">Writing →</Link>
        <a href={site.resumePath} target="_blank" rel="noreferrer">
          Resume PDF ↗
        </a>
      </nav>
      <section className="split contact" id="contact-me">
        <div>
          <h2>Contact me</h2>
          <div className="directory">
            <a href={'mailto:' + site.contactEmail}>{site.contactEmail}</a>
            <a href={site.linkedinUrl}>LinkedIn ↗</a>
            <a href={site.handshakeUrl}>Handshake ↗</a>
            <a href={site.resumePath} target="_blank" rel="noreferrer">
              Resume PDF ↗
            </a>
          </div>
        </div>
        <ContactForm email={site.contactEmail} />
      </section>
    </main>
  );
}
