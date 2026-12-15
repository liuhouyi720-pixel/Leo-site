const links = [...document.querySelectorAll('.contents a')];
const chapters = links.map(link => document.querySelector(link.hash));
let current;

function markChapter() {
  const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const chapter = atEnd ? chapters.length - 1
    : chapters.findLastIndex(section => section.getBoundingClientRect().top <= window.innerHeight * .3);
  const next = links[Math.max(0, chapter)];
  if (next === current) return;
  current?.removeAttribute('aria-current');
  next.setAttribute('aria-current', 'location');
  current = next;
}

window.addEventListener('scroll', markChapter, { passive: true });
window.addEventListener('resize', markChapter);
markChapter();
