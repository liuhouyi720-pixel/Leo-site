import Link from 'next/link';

export default function NotesIndexPage() {
  return (
    <main className="notes-main">
      <h1>Notes Index</h1>
      <Link href="/notes/note1">Note 1 →</Link>
      <Link href="/notes/note2">Note 2 →</Link>
    </main>
  );
}
