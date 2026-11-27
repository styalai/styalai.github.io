/* ==========================================================================
   Halftone field
   A regular lattice of dots that warps under the cursor and, on scroll,
   tilts away into depth and dissolves. Canvas 2D, no dependencies.
   ========================================================================== */

(() => {
  const canvas = document.getElementById('field');
  if (!canvas) return;

  const ctx = canvas.getContext('2d', { alpha: true });
  const readout = document.getElementById('gridReadout');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SMALL = innerWidth < 700;

  const SP = SMALL ? 24 : 27;    // grid spacing
  const R = SMALL ? 170 : 250;   // cursor influence radius
  const TAU = Math.PI * 2;

  let W = 0, H = 0, DPR = 1;
  let dots = [];

  let scrollP = 0;               // smoothed 0..1
  let scrollTarget = 0;

  let running = false;
  let last = 0;

  const pointer = { x: -1e4, y: -1e4, active: false, down: false };
  const ripples = [];

  // at rest: buckets by warp intensity. while scrolling: buckets by dissolve life.
  const restBuckets = [[], [], [], []];
  const LV = 8;
  const fadeBuckets = Array.from({ length: LV }, () => []);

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
        dots.push({
          x, y,
          ox: 0, oy: 0,
          // per-dot phase so the dissolve is a sweep, not a dimmer
          ph: Math.random()
        });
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
    // starts almost immediately, complete after roughly one viewport
    const from = H * .08;
    const span = H * .92;
    scrollTarget = Math.min(1, Math.max(0, (scrollY - from) / span));
    start();
  }

  function start(){
    if (running || reduced) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(tick);
  }

  function tick(now){
    if (!draw(now)){
      running = false;
      return;
    }
    requestAnimationFrame(tick);
  }

  function draw(now){
    const dt = Math.min(40, now - last || 16);
    last = now;

    scrollP += (scrollTarget - scrollP) * .08;
    if (Math.abs(scrollTarget - scrollP) < .0015) scrollP = scrollTarget;

    // ease out: the field commits to leaving as soon as you scroll
    const p = 1 - Math.pow(1 - scrollP, 2.2);
    const live = pointer.active && p < .001 && !reduced;

    ctx.clearRect(0, 0, W, H);

    for (let i = ripples.length - 1; i >= 0; i--){
      ripples[i].t += dt;
      if (ripples[i].t > 2000) ripples.splice(i, 1);
    }

    for (let k = 0; k < 4; k++) restBuckets[k].length = 0;
    for (let k = 0; k < LV; k++) fadeBuckets[k].length = 0;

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

      if (p < .0005){
        restBuckets[Math.min(3, (mag * 4) | 0)].push(bx, by);
      } else {
        // evaporate: a wave leaves from the bottom, each dot lifts, shrinks, dies
        const delay = (1 - d.y / H) * .45 + d.ph * .08;
        const life = Math.min(1, Math.max(0, (p - delay) / (1 - delay)));
        if (life >= .995) continue;
        const px = bx + (d.ph - .5) * life * 26;
        const py = by - life * 70;
        fadeBuckets[Math.min(LV - 1, (life * LV) | 0)].push(px, py);
      }
    }

    /* ---- at rest: full lattice + warp highlight ---- */
    for (let k = 0; k < 4; k++){
      const arr = restBuckets[k];
      if (!arr.length) continue;
      const r = STYLE[k].r;
      ctx.beginPath();
      for (let i = 0; i < arr.length; i += 2){
        ctx.moveTo(arr[i] + r, arr[i + 1]);
        ctx.arc(arr[i], arr[i + 1], r, 0, TAU);
      }
      ctx.fillStyle = STYLE[k].c;
      ctx.fill();
    }

    /* ---- scrolling: the field evaporates ---- */
    for (let k = 0; k < LV; k++){
      const arr = fadeBuckets[k];
      if (!arr.length) continue;
      const life = (k + .5) / LV;
      const r = Math.max(.35, 1.7 * (1 - life * .85));
      const a = .22 * Math.pow(1 - life, .6);
      if (a < .004) continue;
      ctx.beginPath();
      for (let i = 0; i < arr.length; i += 2){
        ctx.moveTo(arr[i] + r, arr[i + 1]);
        ctx.arc(arr[i], arr[i + 1], r, 0, TAU);
      }
      ctx.fillStyle = 'rgba(226,231,240,' + a.toFixed(3) + ')';
      ctx.fill();
    }

    /* ---- click ripple ---- */
    if (p < .3){
      for (const rp of ripples){
        const radius = 24 + rp.t * .55;
        const a = Math.max(0, 1 - rp.t / 2000) * .18 * (1 - p * 3);
        if (a < .01) continue;
        ctx.strokeStyle = 'rgba(255,75,62,' + a.toFixed(3) + ')';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, radius, 0, TAU);
        ctx.stroke();
      }
    }

    return !reduced && (
      live ||
      ripples.length > 0 ||
      Math.abs(scrollTarget - scrollP) > .002
    );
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
    if (scrollP < .02){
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

  let resizeRaf = 0;
  addEventListener('resize', () => {
    cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(resize);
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
