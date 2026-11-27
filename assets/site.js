/* ==========================================================================
   Renders projects + papers from data.js, runs the status bar.
   ========================================================================== */

(() => {
  /* ---------- loss sparkline ---------- */
  function rng(seed){
    return function(){
      seed |= 0;
      seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function sparkline(seed){
    const r = rng(seed * 977 + 13);
    const n = 46;
    const min = 1.0, max = 4.6, W = 100, H = 38;
    let d = '';
    for (let i = 0; i < n; i++){
      const t = i / (n - 1);
      const y = 4.45 - 3.05 * Math.pow(t, .42) + (r() - .5) * .42 * (1 - t * .7);
      const py = H - ((y - min) / (max - min)) * (H - 4) - 2;
      d += (i ? 'L' : 'M') + (t * W).toFixed(1) + ' ' + py.toFixed(1);
    }
    return '<svg class="spark" viewBox="0 0 100 38" preserveAspectRatio="none" aria-hidden="true">' +
      '<path d="' + d + ' L100 38 L0 38 Z" fill="rgba(255,75,62,.07)"/>' +
      '<path d="' + d + '" fill="none" stroke="#FF4B3E" stroke-width="1" vector-effect="non-scaling-stroke"/>' +
      '</svg>';
  }

  /* ---------- projects ---------- */
  const rows = document.getElementById('rows');
  if (rows && typeof PROJECTS !== 'undefined'){
    rows.innerHTML = PROJECTS.map((p, i) => {
      const n = String(i + 1).padStart(2, '0');
      const links = p.links.map(l =>
        '<a href="' + l.href + '"' + (l.href.startsWith('http') ? ' target="_blank" rel="noopener"' : '') + '>' +
        l.label + '</a>'
      ).join('');
      return `
        <article class="row">
          <span class="row-idx">${n}</span>
          <div>
            <div class="row-title">${p.title}</div>
            <p class="row-desc">${p.desc}</p>
            <div class="row-tags">${p.tags.map(t => '<span class="tag">' + t + '</span>').join('')}</div>
            <div class="row-links">${links}</div>
          </div>
          <div class="row-metrics">${p.metrics.map(m => '<span>' + m + '</span>').join('')}</div>
          ${p.spark === undefined ? '' : sparkline(p.spark)}
        </article>`;
    }).join('');
  }

  /* ---------- papers ---------- */
  const paperList = document.getElementById('papers-list');
  if (paperList && typeof PAPERS !== 'undefined'){
    paperList.innerHTML = PAPERS.map((p, i) => {
      const n = 'P.' + String(i + 1).padStart(2, '0');
      const cta = /pdf/i.test(p.kind) ? 'PDF ↗' : 'Read ↗';
      const ext = p.href.startsWith('http') ? ' target="_blank" rel="noopener"' : '';
      return `
        <a class="paper" href="${p.href}"${ext}>
          <span class="row-idx">${n}</span>
          <div>
            <h3>${p.title}</h3>
            <p>${p.note}</p>
          </div>
          <span class="kind">${cta}</span>
        </a>`;
    }).join('');
    const count = document.querySelector('[data-count="papers"]');
    if (count) count.textContent = PAPERS.length + (PAPERS.length === 1 ? ' entry' : ' entries');
  }

  /* ---------- counts ---------- */
  if (typeof PROJECTS !== 'undefined'){
    document.querySelectorAll('[data-count="projects"]').forEach(el => {
      el.textContent = PROJECTS.length;
    });
  }
  if (typeof PAPERS !== 'undefined'){
    document.querySelectorAll('[data-count="articles"]').forEach(el => {
      el.textContent = PAPERS.length;
    });
  }

  /* ---------- status bar ---------- */
  const clock = document.getElementById('clock');
  function tick(){
    if (!clock) return;
    clock.textContent = new Date().toLocaleTimeString('en-GB', {
      hour12: false,
      timeZone: 'Europe/Paris'
    }) + ' · Paris';
  }
  tick();
  setInterval(tick, 1000);

  const statusSection = document.getElementById('statusSection');
  const sections = [
    ['hero', document.querySelector('.hero')],
    ['work', document.getElementById('work')],
    ['papers', document.getElementById('papers')],
    ['contact', document.querySelector('footer')]
  ].filter(s => s[1]);

  if (statusSection && 'IntersectionObserver' in window){
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const found = sections.find(s => s[1] === e.target);
        if (found) statusSection.textContent = found[0];
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    sections.forEach(s => io.observe(s[1]));
  }

  /* ---------- year ---------- */
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
