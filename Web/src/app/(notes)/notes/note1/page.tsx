import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Note 1 - Leo's Portfolio",
};

export default function Note1Page() {
  return (
    <main className="notes-main">
      <h1>Note 1</h1>
      <p>This is the content of the first sample note. You can write detailed information here.</p>
    </main>
  );
}
