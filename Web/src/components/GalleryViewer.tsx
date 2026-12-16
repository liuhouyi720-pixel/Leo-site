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
    [photos]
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
      <section className="container photo-gallery-wrap">
        <h1 className="sr-only">Photo Gallery</h1>
        <div id="photo-gallery" className="photo-gallery" aria-live="polite">
          {photos.length === 0 ? (
            <p className="gallery-message">No photos available.</p>
          ) : (
            photos.map((photo, index) => (
              <button
                key={`${photo.src}-${index}`}
                type="button"
                className={`gallery-card${photo.wide ? ' gallery-card-wide' : ''}`}
                aria-haspopup="dialog"
                aria-label={`View photo: ${photo.title}`}
                onClick={() => openPhoto(index)}
              >
                <span className="gallery-card-inner">
                  <img
                    className="gallery-face"
                    src={photo.src}
                    alt={photo.alt || photo.title}
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="gallery-face gallery-face-back" aria-hidden="true">
                    <strong>{photo.title}</strong>
                    <span>{photo.caption || ''}</span>
                  </span>
                </span>
              </button>
            ))
          )}
        </div>
      </section>

      <dialog
        ref={dialogRef}
        id="photo-viewer"
        className="photo-viewer"
        aria-labelledby="viewer-title"
        aria-describedby="viewer-caption"
      >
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
              onTouchMove={(event) => {
                const start = touchStartRef.current;
                if (!start || !event.cancelable) return;
                const dx = event.touches[0].clientX - start.x;
                const dy = event.touches[0].clientY - start.y;
                if (Math.abs(dx) > Math.abs(dy)) event.preventDefault();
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
          <button
            type="button"
            className="viewer-control viewer-close"
            aria-label="Close viewer"
            autoFocus
            onClick={() => dialogRef.current?.close()}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M6 6l12 12M6 18L18 6" />
            </svg>
          </button>
          <button
            type="button"
            className="viewer-control viewer-prev"
            aria-label="Previous photo"
            hidden={!hasMultiple}
            onClick={() => showPhoto(currentIndex - 1)}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M14 5l-7 7 7 7" />
            </svg>
          </button>
          <button
            ref={nextBtnRef}
            type="button"
            className="viewer-control viewer-next"
            aria-label="Next photo"
            hidden={!hasMultiple}
            onClick={() => showPhoto(currentIndex + 1)}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M10 5l7 7-7 7" />
            </svg>
          </button>
          <span id="viewer-count">
            {photos.length > 0 ? `${currentIndex + 1} / ${photos.length}` : ''}
          </span>
        </div>
        <div className="viewer-details" aria-live="polite" aria-atomic="true">
          <h2 id="viewer-title">{currentPhoto?.title || ''}</h2>
          <p id="viewer-caption">{currentPhoto?.caption || ''}</p>
          {currentPhoto?.source ? (
            <Link
              ref={sourceLinkRef}
              id="viewer-source"
              href={currentPhoto.source.href}
              onClick={() => dialogRef.current?.close()}
            >
              <span>{currentPhoto.source.label}</span>
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M5 12h14m-6-6 6 6-6 6" />
              </svg>
            </Link>
          ) : (
            <a ref={sourceLinkRef} id="viewer-source" hidden>
              <span />
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M5 12h14m-6-6 6 6-6 6" />
              </svg>
            </a>
          )}
        </div>
      </dialog>
    </>
  );
}
