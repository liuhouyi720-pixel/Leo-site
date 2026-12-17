'use client';

import { useEffect, useRef } from 'react';

export function Showcase({ children, grid }: { children: React.ReactNode; grid: boolean }) {
  const stage = useRef<HTMLElement>(null);
  useEffect(() => {
    const root = stage.current!;
    if (grid) return;
    const cards = Array.from(root.querySelectorAll('button'));
    const viewer = root.parentElement?.querySelector('dialog');
    const desktop = matchMedia(
      '(min-width: 1000px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)',
    );
    if (!cards.length) return;
    // Keep a readable gap between cards even as the collection grows.
    const slots = Math.min(9, cards.length);
    let offset = slots * 0.43;
    let speed = 0;
    let frame = 0;
    let last = 0;
    let drag: { x: number; y: number; offset: number } | undefined;
    let dragged = false;

    function draw() {
      cards.forEach((card, index) => {
        // Wrap outside the viewport. Quadratic spacing compresses the distant end.
        const position = (index + offset) % cards.length;
        const depth = (position < 0 ? position + cards.length : position) / slots;
        if (depth >= 1) {
          card.style.transform = 'translateX(120vw)';
          return;
        }
        const x = -37 + 185 * depth - 46 * depth * depth;
        const y = 45 - 0.37 * x;
        const scale = 1.18 - depth * 0.68;
        card.style.transform = `translate(${x}vw, ${y}dvh) perspective(1400px) scale(${scale}) rotateY(-10deg) skewY(${26 - 16 * depth}deg) skewX(${10 * depth - 5}deg)`;
        card.style.zIndex = String(Math.round(100 * (1 - depth)));
      });
    }
    function animate(now: number) {
      const elapsed = Math.min(40, now - last);
      last = now;
      const paused = root.querySelector('button:hover, button:focus-visible');
      if (!drag && !viewer?.open && (!paused || Math.abs(speed) > 0.00001)) {
        if (!paused) offset -= elapsed * 0.000075;
        offset += speed * elapsed;
        speed *= Math.exp(-elapsed / 165);
        draw();
      }
      frame = requestAnimationFrame(animate);
    }
    function changeMode() {
      cancelAnimationFrame(frame);
      root.scrollLeft = 0;
      if (desktop.matches) {
        draw();
        frame = requestAnimationFrame(animate);
      } else {
        cards.forEach((card) => card.removeAttribute('style'));
      }
    }
    function wheel(event: WheelEvent) {
      if (!desktop.matches || event.ctrlKey) return;
      event.preventDefault();
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      speed = Math.max(-0.014, Math.min(0.014, speed - delta * 0.000027));
    }
    function start(event: PointerEvent) {
      dragged = false;
      if (!desktop.matches || event.button !== 0) return;
      speed = 0;
      drag = { x: event.clientX, y: event.clientY, offset };
    }
    function move(event: PointerEvent) {
      if (!drag) return;
      const distance = event.clientX - drag.x - (event.clientY - drag.y) * 0.5;
      if (!dragged && Math.abs(distance) < 5) return;
      if (!dragged) {
        dragged = true;
        root.setPointerCapture(event.pointerId);
        root.classList.add('dragging');
      }
      offset = drag.offset + distance / (innerWidth * 0.17);
      draw();
    }
    function stop() {
      drag = undefined;
      root.classList.remove('dragging');
    }
    function click(event: MouseEvent) {
      if (dragged && event.detail) {
        event.preventDefault();
        event.stopPropagation();
      }
      dragged = false;
    }
    function focus(event: FocusEvent) {
      const card = event.target as HTMLButtonElement;
      if (!desktop.matches || !card.matches(':focus-visible')) return;
      speed = 0;
      offset = slots * 0.46 - cards.indexOf(card);
      draw();
    }

    changeMode();
    desktop.addEventListener('change', changeMode);
    root.addEventListener('wheel', wheel, { passive: false });
    root.addEventListener('pointerdown', start);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
    root.addEventListener('click', click, true);
    root.addEventListener('focusin', focus);
    return () => {
      cancelAnimationFrame(frame);
      cards.forEach((card) => card.removeAttribute('style'));
      root.classList.remove('dragging');
      desktop.removeEventListener('change', changeMode);
      root.removeEventListener('wheel', wheel);
      root.removeEventListener('pointerdown', start);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
      root.removeEventListener('click', click, true);
      root.removeEventListener('focusin', focus);
    };
  }, [grid]);
  return (
    <section
      id="photo-gallery"
      className={grid ? 'photo-gallery' : 'showcase'}
      aria-label="Photographs"
      ref={stage}
    >
      {children}
    </section>
  );
}
