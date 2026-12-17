import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import styles from './maodie.module.css';

const repository = 'https://github.com/liuhouyi720-pixel/Codex-pets-Maodie';

export const metadata: Metadata = {
  title: "Maodie, my Codex desk cat | Leo's Site",
  description: "Meet two orange desktop cats for Codex, watch Maodie's 54-second demo, and bring one home from GitHub.",
};

export default function MaodiePage() {
  return (
    <>
      <SiteHeader activePage="projects" />
      <main className={styles.page}>
        <Link href="/projects#maodie" className={styles.back}>← All projects</Link>
        <div className={styles.spread}>
          <header className={styles.intro}>
            <h1>Meet Maodie.</h1>
            <p>I gave my favourite orange internet cat a little corner of my desktop. While Codex works, he fidgets with his paws. Between tasks, he blinks at me. The cardboard tube goes everywhere with him.</p>
            <a className={styles.adopt} href={repository}>Get the cats on GitHub ↗</a>
          </header>
          <figure className={styles.film}>
            <video controls playsInline preload="none" poster="/projects/maodie/cover.webp" aria-label="How to install Maodie and see him in action">
              <source src="/projects/maodie/demo.mp4" type="video/mp4" />
              <track default={false} kind="captions" srcLang="en" label="English" src="/projects/maodie/captions.vtt" />
              <a href="/projects/maodie/demo.mp4">Download the demo</a>
            </video>
            <figcaption><span>Maodie on my desktop</span><span>54 seconds · Sound on</span></figcaption>
          </figure>
        </div>
        <section className={styles.notes}>
          <div><h2>Try a little mouse exercise</h2><p>Drag him left or right and watch him run. Lift him straight up and he stays seated all the way. Apparently the mouse can do the heavy lifting.</p></div>
          <div><h2>Bring a cat home</h2><p>The GitHub download includes the tabby in the film and his bicycle-riding meme cousin. Pick either folder, or install both and switch cats whenever you like.</p><a href={repository + '#english-guide'}>Open the installation guide →</a></div>
        </section>
      </main>
      <SiteFooter variant="projects" />
    </>
  );
}
