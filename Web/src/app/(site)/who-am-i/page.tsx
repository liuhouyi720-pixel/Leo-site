import type { Metadata } from 'next';
import { ContactForm } from '@/components/ContactForm';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { getAboutContent } from '@/lib/content';

export const metadata: Metadata = {
  title: "About | Leo's Site",
};

export default async function WhoAmIPage() {
  const about = await getAboutContent();

  return (
    <>
      <SiteHeader activePage="about" ctaMode="resume" />

      <main className="container page-main">
        <section className="about-grid">
          <div>
            <h1 id="about-title" className="page-title">
              {about.title || 'About'}
            </h1>
            <p id="about-subtitle" className="page-subtitle">
              {about.introduction}
            </p>
            <div id="about-body" className="page-body">
              {about.sections.map((section) => (
                <div key={section.title}>
                  <h3 style={{ fontSize: '24px', margin: '0 0 8px' }}>{section.title}</h3>
                  <p style={{ margin: '0 0 24px' }}>{section.content}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="about-image">
            <img src="/image/IMG_2191.jpg" alt="About photo" />
          </div>
        </section>

        <section className="contact-block" id="contact-me">
          <h3>Contact me</h3>
          <ContactForm />
        </section>
      </main>

      <SiteFooter variant="about" />
    </>
  );
}
