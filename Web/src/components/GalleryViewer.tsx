'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type { GalleryPhoto } from '@/lib/types';

interface GalleryViewerProps {
  photos: GalleryPhoto[];
}

export function GalleryViewer({ photos }: GalleryViewerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const nextBtnRef = useRef<HTMLButtonElement>(null);
  const sourceLinkRef = useRef<HTMLAnchorElement>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const showPhoto = useCallback(
    (index: number) => {
      if (photos.length === 0) return;
      const nextIdx = (index + photos.length) % photos.length;
      if (!photos[nextIdx]?.source && document.activeElement === sourceLinkRef.current) {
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
      <section id="photo-gallery" className="photo-gallery">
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
            <img src={photo.src} alt={photo.alt || photo.title} loading="lazy" decoding="async" />
            <span>{photo.title}</span>
          </button>
        ))}
      </section>
      <dialog
        ref={dialogRef}
        id="photo-viewer"
        aria-labelledby="viewer-title"
        aria-describedby="viewer-caption"
      >
        <div className="viewer-head">
          <span>
            {currentIndex + 1} / {photos.length}
          </span>
          <h2 id="viewer-title">{currentPhoto?.title}</h2>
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
              src={currentPhoto.src}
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
          <p id="viewer-caption">{currentPhoto?.caption}</p>
          {currentPhoto?.source && (
            <Link
              ref={sourceLinkRef}
              href={currentPhoto.source.href}
              onClick={() => dialogRef.current?.close()}
            >
              Read: {currentPhoto.source.label} →
            </Link>
          )}
        </div>
      </dialog>
    </>
  );
}
