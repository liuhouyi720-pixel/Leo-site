(() => {
  const grid = document.getElementById('writing-grid');
  const more = document.getElementById('view-more-btn');
  let articles = [], shown = 0;
  const dateFormat = new Intl.DateTimeFormat('en-US', {month: 'short', day: 'numeric', year: 'numeric'});

  function node(tag, text, className) {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (className) el.className = className;
    return el;
  }

  function card(item) {
    const article = node('article', '', 'writing-card');
    const link = node('a');
    link.href = 'essays/' + encodeURIComponent(item.id) + '/';
    const image = node('img');
    image.src = item.thumbnail || item.imageUrl;
    image.alt = item.imageAlt || '';
    image.loading = 'lazy';
    image.decoding = 'async';
    if (item.imageOrientation === 'portrait' || item.id.includes('switzerland')) image.style.objectPosition = '50% 20%';
    const title = node(grid.dataset.heading, item.title);
    link.append(image, node('span', item.category, 'writing-category'), title);
    const date = node('time', dateFormat.format(new Date(item.date + 'T00:00:00')));
    date.dateTime = item.date;
    const meta = node('p', '', 'writing-meta');
    meta.append(date, ' / ' + item.readMinutes + ' min read');
    article.append(link, meta, node('p', item.summary, 'writing-excerpt'));
    return article;
  }

  function show(count) {
    const next = articles.slice(shown, shown + count).map(card);
    grid.append(...next);
    shown += next.length;
    if (more) more.hidden = shown >= articles.length;
    return next[0];
  }

  more?.addEventListener('click', () => show(8)?.querySelector('a').focus());
  (async () => {
    try {
      const response = await fetch('perspectives/articles.json');
      if (!response.ok) throw new Error('Cannot load writing');
      articles = (await response.json()).sort((a, b) => b.date.localeCompare(a.date));
      show(4);
    } catch {
      grid.textContent = 'The essays could not be loaded. Please refresh to try again.';
    }
  })();
})();
