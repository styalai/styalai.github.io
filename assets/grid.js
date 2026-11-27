/* ==========================================================================
   Halftone field
   A regular lattice of dots that pinches and swirls under the cursor.
   Canvas 2D only, no dependencies. Respects prefers-reduced-motion.
   ========================================================================== */

(() => {
  const canvas = document.getElementById('field');
  if (!canvas) return;

  const ctx = canvas.getContext('2d', { alpha: true });
  const readout = document.getElementById('gridReadout');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SMALL = innerWidth < 700;

  const SP = SMALL ? 24 : 27;      // grid spacing
  const R = SMALL ? 170 : 250;     // cursor influence radius

  let W = 0, H = 0, DPR = 1;
  let dots = [];
  let collapse = 0, collapseTarget = 0;
  let fade = 1, fadeTarget = 1;
  let running = false;
  let last = 0;

  const pointer = { x: -1e4, y: -1e4, active: false, down: false };
  const ripples = [];
  const buckets = [[], [], [], []];

  const STYLE = [
    { c: 'rgba(226,231,240,.22)', r: 1.7 },
    { c: 'rgba(255,75,62,.30)', r: 1.9 },
    { c: 'rgba(255,75,62,.52)', r: 2.4 },
    { c: 'rgba(255,75,62,.85)', r: 2.9 }
  ];

  function build(){
    dots = [];
    for (let y = SP * .5; y < H + SP; y += SP){
      for (let x = SP * .5; x < W + SP; x += SP){
        dots.push({ x, y, ox: 0, oy: 0 });
      }
    }
    if (readout){
      const k = Math.round(dots.length / 100) / 10;
      readout.innerHTML = 'grid · <b>' + k + 'k</b>';
    }
  }

  function resize(){
    DPR = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth;
    H = innerHeight;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    build();
    last = performance.now();
    draw(last);
  }

  function onScroll(){
    const y = scrollY;
    collapseTarget = Math.min(1, Math.max(0, (y - H * .55) / (H * .55)));
    fadeTarget = Math.min(1, Math.max(0, (y - H * .75) / (H * .55)));
    start();
  }

  function start(){
    if (running || reduced) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(tick);
  }

  function tick(now){
    const keepGoing = draw(now);
    if (!keepGoing){
      running = false;
      return;
    }
    requestAnimationFrame(tick);
  }

  function draw(now){
    const dt = Math.min(40, now - last || 16);
    last = now;

    collapse += (collapseTarget - collapse) * .06;
    fade += (fadeTarget - fade) * .06;

    const live = pointer.active && collapse < .05 && !reduced;
    const cy = H * .52;
    const bandW = W * .82;
    const bandX = (W - bandW) / 2;

    ctx.clearRect(0, 0, W, H);

    for (let i = ripples.length - 1; i >= 0; i--){
      ripples[i].t += dt;
      if (ripples[i].t > 2000) ripples.splice(i, 1);
    }

    for (let k = 0; k < 4; k++) buckets[k].length = 0;

    for (const d of dots){
      let tox = 0, toy = 0, mag = 0;

      if (live){
        const dx = d.x - pointer.x;
        const dy = d.y - pointer.y;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist < R){
          const e = Math.pow(1 - dist / R, 2);
          const targetDist = Math.max(9, dist * (1 - e * (pointer.down ? .72 : .55)));
          const ang = Math.atan2(dy, dx) + e * (pointer.down ? .9 : .5);
          tox = Math.cos(ang) * targetDist - dx;
          toy = Math.sin(ang) * targetDist - dy;
          mag = e;
        }
      }

      for (const rp of ripples){
        const dx = d.x - rp.x;
        const dy = d.y - rp.y;
        const dist = Math.hypot(dx, dy) || 1;
        const dd = Math.abs(dist - (24 + rp.t * .55));
        if (dd < 64){
          const f = (1 - dd / 64) * (1 - rp.t / 2000);
          tox += (dx / dist) * f * 26;
          toy += (dy / dist) * f * 26;
          mag = Math.max(mag, f * .9);
        }
      }

      d.ox += (tox - d.ox) * .13;
      d.oy += (toy - d.oy) * .13;

      const bx = d.x + d.ox;
      const by = d.y + d.oy;
      const tx = bandX + (d.x / W) * bandW;
      const ty = cy + ((d.y / H) - .5) * 9;
      const px = bx + (tx - bx) * collapse;
      const py = by + (ty - by) * collapse;

      buckets[Math.min(3, (mag * 4) | 0)].push(px, py);
    }

    const dim = 1 - fade * .85;

    for (let k = 0; k < 4; k++){
      const arr = buckets[k];
      if (!arr.length || dim <= .02) continue;
      ctx.beginPath();
      const base = STYLE[k].r * (1 - collapse * .35);
      const r = Math.max(.4, base);
      for (let i = 0; i < arr.length; i += 2){
        ctx.moveTo(arr[i] + r, arr[i + 1]);
        ctx.arc(arr[i], arr[i + 1], r, 0, Math.PI * 2);
      }
      ctx.globalAlpha = dim;
      ctx.fillStyle = k === 0
        ? 'rgba(226,231,240,' + (.22 * (1 - fade)).toFixed(3) + ')'
        : STYLE[k].c;
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    for (const rp of ripples){
      const radius = 24 + rp.t * .55;
      const a = Math.max(0, 1 - rp.t / 2000) * .18 * (1 - fade);
      if (a < .01) continue;
      ctx.strokeStyle = 'rgba(255,75,62,' + a.toFixed(3) + ')';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    // keep animating while something is moving on screen
    return !reduced && (live || ripples.length > 0 || fade < .98 || Math.abs(collapseTarget - collapse) > .002);
  }

  /* ---------- input ---------- */
  addEventListener('pointermove', e => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.active = true;
    start();
  }, { passive: true });

  addEventListener('pointerdown', e => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.active = true;
    pointer.down = true;
    if (collapse < .05){
      ripples.push({ x: e.clientX, y: e.clientY, t: 0 });
      if (ripples.length > 3) ripples.shift();
    }
    start();
  }, { passive: true });

  addEventListener('pointerup', () => { pointer.down = false; }, { passive: true });
  addEventListener('pointercancel', () => { pointer.down = false; }, { passive: true });
  addEventListener('pointerleave', () => { pointer.active = false; pointer.down = false; });
  addEventListener('blur', () => { pointer.active = false; pointer.down = false; });

  addEventListener('scroll', onScroll, { passive: true });

  let rafId = 0;
  addEventListener('resize', () => {
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(resize);
  });

  /* ---------- boot ---------- */
  resize();
  onScroll();
  if (!reduced){
    running = true;
    last = performance.now();
    requestAnimationFrame(tick);
  }
})();
