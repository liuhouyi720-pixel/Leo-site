import type { Metadata } from 'next';
import Link from 'next/link';
import '@/styles/notes-app.css';

export const metadata: Metadata = {
  title: "Notes - Leo's Portfolio",
};

export default function NotesLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="notes-body">
        <header className="notes-header">
          <nav className="notes-nav-wrap">
            <div className="notes-nav-inner">
              <div className="notes-brand">
                <Link href="/">Leo</Link>
              </div>
              <div className="notes-links">
                <Link href="/who-am-i" className="nav-link">
                  Who Am I
                </Link>
                <Link href="/my-experience" className="nav-link">
                  My Experience
                </Link>
                <Link href="/projects" className="nav-link">
                  Projects
                </Link>
                <Link href="/perspectives" className="nav-link">
                  Perspectives
                </Link>
                <Link href="/gallery" className="nav-link">
                  Gallery
                </Link>
              </div>
            </div>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}
