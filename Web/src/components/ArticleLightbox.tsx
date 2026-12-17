import { useLayoutEffect, useRef, useState } from 'react';

export interface Photo {
  src: string;
  alt: string;
  caption?: string;
  captionHtml?: string;
  clockwise?: boolean;
}

export function photoLabels(language: string) {
  if (language === 'zh')
    return { open: '查看大图', previous: '上一张', next: '下一张', close: '关闭' };
  if (language === 'fr')
    return { open: 'Agrandir la photo', previous: 'Précédente', next: 'Suivante', close: 'Fermer' };
  return { open: 'Enlarge photo', previous: 'Previous photo', next: 'Next photo', close: 'Close' };
}

export function PhotoCaption({ photo }: { photo: Photo }) {
  if (photo.captionHtml)
    return <figcaption dangerouslySetInnerHTML={{ __html: photo.captionHtml }} />;
  return photo.caption ? <figcaption>{photo.caption}</figcaption> : null;
}

interface LightboxProps {
  photos: Photo[];
  initialIndex: number;
  labels: ReturnType<typeof photoLabels>;
  onDismiss: () => void;
}

export function ArticleLightbox({ photos, initialIndex, labels, onDismiss }: LightboxProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const touch = useRef<{ clientX: number; clientY: number } | null>(null);
  const [index, setIndex] = useState(initialIndex);
  const photo = photos[index];
  const move = (step: number) => setIndex((i) => (i + step + photos.length) % photos.length);

  useLayoutEffect(() => {
    const element = dialog.current!;
    const top = window.scrollY;
    element.showModal();
    return () => {
      element.close();
      if (window.scrollY !== top) window.scrollTo({ top, behavior: 'instant' });
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      className="article-lightbox"
      aria-label={labels.open}
      onCancel={onDismiss}
      onClick={(event) => {
        if (event.target === event.currentTarget) onDismiss();
      }}
      onKeyDown={(event) => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key === 'ArrowLeft') move(-1);
        if (event.key === 'ArrowRight') move(1);
      }}
    >
      <span className="photo-count" aria-live="polite" aria-atomic="true">
        {index + 1} / {photos.length}
      </span>
      <button type="button" className="photo-close" aria-label={labels.close} onClick={onDismiss}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 5l14 14M19 5L5 19" />
        </svg>
      </button>
      <figure>
        <div
          className="photo-frame"
          onClick={onDismiss}
          onTouchStart={(event) => {
            touch.current =
              event.touches.length === 1 && (window.visualViewport?.scale ?? 1) <= 1
                ? event.touches[0]
                : null;
          }}
          onTouchCancel={() => {
            touch.current = null;
          }}
          onTouchEnd={(event) => {
            const start = touch.current;
            touch.current = null;
            if (!start) return;
            const dx = event.changedTouches[0].clientX - start.clientX;
            const dy = event.changedTouches[0].clientY - start.clientY;
            if (Math.abs(dx) > Math.max(48, Math.abs(dy) * 1.5)) move(dx < 0 ? 1 : -1);
          }}
        >
          <img
            src={photo.src}
            alt={photo.alt}
            draggable={false}
            className={photo.clockwise ? 'clockwise' : undefined}
          />
        </div>
        <PhotoCaption photo={photo} />
      </figure>
      {photos.length > 1 && (
        <>
          <button
            type="button"
            className="photo-prev"
            aria-label={labels.previous}
            onClick={() => move(-1)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 4l-8 8 8 8" />
            </svg>
          </button>
          <button
            type="button"
            className="photo-next"
            aria-label={labels.next}
            onClick={() => move(1)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 4l8 8-8 8" />
            </svg>
          </button>
        </>
      )}
    </dialog>
  );
}
