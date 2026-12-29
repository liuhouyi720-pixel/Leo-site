'use client';

import { useState } from 'react';
import type { Operation } from '@/lib/cms/publish';
import styles from './PublishControls.module.css';

interface Status {
  live: boolean;
  generation: string;
  rollback: boolean;
}

export function PublishControls({
  id,
  revision,
  initial,
  url,
}: {
  id: string;
  revision?: string;
  initial: Status;
  url?: string;
}) {
  const [status, setStatus] = useState(initial);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(action: Operation) {
    if (
      busy ||
      (action !== 'publish' &&
        !confirm(
          action === 'rollback'
            ? 'Make the previous published version live? Your Notion edits will stay unchanged.'
            : 'Remove this entry from the public site?',
        ))
    )
      return;
    setBusy(true);
    setMessage('Saving…');
    try {
      const response = await fetch('/api/cms/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, action, revision, generation: status.generation }),
      });
      if (response.status === 403) return setMessage('Session expired. Reopen your Notion link.');
      const result = await response.json();
      if (!response.ok) {
        const details = result.ref ? ` (${result.stage} · ${result.code} · ${result.ref})` : '';
        return setMessage(result.error + details);
      }
      setStatus(result);
      setMessage(
        action === 'rollback'
          ? `Previous version restored (${result.date}). Refresh to review your Notion edits.`
          : result.live
            ? `Published successfully. Notion synced · ${result.date}`
            : 'Removed from the public site. Back in Drafts.',
      );
    } catch {
      setMessage('Connection interrupted. Refresh to check publication status.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <aside className={styles.bar} aria-label="Publishing">
      <div>
        <strong>Private preview · {status.live ? 'Published' : 'Draft'}</strong>
        {status.live && url && <a href={url}>View live ↗</a>}
        <button disabled={busy} onClick={() => location.reload()}>
          Refresh
        </button>
        {revision && (
          <button disabled={busy} className={styles.primary} onClick={() => submit('publish')}>
            {status.live ? 'Update' : 'Publish'}
          </button>
        )}
        {status.live && (
          <button disabled={busy} onClick={() => submit('unpublish')}>
            Unpublish
          </button>
        )}
        {status.rollback && (
          <button disabled={busy} onClick={() => submit('rollback')}>
            Roll back
          </button>
        )}
      </div>
      <p role="status">{message}</p>
    </aside>
  );
}
