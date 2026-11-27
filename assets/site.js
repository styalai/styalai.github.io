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
  function arch(blocks){
    const w = 460, bh = 34, gap = 16;
    const h = blocks.length * bh + (blocks.length - 1) * gap;
    let s = '<svg class="p-arch" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true">';
    blocks.forEach((b, k) => {
      const y = k * (bh + gap);
      s += '<rect x="126" y="' + y + '" width="208" height="' + bh + '" fill="rgba(226,231,240,.03)" stroke="rgba(226,231,240,.18)"/>';
      s += '<text x="230" y="' + (y + bh / 2 + 3.4) + '" text-anchor="middle" fill="rgba(226,231,240,.55)" font-size="9.5" font-family="ui-monospace, monospace" letter-spacing="1.4">' + String(b).toUpperCase() + '</text>';
      if (k < blocks.length - 1){
        s += '<line x1="230" y1="' + (y + bh) + '" x2="230" y2="' + (y + bh + gap - 5) + '" stroke="rgba(226,231,240,.16)"/>';
        s += '<path d="M226 ' + (y + bh + gap - 6) + ' L230 ' + (y + bh + gap - 1) + ' L234 ' + (y + bh + gap - 6) + '" fill="none" stroke="rgba(226,231,240,.16)"/>';
      }
    });
    return s + '</svg>';
  }

  function visual(v){
    if (!v) return '';
    if (v.type === 'image'){
      return '<figure class="p-figure"><img class="p-img" src="' + v.src + '" alt="' + (v.caption || '') + '" loading="lazy">' +
        (v.caption ? '<figcaption>' + v.caption + '</figcaption>' : '') + '</figure>';
    }
    if (v.type === 'loss'){
      return '<figure class="p-figure">' + sparkline(v.seed, 460, 150) +
        (v.caption ? '<figcaption>' + v.caption + '</figcaption>' : '') + '</figure>';
    }
    if (v.type === 'arch'){
      return '<figure class="p-figure">' + arch(v.blocks) +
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

  /* ---------- scroll-driven deck ----------
     One project is pinned in the viewport; scrolling dissolves it into the next
     through a short blackout, so the two never overlap. Disabled on small or
     short screens and under prefers-reduced-motion, where normal flow is used. */
  (function deck(){
    const deck = document.getElementById('deck');
    const host = document.getElementById('projects');
    if (!deck || !host) return;

    const items = Array.from(host.querySelectorAll('.project'));
    if (items.length < 2) return;

    const mqReduce = matchMedia('(prefers-reduced-motion: reduce)');
    let on = false;
    let raf = 0;

    function update(){
      if (!on) return;
      const n = items.length;
      const vh = innerHeight;
      const start = deck.getBoundingClientRect().top + scrollY;
      const range = deck.offsetHeight - vh;
      const raw = range > 0 ? (scrollY - start) / range : 0;
      let p = Math.min(1, Math.max(0, raw));

      const f = p * n;
      let i = Math.min(n - 1, Math.floor(f));
      let frac = Math.min(1, f - i);

      const ops = [];

      items.forEach((el, k) => {
        let o = 0, ty = 0;
        if (k === i){
          if (i === n - 1){
            o = 1;                       // last project holds
          } else {
            const t = Math.max(0, Math.min(1, (frac - .62) / .20));
            o = 1 - t;
            ty = -t * 18;
          }
        } else if (k === i + 1){
          // arrive from just below, after the beat of empty background
          const t = Math.max(0, Math.min(1, (frac - .82) / .18));
          o = t;
          ty = (1 - t) * 18;
        }
        ops[k] = o;
        el.style.opacity = o.toFixed(3);
        el.style.transform = 'translateY(' + ty.toFixed(1) + 'px)';
        el.style.pointerEvents = o > .55 ? 'auto' : 'none';
        el.inert = o < .5;
        if (o > .55) el.classList.add('in');
      });

      // the backdrop follows the same opacities
      window.__deckState = { on: true, i, frac, raw, o: ops };
      window.dispatchEvent(new Event('deckstate'));

      const st = document.getElementById('statusSection');
      if (st) st.textContent = 'work · ' + String(i + 1).padStart(2, '0') + '/' + String(n).padStart(2, '0');
    }

    function layout(){
      const want = innerWidth > 900 && innerHeight > 700 && !mqReduce.matches;
      if (want && !on){
        on = true;
        deck.classList.add('is-deck');
        deck.style.height = 'calc(100vh + ' + (items.length * 78) + 'vh)';
      } else if (!want && on){
        on = false;
        deck.classList.remove('is-deck');
        deck.style.height = '';
        items.forEach(el => {
          el.style.opacity = '';
          el.style.transform = '';
          el.style.pointerEvents = '';
          el.inert = false;
        });
        window.__deckState = { on: false, o: [] };
        window.dispatchEvent(new Event('deckstate'));
      }
      update();
    }

    addEventListener('scroll', () => {
      if (raf) return;
      raf = requestAnimationFrame(() => { raf = 0; update(); });
    }, { passive: true });

    addEventListener('resize', layout);
    if (mqReduce.addEventListener) mqReduce.addEventListener('change', layout);
    layout();
  })();

  /* ---------- header state ---------- */
  const topbar = document.querySelector('.top');
  if (topbar){
    let on = false;
    const setTop = () => {
      const want = scrollY > 40;
      if (want !== on){ on = want; topbar.classList.toggle('scrolled', want); }
    };
    addEventListener('scroll', setTop, { passive: true });
    setTop();
  }

  /* ---------- year ---------- */
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
