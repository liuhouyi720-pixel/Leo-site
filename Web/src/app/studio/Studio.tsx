'use client';

import { useEffect, useRef, useState } from 'react';
import { compress } from '@/lib/compress';
import {
  mobileSrc,
  type Draft,
  type Library,
  type LibraryItem,
  type Placement,
  type Preset,
} from '@/lib/photo';
import { request, sendPhoto } from './client';

type Selection = { items: Placement[]; revision: string; configured: boolean };
type Job = {
  file: File;
  preset: Preset;
  status: string;
  error?: string;
  progress?: number;
  preview?: string;
};
const message = (e: unknown) => (e instanceof Error ? e.message : 'Connection interrupted. Retry.');
const mb = (bytes: number) =>
  (bytes / 1_000_000).toLocaleString(undefined, { maximumFractionDigits: 1 });
const label = (draft: Draft) =>
  (draft.kind === 'gallery' ? 'Gallery' : 'Blog') + ' · ' + draft.title;

export function Studio({
  initial,
  drafts,
  draft,
  selection,
}: {
  initial: Library;
  drafts: Draft[];
  draft?: Draft;
  selection?: Selection;
}) {
  const [data, setData] = useState(initial);
  const [entry, setEntry] = useState(draft);
  const [saved, setSaved] = useState(selection);
  const [items, setItems] = useState(selection?.items || []);
  const [preset, setPreset] = useState<Preset>(draft?.kind === 'gallery' ? 'gallery' : 'blog');
  const [jobs, setJobs] = useState<Job[]>([]);
  const [busy, setBusy] = useState(false);
  const [archived, setArchived] = useState(false);
  const [managing, setManaging] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [shown, setShown] = useState(12);
  const picker = useRef<HTMLInputElement>(null);
  const dirty = JSON.stringify(items) !== JSON.stringify(saved?.items || []);
  const photos = data.items.filter((item) => !!item.archived === archived);
  const percent = Math.round((data.used / data.capacity) * 100);

  useEffect(() => {
    function warn(event: BeforeUnloadEvent) {
      if (dirty || busy) {
        event.preventDefault();
        event.returnValue = true;
      }
    }
    function refresh(event: PageTransitionEvent) {
      if (event.persisted) location.reload();
    }
    window.addEventListener('beforeunload', warn);
    window.addEventListener('pageshow', refresh);
    return () => {
      window.removeEventListener('beforeunload', warn);
      window.removeEventListener('pageshow', refresh);
    };
  }, [dirty, busy]);

  async function run(task: () => Promise<void>) {
    if (busy) return;
    setNotice('');
    setError('');
    setBusy(true);
    try {
      await task();
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }

  function changeDraft(id: string) {
    const next = drafts.find((d) => d.id === id);
    if (!next || (entry && dirty && !confirm('Discard unsaved photo edits and switch entries?')))
      return;
    void run(async () => {
      const selection = await request<Selection>('load', { id });
      setSaved(selection);
      setEntry(next);
      window.history.replaceState(null, '', '/studio?id=' + next.id);
      setPreset(next.kind === 'gallery' ? 'gallery' : 'blog');
      const added = entry
        ? []
        : items.filter((p) => !selection.items.some((q) => p.hash === q.hash));
      setItems([...selection.items, ...added.map((p) => ({ ...p, cover: false }))]);
      if (selection.items.length + added.length > 10)
        setError('Remove extra photos before saving.');
    });
  }

  function edit(next: Placement[]) {
    setItems(next);
    setNotice('');
    setError('');
  }

  function toggle(hash: string) {
    if (items.some((p) => p.hash === hash)) edit(items.filter((p) => p.hash !== hash));
    else if (items.length >= 10) setError('Select up to ten photos.');
    else edit([...items, { hash, caption: '', cover: false }]);
  }

  function move(index: number, step: number) {
    const next = [...items];
    const [item] = next.splice(index, 1);
    next.splice(index + step, 0, item);
    edit(next);
  }

  function addPhoto(photo: LibraryItem) {
    setItems((list) =>
      list.length >= 10 || list.some((p) => p.hash === photo.hash)
        ? list
        : [...list, { hash: photo.hash, caption: '', cover: false }],
    );
    setData((old) => ({
      ...old,
      items: [photo, ...old.items.filter((p) => p.hash !== photo.hash)],
      used: old.used + (old.items.some((p) => p.hash === photo.hash) ? 0 : photo.size),
      interrupted: old.interrupted.filter((hash) => hash !== photo.hash),
    }));
  }

  // Only one full-resolution decoder and canvas are live at a time.
  function processBatch(batch: Job[]) {
    void run(async () => {
      let failures = 0;
      for (const job of batch) {
        const patch = (values: Partial<Job>) =>
          setJobs((all) => all.map((j) => (j.file === job.file ? { ...j, ...values } : j)));
        let preview: string | undefined;
        try {
          patch({ status: 'Compressing…', error: undefined, progress: undefined });
          const { hash, blob } = await compress(job.file, job.preset, data.maxFile);
          preview = URL.createObjectURL(blob);
          patch({ preview, status: 'Uploading…', progress: 0 });
          const photo = await sendPhoto(hash, blob, job.preset, (progress) =>
            patch({
              progress,
              status: progress === 100 ? 'Verifying…' : 'Uploading ' + progress + '%',
            }),
          );
          addPhoto(photo);
          setJobs((all) => all.filter((j) => j.file !== job.file));
        } catch (e) {
          failures++;
          patch({ error: message(e), status: '', preview: undefined });
        } finally {
          if (preview) URL.revokeObjectURL(preview);
        }
      }
      setData(await request<Library>('library'));
      if (failures) setError('Some photos failed. Retry or dismiss them above.');
      else setNotice('Verified photos are in your library.');
    });
  }

  function choose(files: File[]) {
    if (!files.length) return;
    if (files.length > data.batch || files.length + items.length + jobs.length > 10) {
      setError(
        'Choose up to ' +
          Math.max(0, Math.min(data.batch, 10 - items.length - jobs.length)) +
          ' more photos.',
      );
      return;
    }
    const batch = files.map((file) => ({ file, status: 'Waiting', preset }));
    setJobs([...jobs, ...batch]);
    processBatch(batch);
  }

  function save() {
    if (!entry || !saved) return;
    void run(async () => {
      const { revision } = await request<{ revision: string }>('save', {
        id: entry.id,
        revision: saved.revision,
        items,
      });
      setSaved({ ...saved, items, revision });
      setNotice('Saved in Notion. Review the preview before publishing.');
    });
  }

  return (
    <main>
      <header>
        <div>
          <img src="/studio.png" alt="" width="32" height="32" />
          Website Studio
        </div>
        <span className="private">Owner only</span>
      </header>
      <div className="heading">
        <h1>Media manager</h1>
        <div className="storage">
          <span>
            {mb(data.used)} of {mb(data.capacity)} MB used
          </span>
          <progress aria-label="Estimated storage" max={100} value={percent} />
        </div>
      </div>
      {percent >= 80 && (
        <p className="warning">
          Storage is {percent}% full. Review Blob usage before adding photos.
        </p>
      )}
      <div className="workspace">
        <section className="editor">
          <label className="field">
            Notion entry
            <select
              value={entry?.id || ''}
              disabled={busy}
              onChange={(e) => changeDraft(e.target.value)}
            >
              <option value="" disabled>
                Choose a draft…
              </option>
              {[false, true].map((live) => (
                <optgroup key={String(live)} label={live ? 'Published · edit privately' : 'Drafts'}>
                  {drafts
                    .filter((d) => d.published === live)
                    .map((d) => (
                      <option key={d.id} value={d.id}>
                        {label(d)}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          </label>
          {!drafts.length && <p>Create a draft in Notion and reload Studio.</p>}
          {saved && !saved.configured && (
            <p className="warning">
              Add a Text property named Media to this Notion database and reload.
            </p>
          )}
          <div className="presets" aria-label="Compression preset" role="group">
            {(['blog', 'gallery'] as const).map((p) => (
              <button
                key={p}
                disabled={busy}
                aria-pressed={preset === p}
                onClick={() => setPreset(p)}
              >
                {p === 'blog' ? 'Blog' : 'Gallery'}
                <small>{p === 'blog' ? '1600 px · 300–500 KB' : '2400 px · 0.5–1 MB'}</small>
              </button>
            ))}
          </div>
          <input
            ref={picker}
            hidden
            multiple
            type="file"
            aria-label="Photos"
            accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif"
            onChange={(e) => {
              choose(Array.from(e.target.files || []));
              e.target.value = '';
            }}
          />
          <button
            className="upload"
            disabled={busy || items.length + jobs.length >= 10}
            onClick={() => picker.current?.click()}
          >
            <span aria-hidden="true">＋</span> Add photos
          </button>
          <p className="hint">
            Compressed on this device before upload. Up to {data.batch} at once.
          </p>
          {jobs.map((job, i) => (
            <div key={i} className="job">
              {job.preview && <img src={job.preview} alt="" />}
              <div>
                {job.file.name} · {job.status}
                {job.error ? (
                  <p role="alert">{job.error}</p>
                ) : (
                  <progress aria-label="Upload progress" value={job.progress} max={100} />
                )}
              </div>
              {job.error && (
                <>
                  <button disabled={busy} onClick={() => processBatch([job])}>
                    Retry
                  </button>
                  <button
                    disabled={busy}
                    aria-label="Dismiss"
                    onClick={() => {
                      setError('');
                      setJobs(jobs.filter((j) => j !== job));
                    }}
                  >
                    ×
                  </button>
                </>
              )}
            </div>
          ))}
          <h2>
            Selected <span>{items.length} / 10</span>
          </h2>
          {!items.length && <p className="empty">Add photos or select from your library.</p>}
          {items.map((item, index) => (
            <fieldset disabled={busy} className="selected" key={item.hash}>
              <img src={mobileSrc(item.hash)} alt={'Photo ' + (index + 1)} />
              <div>
                <input
                  type="text"
                  maxLength={300}
                  aria-label={'Caption ' + (index + 1)}
                  placeholder="Add a caption…"
                  value={item.caption}
                  onChange={(e) =>
                    edit(items.map((p) => (p === item ? { ...p, caption: e.target.value } : p)))
                  }
                />
                <div className="tools">
                  {entry?.kind === 'article' && (
                    <button
                      aria-pressed={item.cover}
                      onClick={() =>
                        edit(items.map((p) => ({ ...p, cover: p === item && !item.cover })))
                      }
                    >
                      {item.cover ? '✓ Cover' : 'Cover'}
                    </button>
                  )}
                  <button disabled={!index} aria-label="Move up" onClick={() => move(index, -1)}>
                    ↑
                  </button>
                  <button
                    disabled={index === items.length - 1}
                    aria-label="Move down"
                    onClick={() => move(index, 1)}
                  >
                    ↓
                  </button>
                  <button aria-label="Remove photo" onClick={() => toggle(item.hash)}>
                    ×
                  </button>
                </div>
              </div>
            </fieldset>
          ))}
          {entry?.kind === 'article' && items.length > 0 && (
            <p className="hint">
              A selected cover takes priority over Notion’s cover. Other photos follow the text. Use
              [[photo:1]] in its own paragraph to position the first non-cover photo.
            </p>
          )}
        </section>
        <section className="library">
          <div className="row">
            <h2>
              Library <span>{photos.length}</span>
            </h2>
            <button disabled={busy} onClick={() => setManaging(!managing)}>
              {managing ? 'Done' : 'Manage'}
            </button>
          </div>
          {data.interrupted.map((hash) => (
            <button
              key={hash}
              disabled={busy}
              onClick={() =>
                run(async () => {
                  addPhoto(await request<LibraryItem>('confirm', { hash }));
                  setData(await request<Library>('library'));
                })
              }
            >
              Recover interrupted photo · {hash.slice(0, 6)}
            </button>
          ))}
          {managing && <p>Archiving hides photos here. Files and existing posts stay intact.</p>}
          {!photos.length && (
            <p className="empty">
              {archived ? 'No archived photos.' : 'Verified uploads will appear here.'}
            </p>
          )}
          <div className="grid">
            {photos.slice(0, shown).map((photo, index) => {
              const position = items.findIndex((p) => p.hash === photo.hash);
              return (
                <div key={photo.hash}>
                  <button
                    className="tile"
                    disabled={busy}
                    aria-pressed={position >= 0}
                    aria-label={'Library photo ' + (index + 1)}
                    onClick={() => toggle(photo.hash)}
                  >
                    <img loading="lazy" alt="" src={mobileSrc(photo.hash)} />
                    {position >= 0 && <b>{position + 1}</b>}
                  </button>
                  {managing && (
                    <>
                      <small>
                        {photo.width} × {photo.height}
                        <br />
                        {Math.ceil(photo.size / 1000)} KB
                      </small>
                      <button
                        disabled={busy}
                        onClick={() =>
                          run(async () => {
                            await request('archive', { hash: photo.hash, archived: !archived });
                            setData(await request<Library>('library'));
                          })
                        }
                      >
                        {archived ? 'Restore' : 'Archive'}
                      </button>
                    </>
                  )}
                </div>
              );
            })}
          </div>
          {photos.length > shown && <button onClick={() => setShown(shown + 12)}>Show more</button>}
          <button
            className="archive"
            onClick={() => {
              setArchived(!archived);
              setShown(12);
            }}
          >
            {archived ? 'Back to recent photos' : 'View archive'}
          </button>
        </section>
      </div>
      <footer>
        <div>
          {error ? (
            <p role="alert">{error}</p>
          ) : (
            <p role="status">
              {!entry && items.length
                ? 'Choose a Notion entry to save these photos.'
                : notice || (dirty ? 'Unsaved changes' : 'Only the preview can publish changes.')}
            </p>
          )}
          <div className="actions">
            {entry && !dirty && !busy && <a href={'/preview/' + entry.id}>Preview ↗</a>}
            <button
              disabled={
                busy || !dirty || !saved?.configured || items.length > 10 || jobs.length > 0
              }
              onClick={save}
            >
              Save to draft
            </button>
          </div>
        </div>
      </footer>
    </main>
  );
}
