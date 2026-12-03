// Original amounts: RMB ten-thousands, thesis §3.3.2 (PDF file page 17).
const outcomes = {
  2023: { committed: 36930.21, realized: 52551.62 },
  2024: { committed: 34342.46, realized: 65439.99 }
};
const chartMaximum = 700; // RMB million; shared across both years.
const format = (value) => value.toFixed(2);

document.querySelectorAll('[data-year]').forEach((button) => {
  button.addEventListener('click', () => {
    const year = button.dataset.year;
    const { committed, realized } = outcomes[year];
    const committedMillions = committed / 100;
    const realizedMillions = realized / 100;
    const rate = format(realized / committed * 100);
    document.querySelectorAll('[data-year]').forEach((item) => {
      item.setAttribute('aria-pressed', String(item === button));
    });
    document.getElementById('fulfillment-rate').innerHTML = `${rate}<span>%</span>`;
    document.getElementById('year-caption').textContent = `${year} reporting year`;
    document.getElementById('committed-value').textContent = format(committedMillions);
    document.getElementById('realized-value').textContent = format(realizedMillions);
    document.getElementById('committed-bar').style.width = `${committedMillions / chartMaximum * 100}%`;
    document.getElementById('realized-bar').style.width = `${realizedMillions / chartMaximum * 100}%`;
    document.getElementById('surplus').textContent = `RMB ${format(realizedMillions - committedMillions)} million above the committed net profit.`;
    document.getElementById('profit-chart').setAttribute('aria-label', `${year}: committed net profit RMB ${format(committedMillions)} million; realized net profit RMB ${format(realizedMillions)} million; fulfillment ${rate} percent.`);
  });
});

// Navigation enhancement only. Article content is always visible without JavaScript.
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      document.querySelectorAll('.contents nav a').forEach((link) => {
        if (link.hash === `#${entry.target.id}`) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    }
  }, { rootMargin: '-5% 0px -65% 0px', threshold: 0 });
  document.querySelectorAll('.article-section').forEach((section) => observer.observe(section));
}
