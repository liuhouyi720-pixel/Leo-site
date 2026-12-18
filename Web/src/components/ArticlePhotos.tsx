'use client';

import { responsive } from '@/lib/media';
import { useEffect, useRef, useState } from 'react';
import { ArticleLightbox, PhotoCaption, photoLabels, type Photo } from './ArticleLightbox';

// Use the rendered Markdown as the source for both standalone images and captioned figures.
function collectPhotos(column: HTMLElement, cover: Photo) {
  const seen = new Set([cover.src]);
  const photos = [cover];
  const markers: HTMLElement[] = [];
  const inline: HTMLImageElement[] = [];
  for (const image of column.querySelectorAll('img')) {
    const src = image.getAttribute('src');
    if (!src) continue;
    const figure = image.closest('figure');
    const paragraph = image.closest('p');
    const block = figure ?? (paragraph && !paragraph.textContent.trim() ? paragraph : image);
    if (seen.has(src)) {
      block.dataset.duplicate = '';
      continue;
    }
    seen.add(src);
    inline.push(image);
    block.dataset.illustration = '';
    markers.push(figure ?? paragraph ?? image);
    photos.push({
      src,
      alt: image.alt,
      captionHtml: figure?.querySelector('figcaption')?.innerHTML,
      clockwise: figure?.classList.contains('article-figure--clockwise'),
    });
  }
  return { photos, markers, inline };
}

export function ArticlePhotos({ cover, language }: { cover: Photo; language: string }) {
  const stage = useRef<HTMLDivElement>(null);
  const [photos, setPhotos] = useState([cover]);
  const [split, setSplit] = useState(false);
  const [active, setActive] = useState(0);
  const [viewing, setViewing] = useState<number | null>(null);
  const labels = photoLabels(language);

  useEffect(() => {
    const rail = stage.current!.closest<HTMLElement>('.reader-rail')!;
    const column = rail.parentElement!.querySelector<HTMLElement>('.reading-column')!;
    const collection = collectPhotos(column, cover);
    const { markers } = collection;
    // Single-column layouts keep the original Markdown images in the text.
    const controller = new AbortController();
    const { signal } = controller;
    collection.inline.forEach((image, index) => {
      if (image.closest('a, button')) return;
      image.tabIndex = 0;
      image.setAttribute('role', 'button');
      image.setAttribute('aria-haspopup', 'dialog');
      image.setAttribute('aria-label', [labels.open, image.alt].filter(Boolean).join(' — '));
      const open = () => setViewing(index + 1);
      image.addEventListener('click', open, { signal });
      image.addEventListener(
        'keydown',
        (event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            open();
          }
        },
        { signal },
      );
    });
    let frame = 0;
    let stickyTop = 0;
    let stops: number[] = [];

    function update() {
      frame = 0;
      const distance = stickyTop - column.getBoundingClientRect().top;
      const index = stops.findIndex((stop) => distance < stop);
      setActive(index < 0 ? stops.length : index);
    }

    function measure() {
      const style = getComputedStyle(rail);
      const split = style.position === 'sticky';
      stickyTop = split ? parseFloat(style.top) : 0;
      setPhotos(collection.photos);
      setSplit(split);
      const travel = column.offsetHeight - rail.offsetHeight;
      stops = [];
      if (split && travel > 0) {
        // Reserve time at both ends and between clustered figures, including the end gallery.
        const gap = (travel * 0.75) / collection.photos.length;
        let previous = 0;
        markers.forEach((marker, index) => {
          const desired = marker.offsetTop - rail.offsetHeight * 0.45;
          const latest = travel - gap * (markers.length - index);
          previous = Math.min(latest, Math.max(previous + gap, desired));
          stops.push(previous);
        });
      }
      schedule();
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(column);
    observer.observe(rail);
    window.addEventListener('scroll', schedule, { passive: true });
    return () => {
      controller.abort();
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      cancelAnimationFrame(frame);
    };
  }, [cover, labels.open]);

  return (
    <>
      <div className="article-photos" ref={stage}>
        {(split ? photos : [cover]).map((photo, index) => (
          <figure
            key={photo.src}
            inert={index !== active}
            className={index === active ? 'current' : undefined}
          >
            <button
              type="button"
              className="photo-frame"
              aria-haspopup="dialog"
              aria-label={[labels.open, photo.alt].filter(Boolean).join(' — ')}
              onClick={() => setViewing(index)}
            >
              <img
                {...responsive(photo.src)} src={photo.src}
                alt={photo.alt}
                className={photo.clockwise ? 'clockwise' : undefined}
                fetchPriority={index === 0 ? 'high' : 'auto'}
              />
            </button>
            <PhotoCaption photo={photo} />
          </figure>
        ))}
      </div>
      {viewing !== null && (
        <ArticleLightbox
          photos={photos}
          initialIndex={viewing}
          labels={labels}
          onDismiss={() => setViewing(null)}
        />
      )}
    </>
  );
}
