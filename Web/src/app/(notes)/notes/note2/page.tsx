import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Note 2 - Leo's Portfolio",
};

export default function Note2Page() {
  return (
    <>
      <main className="notes-main">
        <h1>Note 2</h1>
        <p>This is the content of the second sample note. You can write detailed information here.</p>
      </main>
      <footer className="notes-footer">
        <p>&copy; 2026 Your Name. All rights reserved.</p>
      </footer>
    </>
  );
}
