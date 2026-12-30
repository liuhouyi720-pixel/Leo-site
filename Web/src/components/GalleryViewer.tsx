'use client';

import variants from '@/content/gallery-variants.json';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Showcase } from './Showcase';
import introductions from '@/content/gallery-intros.json';
import type { GalleryPhoto, GallerySource } from '@/lib/types';

const summaries: Record<string, string> = introductions;
const assets: Record<string, { preview: string; full?: string }> = variants;

function previewSrc(src: string) {
  if (src.startsWith('/media/')) return src + '?size=640';
  return assets[src]?.preview ?? src;
}

function PhotoSource({
  source,
  title,
  onNavigate,
}: {
  source: GallerySource;
  title: string;
  onNavigate: () => void;
}) {
  const path = source.href.split(/[?#]/)[0];
  const summary = summaries[path] || source.summary;
  const isProject = path.startsWith('/projects');
  const isArticle = path.startsWith('/article/');
  if (!isArticle && !isProject)
    return (
      <Link className="source-link" href={source.href} prefetch={false} onClick={onNavigate}>
        {source.label} →
      </Link>
    );
  return (
    <section className="photo-source">
      {title !== source.label && <h3>{source.label}</h3>}
      {summary && <p>{summary}</p>}
      <Link
        className="source-link"
        href={source.href}
        prefetch={false}
        aria-label={`${isProject ? 'View project' : 'Read article'} — ${source.label}`}
        onClick={onNavigate}
      >
        {isProject ? 'View project' : 'Read article'} →
      </Link>
    </section>
  );
}

interface GalleryViewerProps {
  photos: GalleryPhoto[];
}

export function GalleryViewer({ photos }: GalleryViewerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const nextBtnRef = useRef<HTMLButtonElement>(null);
  const [grid, setGrid] = useState(photos.length < 3);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  // A hidden dialog still downloads its images. Mount only the selected photo.
  const [currentIndex, setCurrentIndex] = useState(-1);

  const showPhoto = useCallback(
    (index: number) => {
      if (photos.length === 0) return;
      const nextIdx = (index + photos.length) % photos.length;
      if (!photos[nextIdx]?.sources?.length && document.activeElement?.matches('.source-link')) {
        nextBtnRef.current?.focus();
      }
      setCurrentIndex(nextIdx);
    },
    [photos],
  );

  const openPhoto = (index: number) => {
    showPhoto(index);
    dialogRef.current?.showModal();
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === 'ArrowLeft') showPhoto(currentIndex - 1);
      if (event.key === 'ArrowRight') showPhoto(currentIndex + 1);
    };

    dialog.addEventListener('keydown', handleKeyDown);
    return () => dialog.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, showPhoto]);

  const currentPhoto = photos[currentIndex];
  const hasMultiple = photos.length >= 2;

  return (
    <>
      <header className="gallery-heading">
        <h1>Gallery</h1>
        <p>Frames from campuses, cities, and the road.</p>
        <div role="group" aria-label="Gallery layout">
          <button aria-pressed={!grid} onClick={() => setGrid(false)}>
            Stack
          </button>
          <button aria-pressed={grid} onClick={() => setGrid(true)}>
            Grid
          </button>
        </div>
      </header>
      <Showcase grid={grid}>
        {photos.length === 0 && <p>No photos available.</p>}
        {photos.map((photo, index) => (
          <button
            key={photo.src}
            type="button"
            className={photo.wide ? 'gallery-card wide' : 'gallery-card'}
            aria-haspopup="dialog"
            aria-label={'View photo: ' + photo.title}
            onClick={() => openPhoto(index)}
          >
            <img
              className={photo.clockwise ? 'clockwise' : undefined}
              draggable={false}
              src={previewSrc(photo.src)}
              alt={photo.alt || photo.title}
              loading="lazy"
              decoding="async"
            />
            <span>{photo.title}</span>
          </button>
        ))}
      </Showcase>
      <dialog
        ref={dialogRef}
        id="photo-viewer"
        onClose={() => setCurrentIndex(-1)}
        aria-labelledby="viewer-title"
        aria-describedby="viewer-caption"
      >
        <div className="viewer-head">
          <span>
            {currentIndex + 1} / {photos.length}
          </span>
          <button hidden={!hasMultiple} onClick={() => showPhoto(currentIndex - 1)}>
            Previous
          </button>
          <button
            hidden={!hasMultiple}
            ref={nextBtnRef}
            onClick={() => showPhoto(currentIndex + 1)}
          >
            Next
          </button>
          <button onClick={() => dialogRef.current?.close()}>Close</button>
        </div>
        <div className="viewer-stage">
          {currentPhoto && (
            <img
              id="viewer-image"
              className={currentPhoto.clockwise ? 'clockwise' : undefined}
              src={assets[currentPhoto.src]?.full ?? currentPhoto.src}
              alt={currentPhoto.alt || currentPhoto.title}
              onTouchStart={(event) => {
                touchStartRef.current =
                  event.touches.length === 1 && !((window.visualViewport?.scale ?? 1) > 1)
                    ? { x: event.touches[0].clientX, y: event.touches[0].clientY }
                    : null;
              }}
              onTouchCancel={() => {
                touchStartRef.current = null;
              }}
              onTouchEnd={(event) => {
                const start = touchStartRef.current;
                if (!start) return;
                const dx = event.changedTouches[0].clientX - start.x;
                const dy = event.changedTouches[0].clientY - start.y;
                if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
                  showPhoto(currentIndex + (dx < 0 ? 1 : -1));
                }
                touchStartRef.current = null;
              }}
            />
          )}
        </div>
        <div className="viewer-details" aria-live="polite">
          <h2 id="viewer-title">{currentPhoto?.title}</h2>
          <p id="viewer-caption">{currentPhoto?.caption}</p>
          {currentPhoto?.sources?.map((source) => (
            <PhotoSource
              key={source.href}
              source={source}
              title={currentPhoto.title}
              onNavigate={() => dialogRef.current?.close()}
            />
          ))}
        </div>
      </dialog>
    </>
  );
}
