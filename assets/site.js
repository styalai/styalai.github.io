/* ==========================================================================
   Renders projects + papers from data.js, runs the status bar.
   ========================================================================== */

(() => {
  /* ---------- helpers ---------- */
  function slug(s){
    return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }

  function rng(seed){
    return function(){
      seed |= 0;
      seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- loss curve ---------- */
  function sparkline(seed, W, H){
    const r = rng(seed * 977 + 13);
    const n = 64;
    const min = 1.0, max = 4.6;
    let d = '';
    for (let i = 0; i < n; i++){
      const t = i / (n - 1);
      const y = 4.45 - 3.05 * Math.pow(t, .42) + (r() - .5) * .42 * (1 - t * .7);
      const py = H - ((y - min) / (max - min)) * (H - 6) - 3;
      d += (i ? 'L' : 'M') + (t * W).toFixed(1) + ' ' + py.toFixed(1);
    }
    return '<svg class="p-spark" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true">' +
      '<path d="' + d + ' L' + W + ' ' + H + ' L0 ' + H + ' Z" fill="rgba(255,75,62,.07)"/>' +
      '<path d="' + d + '" fill="none" stroke="#FF4B3E" stroke-width="1" vector-effect="non-scaling-stroke"/>' +
      '</svg>';
  }

  /* ---------- project visual ---------- */
  function visual(v){
    if (!v) return '';
    if (v.type === 'loss'){
      return '<figure class="p-figure">' + sparkline(v.seed, 460, 150) +
        (v.caption ? '<figcaption>' + v.caption + '</figcaption>' : '') + '</figure>';
    }
    if (v.type === 'bench'){
      return '<div class="p-bench">' + v.items.map(i =>
        '<div class="bench-row">' +
          '<span class="bench-l">' + i.l + '</span>' +
          '<span class="bench-t"><span class="b-fill" style="--w:' + i.v + '%"></span></span>' +
          '<span class="bench-v">' + i.v.toFixed(1) + '</span>' +
        '</div>').join('') +
        (v.caption ? '<p class="p-cap">' + v.caption + '</p>' : '') +
        '</div>';
    }
    return '';
  }

  /* ---------- projects ---------- */
  const list = document.getElementById('projects');
  if (list && typeof PROJECTS !== 'undefined'){
    list.innerHTML = PROJECTS.map((p, i) => {
      const n = String(i + 1).padStart(2, '0');
      const links = p.links.map(l =>
        '<a href="' + l.href + '"' + (l.href.startsWith('http') ? ' target="_blank" rel="noopener"' : '') + '>' +
        l.label + '</a>').join('');
      const details = p.details && p.details.length
        ? '<ul class="p-details">' + p.details.map(d => '<li>' + d + '</li>').join('') + '</ul>'
        : '';
      const metrics = p.metrics && p.metrics.length
        ? '<dl class="p-metrics">' + p.metrics.map(m =>
            '<div><dt>' + m.l + '</dt><dd>' + m.v + '</dd></div>').join('') + '</dl>'
        : '';

      return `
        <article class="project" id="${slug(p.title)}">
          <header class="p-head">
            <span class="p-num">${n}</span>
            <h3>${p.title}</h3>
            <span class="p-year">${p.year || ''}</span>
          </header>
          <div class="p-body">
            <div class="p-main">
              <p class="p-desc">${p.desc}</p>
              ${details}
              <div class="p-tags">${p.tags.map(t => '<span class="tag">' + t + '</span>').join('')}</div>
              <div class="p-links">${links}</div>
            </div>
            <aside class="p-side">
              ${metrics}
              ${visual(p.visual)}
            </aside>
          </div>
        </article>`;
    }).join('');

    // reveal each project as it enters: bars grow from zero
    if ('IntersectionObserver' in window){
      const io = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (!e.isIntersecting) return;
          e.target.classList.add('in');
          io.unobserve(e.target);
        });
      }, { threshold: .18 });
      list.querySelectorAll('.project').forEach(el => io.observe(el));
    } else {
      list.querySelectorAll('.project').forEach(el => el.classList.add('in'));
    }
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
    if (count) count.textContent = PAPERS.length + ' selected';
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
    });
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
