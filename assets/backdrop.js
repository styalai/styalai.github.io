/* ==========================================================================
   Backdrop
   A large, faint figure behind the deck — one per project — crossfaded with
   the same timing as the project slides. Canvas 2D, no dependencies.
   ========================================================================== */

(() => {
  const canvas = document.getElementById('backdrop');
  if (!canvas || typeof PROJECTS === 'undefined') return;

  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, DPR = 1;

  const MONO = 'ui-monospace, "SF Mono", Menlo, monospace';

  // what to draw behind each project
  const SPECS = PROJECTS.map(p => p.backdrop || null);

  function resize(){
    DPR = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth;
    H = innerHeight;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    draw();
  }
  addEventListener('resize', resize);

  /* ---------- helpers ---------- */
  function rng(seed){
    return function(){
      seed |= 0;
      seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function rr(x, y, w, h, r){
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  const white = a => 'rgba(226,231,240,' + a + ')';
  const red = a => 'rgba(255,75,62,' + a + ')';

  /* ---------- figures ---------- */
  function drawCurve(sp){
    const r = rng((sp.seed || 0) * 977 + 13);
    const n = 96;
    const top = H * .54;
    const bottom = H * .93;
    const pts = [];

    for (let i = 0; i < n; i++){
      const t = i / (n - 1);
      const y = .92 - .74 * Math.pow(t, .42) + (r() - .5) * .05 * (1 - t * .7);
      pts.push([t * W, top + y * (bottom - top)]);
    }

    // grid
    ctx.strokeStyle = white(.02);
    ctx.lineWidth = 1;
    for (let k = 0; k <= 2; k++){
      const y = top + (k / 2) * (bottom - top);
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    // area
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < n; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.lineTo(W, bottom); ctx.lineTo(0, bottom); ctx.closePath();
    ctx.fillStyle = red(.02);
    ctx.fill();

    // line
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < n; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.strokeStyle = red(.30);
    ctx.lineWidth = 1.5;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }

  function drawBars(sp){
    const items = sp.items || [];
    if (!items.length) return;
    const base = H * .88;
    const maxH = H * .54;
    const n = items.length;
    const slot = W / n;
    const bw = Math.min(96, slot * .46);

    for (let k = 0; k < n; k++){
      const it = items[k];
      const h = (it.v / 100) * maxH;
      const x = slot * k + (slot - bw) / 2;
      ctx.fillStyle = red(.030);
      ctx.fillRect(x, base - h, bw, h);
      ctx.fillStyle = red(.12);
      ctx.fillRect(x, base - h, bw, 2);

      ctx.font = '10px ' + MONO;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillStyle = white(.09);
      ctx.fillText(it.l.toUpperCase(), x + bw / 2, base + 14);
    }

    ctx.fillStyle = white(.06);
    ctx.fillRect(0, base, W, 1);
  }

  function drawArch(sp){
    const blocks = sp.blocks || [];
    if (!blocks.length) return;

    const bw = Math.min(300, W * .21);
    const bh = 68;
    const gap = 54;
    const total = blocks.length * bh + (blocks.length - 1) * gap;
    const cx = W * .72;
    let y = H / 2 - total / 2;

    for (let k = 0; k < blocks.length; k++){
      rr(cx - bw / 2, y, bw, bh, 3);
      ctx.fillStyle = white(.014);
      ctx.fill();
      ctx.strokeStyle = white(.08);
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.font = '10.5px ' + MONO;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = white(.20);
      ctx.fillText(String(blocks[k]).toUpperCase(), cx, y + bh / 2);

      if (k < blocks.length - 1){
        const y1 = y + bh, y2 = y + bh + gap;
        ctx.strokeStyle = white(.07);
        ctx.beginPath();
        ctx.moveTo(cx, y1);
        ctx.lineTo(cx, y2 - 6);
        ctx.stroke();
        // arrow head
        ctx.beginPath();
        ctx.moveTo(cx - 4, y2 - 8);
        ctx.lineTo(cx, y2 - 2);
        ctx.lineTo(cx + 4, y2 - 8);
        ctx.stroke();
      }
      y += bh + gap;
    }

    // side ticks, like a diagram axis
    ctx.strokeStyle = white(.07);
    for (let k = 0; k < blocks.length; k++){
      const ty = H / 2 - total / 2 + k * (bh + gap) + bh / 2;
      ctx.beginPath();
      ctx.moveTo(cx - bw / 2 - 18, ty);
      ctx.lineTo(cx - bw / 2 - 6, ty);
      ctx.stroke();
    }
  }

  function drawBoxes(){
    const r = rng(7);
    for (let i = 0; i < 11; i++){
      const w = 140 + r() * 260;
      const h = 100 + r() * 190;
      const x = W * .34 + r() * (W * .62 - w);
      const y = H * .18 + r() * (H * .66 - h);
      const t = 12;

      ctx.fillStyle = red(.012);
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = red(.24);
      ctx.lineWidth = 1;
      ctx.beginPath();
      // corner ticks only
      ctx.moveTo(x, y + t); ctx.lineTo(x, y); ctx.lineTo(x + t, y);
      ctx.moveTo(x + w - t, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + t);
      ctx.moveTo(x + w, y + h - t); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w - t, y + h);
      ctx.moveTo(x + t, y + h); ctx.lineTo(x, y + h); ctx.lineTo(x, y + h - t);
      ctx.stroke();
    }
  }

  function drawField(){
    const r = rng(21);
    const rows = 14;
    const top = H * .22;
    const step = (H * .62) / rows;
    ctx.fillStyle = white(.045);
    for (let i = 0; i < rows; i++){
      let x = W * .42;
      const y = top + i * step;
      const end = W * (.62 + r() * .32);
      while (x < end){
        const w = 8 + r() * 46;
        ctx.fillRect(x, y, w, 5);
        x += w + 8 + r() * 14;
      }
    }
  }

  function drawSpec(sp){
    if (!sp) return;
    if (sp.type === 'curve') drawCurve(sp);
    else if (sp.type === 'bars') drawBars(sp);
    else if (sp.type === 'arch') drawArch(sp);
    else if (sp.type === 'boxes') drawBoxes(sp);
    else if (sp.type === 'field') drawField();
  }

  /* ---------- frame ---------- */
  function draw(){
    ctx.clearRect(0, 0, W, H);
    const st = window.__deckState;
    if (!st || !st.on || !st.o) return;

    const raw = st.raw;
    const master = Math.max(0, Math.min(1, raw / .06)) *
                   Math.max(0, Math.min(1, (1.12 - raw) / .12));
    if (master <= .01) return;

    for (let k = 0; k < st.o.length; k++){
      const o = st.o[k];
      if (o <= .01) continue;
      ctx.save();
      ctx.globalAlpha = o * master;
      drawSpec(SPECS[k]);
      ctx.restore();
    }

    // scrim: keeps the figure readable as a background and protects the text column
    const g = ctx.createRadialGradient(W * .34, H * .5, 0, W * .34, H * .5, Math.max(W, H) * .8);
    g.addColorStop(0, 'rgba(11,10,10,.94)');
    g.addColorStop(.44, 'rgba(11,10,10,.62)');
    g.addColorStop(.78, 'rgba(11,10,10,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  window.addEventListener('deckstate', draw);
  resize();
})();
