/* ==========================================================================
   Field
   One particle system for the whole page.
   Hero: halftone grid, warps under the cursor.
   Scroll: the grid gathers into a column on the side, then disperses to draw
   the figure of each project (curve / architecture / bars / boxes).
   ========================================================================== */

(() => {
  const canvas = document.getElementById('field');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const readout = document.getElementById('gridReadout');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SMALL = innerWidth < 700;
  const SP = SMALL ? 24 : 27;
  const R = SMALL ? 170 : 250;
  const TAU = Math.PI * 2;

  let W = 0, H = 0, DPR = 1, N = 0;
  let shapes = [];          // [grid, band, fig0, fig1, …] each an array of [x,y]
  let cx = [], cy = [];     // current particle positions
  let jit = [];             // per-particle speed factor
  let heat = [];            // how strongly the cursor is stirring each point

  let pointer = { x: -1e4, y: -1e4, active: false, down: false };
  let ripples = [];
  let deck = { on: false, raw: 0, i: 0, frac: 0, o: [] };

  let running = false;
  let last = 0;
  let time = 0;
  let alpha = 1;

  /* ---------------- shapes ---------------- */
  function rng(seed){
    return function(){
      seed |= 0;
      seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const jit2 = (x, y, s) => [x + (Math.random() - .5) * s, y + (Math.random() - .5) * s];

  function gridShape(){
    const out = [];
    for (let y = SP * .5; y < H + SP; y += SP)
      for (let x = SP * .5; x < W + SP; x += SP)
        out.push([x, y]);
    return out;
  }

  function bandShape(N){
    const out = [];
    const x0 = W - (SMALL ? 46 : 88);
    for (let i = 0; i < N; i++){
      const t = i / N;
      const sway = Math.sin(t * Math.PI * 3) * (SMALL ? 8 : 18);
      out.push([
        x0 + sway + (Math.random() - .5) * (SMALL ? 50 : 96),
        H * .04 + t * H * .92 + (Math.random() - .5) * 8
      ]);
    }
    return out;
  }

  function curveShape(spec, N){
    const top = H * .54, bottom = H * .93;
    const f = t => top + (.08 + .74 * Math.pow(t, .42)) * (bottom - top);
    const out = [];
    const lineN = Math.round(N * .72);
    for (let i = 0; i < lineN; i++){
      const t = (i + Math.random()) / lineN;
      out.push(jit2(t * W, f(t), 9));
    }
    while (out.length < N){
      const t = Math.random();
      const y = f(t) + Math.random() * (bottom - f(t));
      out.push(jit2(t * W, y, 7));
    }
    return out;
  }

  function archShape(spec, N){
    const blocks = spec.blocks || [];
    if (!blocks.length) return bandShape(N);

    const bw = Math.min(260, W * .18);
    const bh = 40;
    const gap = 26;
    const total = blocks.length * bh + (blocks.length - 1) * gap;
    const mid = W * .32;
    const y0 = H * .84 - total / 2;

    const out = [];
    const line = (x1, y1, x2, y2, n) => {
      for (let i = 0; i < n; i++){
        const t = (i + Math.random()) / n;
        out.push(jit2(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, 2.5));
      }
    };

    const per = Math.max(8, Math.round(N / (blocks.length * 4 + blocks.length)));
    blocks.forEach((b, k) => {
      const y = y0 + k * (bh + gap);
      line(mid - bw / 2, y, mid + bw / 2, y, per);
      line(mid + bw / 2, y, mid + bw / 2, y + bh, per * .3);
      line(mid + bw / 2, y + bh, mid - bw / 2, y + bh, per);
      line(mid - bw / 2, y + bh, mid - bw / 2, y, per * .3);
      if (k < blocks.length - 1) line(mid, y + bh, mid, y + bh + gap, per * .5);
    });

    while (out.length < N){
      const p = out[(Math.random() * out.length) | 0];
      out.push(jit2(p[0], p[1], 4));
    }
    return out.slice(0, N);
  }

  function barsShape(spec, N){
    const items = spec.items || [];
    if (!items.length) return bandShape(N);

    const base = H * .88;
    const maxH = H * .54;
    const slot = W / items.length;
    const bw = Math.min(96, slot * .46);
    const heights = items.map(it => (it.v / 100) * maxH);
    const total = heights.reduce((a, b) => a + b, 0) || 1;

    const out = [];
    items.forEach((it, k) => {
      const count = Math.round(N * (heights[k] / total));
      const x = slot * k + (slot - bw) / 2;
      for (let i = 0; i < count; i++)
        out.push(jit2(x + Math.random() * bw, base - Math.random() * heights[k], 2));
    });
    while (out.length < N) out.push(jit2(Math.random() * W, base, 3));
    return out.slice(0, N);
  }

  function boxesShape(spec, N){
    const r = rng(7);
    const boxes = [];
    for (let i = 0; i < 11; i++){
      const w = 140 + r() * 260;
      const h = 100 + r() * 190;
      boxes.push({ x: W * .42 + r() * (W * .54 - w), y: H * .26 + r() * (H * .62 - h), w, h });
    }
    const out = [];
    const per = Math.round(N / boxes.length / 4);
    boxes.forEach(b => {
      const edge = (x1, y1, x2, y2) => {
        for (let i = 0; i < per; i++){
          const t = Math.random();
          out.push(jit2(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, 2));
        }
      };
      edge(b.x, b.y, b.x + b.w, b.y);
      edge(b.x + b.w, b.y, b.x + b.w, b.y + b.h);
      edge(b.x + b.w, b.y + b.h, b.x, b.y + b.h);
      edge(b.x, b.y + b.h, b.x, b.y);
    });
    while (out.length < N) out.push(jit2(Math.random() * W, H * .5, 20));
    return out.slice(0, N);
  }

  function fieldShape(spec, N){
    const r = rng(21);    const rows = 11;
    const top = H * .44;
    const step = (H * .42) / rows;
    const segs = [];

    for (let row = 0; row < rows; row++){
      let x = W * .54;
      while (x < W * .96){
        const len = 24 + r() * 76;
        const gap = 12 + r() * 30;
        segs.push([x, top + row * step, Math.min(x + len, W * .97)]);
        x += len + gap;
      }
    }

    const total = segs.reduce((a, s) => a + (s[2] - s[0]), 0) || 1;
    const out = [];
    for (const s of segs){
      const count = Math.max(1, Math.round(N * (s[2] - s[0]) / total));
      for (let i = 0; i < count; i++)
        out.push(jit2(s[0] + (s[2] - s[0]) * Math.random(), s[1], 2.5));
    }
    while (out.length < N){
      const p = out[(Math.random() * out.length) | 0];
      out.push(jit2(p[0], p[1], 3));
    }
    return out.slice(0, N);
  }

  /* ---------- Armstral: the MuJoCo scene as a point cloud ----------
     Bench and cubes sampled like a scan, not a lattice: jittered points,
     gaps, contact shadows under each cube, denser where the surfaces meet
     the bench. The target cube is the one red thing. Points are assembled
     by priority, since the particle budget N is a hard cap. */
  function mujocoShape(spec, N){
    const G = { target: [], edges: [], bench: [], fills: [] };
    const R = rng(11);
    const s = SMALL ? 30 : 62;
    const ox = W * (SMALL ? .76 : .78);
    const oy = H * .6;
    const iso = (x, y, z) => [ox + (x - z) * .866 * s, oy + ((x + z) * .5 - y) * s];

    const put = (g, x, y, flag, j) =>
      G[g].push([x + (R() - .5) * (j || 0), y + (R() - .5) * (j || 0), flag]);
    const seg = (g, A, B, flag, sp, j) => {
      const n = Math.max(1, Math.round(Math.hypot(B[0] - A[0], B[1] - A[1]) / sp));
      for (let i = 0; i <= n; i++){
        const t = i / n;
        put(g, A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, flag, j);
      }
    };
    const L3 = (g, a, b, flag, sp, j) => seg(g, iso(a[0], a[1], a[2]), iso(b[0], b[1], b[2]), flag, sp, j);

    // bench plane: falls off toward the corners, like a lit stage
    for (let x = -2.6; x <= 2.601; x += .32)
      for (let z = -1.8; z <= 1.801; z += .32){
        const d = Math.hypot(x / 2.6, z / 1.8);
        if (R() > .55 + .3 * (1 - d * d)) continue;
        const p = iso(x + (R() - .5) * .05, 0, z + (R() - .5) * .05);
        G.bench.push([p[0], p[1], 0]);
      }
    L3('bench', [-2.6, 0, -1.8], [2.6, 0, -1.8], 0, 2.4, .4); L3('bench', [2.6, 0, -1.8], [2.6, 0, 1.8], 0, 2.4, .4);
    L3('bench', [2.6, 0, 1.8], [-2.6, 0, 1.8], 0, 2.4, .4);  L3('bench', [-2.6, 0, 1.8], [-2.6, 0, -1.8], 0, 2.4, .4);

    // cubes
    const cube = (cx, cz, q, target) => {
      const h = q / 2, x0 = cx - h, x1 = cx + h, z0 = cz - h, z1 = cz + h;
      const V = [[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1],[x0,q,z0],[x1,q,z0],[x1,q,z1],[x0,q,z1]];

      // contact shadow on the bench
      for (let i = 0; i < 80; i++){
        const u = (R() - .5) * q * 1.7, v = (R() - .5) * q * 1.7;
        const f = 1 - Math.hypot(u, v) / (q * .85);
        if (f <= 0 || R() > f * .9) continue;
        const p = iso(cx + u, 0, cz + v);
        G.bench.push([p[0], p[1], 0]);
      }

      // edges, then a small cluster at each vertex so corners stay crisp
      for (const [i, j] of [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]])
        L3(target ? 'target' : 'edges', V[i], V[j], target ? 1 : 0, 3.2);
      for (const v of V){
        const p = iso(v[0], v[1], v[2]);
        for (let k = 0; k < 3; k++) put(target ? 'target' : 'edges', p[0], p[1], target ? 1 : 0, 1.6);
      }

      // faces: sparse, jittered, denser toward the bench
      const g = 7;
      for (let i = 0; i <= g; i++) for (let j = 0; j <= g; j++){
        const u = -h + (2 * h * i) / g + (R() - .5) * (2 * h / g) * .6;
        const v = -h + (2 * h * j) / g + (R() - .5) * (2 * h / g) * .6;
        if (R() > .3){
          const p = iso(cx + u, q, cz + v);
          G.fills.push([p[0], p[1], 0]);
        }
        if (R() > .38){
          const p = iso(x1, h + v, cz + u);
          G.fills.push([p[0], p[1], 0]);
        }
        if (R() > .38){
          const p = iso(cx + u, h + v, z1);
          G.fills.push([p[0], p[1], 0]);
        }
      }
      return [cx, q, cz];
    };
    cube(-1.35, -0.25, .62, false);
    const T = cube(0.35, 0.35, .8, true);
    cube(1.45, -0.55, .52, false);
    cube(-0.55, 1.05, .42, false);

    // what the model points at: a small dot on the target's top face
    const ty = T[1] + .02;
    const c = iso(T[0], ty, T[2]);
    for (let k = 0; k < 6; k++) put('target', c[0], c[1], 1, 1.4);

    const out = G.target.concat(G.edges, G.bench, G.fills);
    if (out.length > N){
      // thin every element evenly instead of cutting the tail off the scene
      const keep = N / out.length;
      const thinned = [];
      for (let i = 0; i < out.length; i++){
        const h = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
        if (h < keep) thinned.push(out[i]);
      }
      return fit(thinned, N);
    }
    return fit(out, N);
  }

  /* ---------- perceptron: a small layered net out of dots ---------- */
  function perceptronShape(spec, N){
    const layers = spec.layers || [2, 3, 1];
    const out = [];
    const push = (x, y, c) => out.push([x, y, c]);

    const mid = H * .605;
    const x0 = W * .615, x1 = W * .865;
    const widest = Math.max.apply(null, layers);
    const gap = Math.min(H * .38 / Math.max(1, widest - 1), 78);
    const rad = Math.max(6, Math.min(12, gap * .2));

    const cols = layers.map((n, li) => {
      const x = x0 + (x1 - x0) * (li / (layers.length - 1));
      const col = [];
      for (let i = 0; i < n; i++){
        col.push({ x, y: mid + (i - (n - 1) / 2) * gap, grey: false });
      }
      return col;
    });

    // 30% of the units are skipped; the last layer is always computed
    let k = 0;
    cols.forEach((col, li) => {
      if (li === cols.length - 1) return;
      for (const nd of col) nd.grey = (++k % 3 === 0);
    });

    // weights: dotted lines between consecutive layers
    let edgeCount = 0;
    for (let li = 0; li < cols.length - 1; li++){
      edgeCount += cols[li].length * cols[li + 1].length;
    }
    const edgeN = Math.max(10, Math.min(34, Math.round(N * .45 / Math.max(1, edgeCount))));
    for (let li = 0; li < cols.length - 1; li++){
      for (const a of cols[li]){
        for (const b of cols[li + 1]){
          const on = !a.grey && !b.grey ? 1 : 0;
          const ph = Math.random();
          for (let k = 0; k < edgeN; k++){
            const t = (k + ph) / edgeN;
            push(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, on);
          }
        }
      }
    }

    // neurons: solid discs made of dots, the output one larger
    const totalNodes = cols.reduce((n, c) => n + c.length, 0);
    const perNode = Math.max(20, Math.floor((N - edgeN * edgeCount) / (totalNodes + .7)));
    const disc = (x, y, r, c, n) => {
      for (let i = 0; i < n; i++){
        const rr = r * Math.sqrt((i + .5) / n) * .96;
        const a = i * 2.399963;          // golden angle, even fill
        push(x + Math.cos(a) * rr, y + Math.sin(a) * rr, c);
      }
    };

    cols.forEach((col, li) => {
      for (const nd of col){
        const last = li === cols.length - 1;
        disc(nd.x, nd.y, last ? rad * 1.35 : rad, nd.grey ? 0 : 1,
             last ? Math.round(perNode * 1.7) : perNode);
      }
    });

    return fit(out, N);
  }

  /* ---------- benchmark bars, drawn with the dots ---------- */
  function benchShape(spec, N){
    const items = spec.items || [];
    if (!items.length) return bandShape(N);

    const f = chartFrame();
    const rows = items.length;
    const rowH = (f.y1 - f.y0) / rows;
    const labelW = Math.min(104, (f.x1 - f.x0) * .34);
    const bx0 = f.x0 + labelW, bx1 = f.x1;
    const barH = Math.min(7, rowH * .26);

    benchMeta = { x0: f.x0, x1: f.x1, rows: [] };

    const out = [];
    const base = Math.floor(N / rows);
    const extra = N - base * rows;
    const rnd = n => {
      const v = Math.sin(n * 12.9898) * 43758.5453;
      return v - Math.floor(v);
    };

    items.forEach((it, i) => {
      const cy = f.y0 + rowH * (i + .5);
      const len = Math.max(3, (Math.max(0, Math.min(100, it.v)) / 100) * (bx1 - bx0));
      benchMeta.rows.push({ y: cy, label: it.l, value: it.v });

      const per = base + (i < extra ? 1 : 0);
      for (let k = 0; k < per; k++){
        // deterministic fill: strong enough to read as a bar, no shimmer
        const u = rnd(k * 2 + i * 131);
        const v = rnd(k * 2 + 1 + i * 131);
        out.push([bx0 + u * len, cy - barH / 2 + v * barH, 1]);
      }
    });

    return fit(out, N);
  }

  function drawBench(){
    if (!benchMeta) return;
    ctx.font = '9px ui-monospace, "SF Mono", Menlo, monospace';
    ctx.fillStyle = 'rgba(226,231,240,.45)';
    ctx.textBaseline = 'middle';
    for (const r of benchMeta.rows){
      ctx.textAlign = 'left';
      ctx.fillText(r.label, benchMeta.x0, r.y);
      ctx.textAlign = 'right';
      ctx.fillText(r.value.toFixed(1), benchMeta.x1, r.y);
    }
  }

  /* ---------- real chart image: the blue curve of the repo PNG ---------- */
  const imageCache = {};
  const imageShapes = [];

  let figMeta = null;   // frame + data ranges of the last drawn chart
  let chartIndex = -1;  // which shape draws a chart
  let chartSpec = null;
  let benchIndex = -1;  // which shape draws a bar chart
  let benchSpec = null;
  let benchMeta = null;

  function chartFrame(){
    const reg = figureRegion();
    const scale = reg.w;
    let top = reg.y + 58;
    // sit under the metrics row, measured, so the frame never crosses it
    const metrics = document.querySelector('.p-metrics');
    if (metrics){
      const r = metrics.getBoundingClientRect();
      if (r.height > 0) top = Math.max(top, r.bottom + 24);
    }
    return {
      x0: reg.x + .105 * scale,
      x1: reg.x + .965 * scale,
      y0: top + .035 * scale,
      y1: top + .850 * scale
    };
  }

  function mapImage(src){
    const entry = imageCache[src];
    if (!entry || !entry.norm) return null;
    const out = [];
    const reg = figureRegion();

    // frame of the plot area
    const f = chartFrame();
    const fx0 = f.x0, fx1 = f.x1, fy0 = f.y0, fy1 = f.y1;
    const fw = fx1 - fx0, fh = fy1 - fy0;
    const per = 2 * (fw + fh);
    const frameN = Math.round(N * .18);

    for (let i = 0; i < frameN; i++){
      const d = (i / frameN) * per;
      let x, y;
      if (d < fw){ x = fx0 + d; y = fy0; }
      else if (d < fw + fh){ x = fx1; y = fy0 + (d - fw); }
      else if (d < 2 * fw + fh){ x = fx1 - (d - fw - fh); y = fy1; }
      else { x = fx0; y = fy1 - (d - 2 * fw - fh); }
      out.push([x, y, 0]);
    }

    // curve bounds inside the source image
    let nx0 = 1, nx1 = 0, ny0 = 1, ny1 = 0;
    for (const p of entry.norm){
      if (p[0] < nx0) nx0 = p[0];
      if (p[0] > nx1) nx1 = p[0];
      if (p[1] < ny0) ny0 = p[1];
      if (p[1] > ny1) ny1 = p[1];
    }

    // axis calibration read off the source chart
    const lossAt = ny => 4.10 - 3.45 * (ny - .035);
    const iterAt = nx => (nx - .147) * 42.7;

    const lMax = lossAt(ny0), lMin = lossAt(ny1);
    const iMin = iterAt(nx0), iMax = iterAt(nx1);
    figMeta = { fx0, fx1, fy0, fy1, lMin, lMax, iMin, iMax };

    const pad = fh * .06;
    figMeta.pad = pad;
    const curveN = N - frameN;
    for (let i = 0; i < curveN; i++){
      const p = entry.norm[Math.floor(i * entry.norm.length / curveN)];
      const x = fx0 + ((p[0] - nx0) / (nx1 - nx0)) * fw;
      const y = fy0 + pad + ((p[1] - ny0) / (ny1 - ny0)) * (fh - pad * 2);
      out.push([x, y, 1]);
    }

    return out;
  }


  /* ---------- real training curve ---------- */
  function seriesShape(spec, N){
    const data = window[spec.data];
    if (!data || data.length < 2) return bandShape(N);

    const f = chartFrame();
    const fw = f.x1 - f.x0, fh = f.y1 - f.y0;
    const frameN = Math.round(N * .18);
    const out = [];

    const per = 2 * (fw + fh);
    for (let i = 0; i < frameN; i++){
      const d = (i / frameN) * per;
      let x, y;
      if (d < fw){ x = f.x0 + d; y = f.y0; }
      else if (d < fw + fh){ x = f.x1; y = f.y0 + (d - fw); }
      else if (d < 2 * fw + fh){ x = f.x1 - (d - fw - fh); y = f.y1; }
      else { x = f.x0; y = f.y1 - (d - 2 * fw - fh); }
      out.push([x, y, 0]);
    }

    const iMin = data[0].step, iMax = data[data.length - 1].step;
    let lMin = Infinity, lMax = -Infinity;
    for (const d of data){
      if (d.train < lMin) lMin = d.train;
      if (d.train > lMax) lMax = d.train;
    }
    const pad = fh * .06;
    figMeta = { fx0: f.x0, fx1: f.x1, fy0: f.y0, fy1: f.y1, pad, lMin, lMax, iMin, iMax };

    const curveN = N - frameN;
    const n = data.length;
    for (let k = 0; k < curveN; k++){
      const t = k / (curveN - 1);
      const seg = Math.min(n - 2, Math.floor(t * (n - 1)));
      const a = data[seg], b = data[seg + 1];
      const step = a.step + (b.step - a.step) * (t * (n - 1) - seg);
      const mix = (step - a.step) / Math.max(1e-9, b.step - a.step);
      const v = a.train + (b.train - a.train) * Math.min(1, Math.max(0, mix));
      out.push([
        f.x0 + t * fw,
        f.y1 - pad - ((v - lMin) / (lMax - lMin)) * (fh - pad * 2),
        1
      ]);
    }

    return out;
  }

  function imageShape(spec, N){
    return curveShape(spec, N);
  }

  function figureRegion(){
    // where the chart used to sit: the right-hand column of the active project
    const el = document.querySelector('.p-side');
    if (el){
      const r = el.getBoundingClientRect();
      if (r.width > 60) return { x: r.left, y: r.top, w: r.width };
    }
    return { x: W * .58, y: H * .36, w: W * .32 };
  }

  function loadImagePixels(spec, N, index){
    const img = new Image();
    img.onload = () => {
      const oc = document.createElement('canvas');
      oc.width = img.naturalWidth;
      oc.height = img.naturalHeight;
      const c = oc.getContext('2d');
      c.drawImage(img, 0, 0);
      const data = c.getImageData(0, 0, oc.width, oc.height).data;

      const raw = [];
      for (let y = 0; y < oc.height; y++){
        for (let x = 0; x < oc.width; x++){
          const i = (y * oc.width + x) * 4;
          const r = data[i], g = data[i + 1], b = data[i + 2];
          const nx = x / oc.width, ny = y / oc.height;
          // ignore stray pixels outside the plot area
          if (nx < .10 || nx > .96 || ny < .10 || ny > .90) continue;
          if (b > 100 && b > r + 45 && b > g + 25) raw.push([nx, ny]);
        }
      }
      if (raw.length < 80) return;
      imageCache[spec.src] = { norm: raw };
    };
    img.src = spec.src;
  }

  function fit(out, N){
    while (out.length < N){
      const p = out[(Math.random() * out.length) | 0];
      out.push([p[0] + (Math.random() - .5) * 4, p[1] + (Math.random() - .5) * 4, p[2]]);
    }
    return out.slice(0, N);
  }

  function shapeFor(spec, N){
    if (!spec) return bandShape(N);
    if (spec.type === 'curve') return curveShape(spec, N);
    if (spec.type === 'arch') return archShape(spec, N);
    if (spec.type === 'bars') return barsShape(spec, N);
    if (spec.type === 'boxes') return boxesShape(spec, N);
    if (spec.type === 'field') return fieldShape(spec, N);
    if (spec.type === 'mujoco') return mujocoShape(spec, N);
    if (spec.type === 'perceptron') return perceptronShape(spec, N);
    if (spec.type === 'bench') return benchShape(spec, N);
    if (spec.type === 'image') return imageShape(spec, N);
    if (spec.type === 'series') return seriesShape(spec, N);
    return bandShape(N);
  }

  function build(){
    shapes = [];
    const grid = gridShape();
    N = grid.length;
    shapes[0] = grid;
    shapes[1] = bandShape(N);

    const specs = (typeof PROJECTS !== 'undefined')
      ? PROJECTS.map(p => {
          const s = p.backdrop || null;
          if (s && s.type === 'bench'){
            // borrow the numbers from the project's visual data
            return Object.assign({}, s, { items: (p.visual && p.visual.items) || [] });
          }
          return s;
        })
      : [];
    for (const s of specs){
      shapes.push(shapeFor(s, N));
      if (s && s.type === 'image'){
        imageShapes.push({ index: shapes.length - 1, src: s.src });
        loadImagePixels(s, shapes.length - 1);
      }
      if (s && (s.type === 'image' || s.type === 'series')){
        chartIndex = shapes.length - 1;
        if (s.type === 'series') chartSpec = s;
      }
      if (s && s.type === 'bench'){
        benchIndex = shapes.length - 1;
        benchSpec = s;
      }
    }

    // start on the grid
    cx = new Array(N);
    cy = new Array(N);
    jit = new Array(N);
    heat = new Array(N).fill(0);
    for (let i = 0; i < N; i++){
      cx[i] = shapes[0][i][0];
      cy[i] = shapes[0][i][1];
      jit[i] = .09 + Math.random() * .11;
    }

    if (readout){
      readout.innerHTML = 'grid · <b>' + (Math.round(N / 100) / 10) + 'k</b>';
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

  /* ---------------- timeline ---------------- */
  const ease = t => t * t * (3 - 2 * t);
  const clamp01 = t => Math.max(0, Math.min(1, t));

  function timeline(raw, n){
    if (n < 1) return [0, 0, 0];
    const x = Math.max(0, raw) * n;
    let i = Math.min(n - 1, Math.floor(x));
    let frac = clamp01(x - i);

    const fig = 2 + i;
    if (frac < .26) return [1, fig, ease(clamp01(frac / .26))];

    if (i === n - 1) return [fig, fig, 0];
    if (frac < .78) return [fig, fig, 0];

    // disassemble before the next project arrives
    return [fig, 1, ease(clamp01((frac - .78) / .22))];
  }

  /* ---------------- interaction ---------------- */
  addEventListener('pointermove', e => {
    pointer.x = e.clientX; pointer.y = e.clientY; pointer.active = true;
    start();
  }, { passive: true });

  addEventListener('pointerdown', e => {
    pointer.x = e.clientX; pointer.y = e.clientY;
    pointer.active = true; pointer.down = true;
    if (scrollY < H * .6){
      ripples.push({ x: e.clientX, y: e.clientY, t: 0 });
      if (ripples.length > 3) ripples.shift();
    }
    start();
  }, { passive: true });

  addEventListener('pointerup', () => { pointer.down = false; }, { passive: true });
  addEventListener('pointercancel', () => { pointer.down = false; }, { passive: true });
  addEventListener('pointerleave', () => { pointer.active = false; pointer.down = false; });
  addEventListener('blur', () => { pointer.active = false; pointer.down = false; });

  addEventListener('deckstate', () => {
    if (window.__deckState) deck = window.__deckState;
    start();
  });

  addEventListener('scroll', () => start(), { passive: true });

  /* ---------------- frame ---------------- */
  function start(){
    if (running || reduced) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(tick);
  }

  function drawAxis(){
    if (!figMeta) return;
    const { fx0, fx1, fy0, fy1, pad, lMin, lMax, iMin, iMax } = figMeta;
    const py0 = fy0 + pad, py1 = fy1 - pad;

    ctx.font = '9px ui-monospace, "SF Mono", Menlo, monospace';
    ctx.fillStyle = 'rgba(226,231,240,.45)';

    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    const span = lMax - lMin;
    const nice = [1, .5, .25, .2, .1, .05];
    const stepY = nice.find(s => span / s >= 3 && span / s <= 6) || .5;
    const digits = (String(stepY).split('.')[1] || '').length;
    for (let v = Math.ceil(lMin / stepY) * stepY; v <= lMax + .001; v += stepY){
      const y = py1 - ((v - lMin) / (lMax - lMin)) * (py1 - py0);
      if (y < fy0 - 4 || y > fy1 + 4) continue;
      ctx.fillText(v.toFixed(digits), fx0 - 8, y);
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    const spanX = iMax - iMin;
    const niceX = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000];
    const stepX = niceX.find(s => spanX / s <= 6) || 1000;
    for (let v = Math.ceil(iMin / stepX) * stepX; v <= iMax + .001; v += stepX){
      const x = fx0 + ((v - iMin) / (iMax - iMin)) * (fx1 - fx0);
      ctx.fillText(String(Math.round(v)), x, fy1 + 10);
    }

    // note inside the empty top-right corner: the curve is measured, not drawn
    ctx.font = '9.5px ui-monospace, "SF Mono", Menlo, monospace';
    ctx.fillStyle = 'rgba(226,231,240,.68)';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('* measured from a real run', fx1 - 10, fy0 + 16);
  }

  function tick(now){
    const keep = draw(now);
    if (!keep){ running = false; return; }
    requestAnimationFrame(tick);
  }

  function draw(now){
    const dt = Math.min(40, now - last || 16);
    last = now;
    time += dt;

    let a = 0, b = 0, t = 0;
    let target = 1;
    let gridWeight = 1;

    if (deck.on && deck.raw > .0005){
      const n = Math.max(1, shapes.length - 2);
      [a, b, t] = timeline(deck.raw, n);
      gridWeight = 0;
      target = deck.raw > 1 ? clamp01(1 - (deck.raw - 1) / .09) : 1;
    } else if (deck.on){
      // leaving the hero: the grid gathers into the side column
      const e = clamp01((scrollY - H * .02) / (H * .34));
      a = 0; b = 1; t = ease(e);
      gridWeight = 1 - t;
      target = 1;
    } else {
      // no deck (small screen / reduced motion): just let the grid fade
      a = 0; b = 0; t = 0;
      gridWeight = 1;
      target = 1 - clamp01((scrollY - H * .25) / (H * .9));
    }

    alpha += (target - alpha) * .12;
    if (alpha < .004 && target === 0) alpha = 0;

    for (const rec of imageShapes){
      const mapped = mapImage(rec.src);
      if (mapped) shapes[rec.index] = mapped;
    }
    // the chart is positioned from the live layout, not the load-time one
    if (chartSpec) shapes[chartIndex] = seriesShape(chartSpec, N);
    if (benchSpec) shapes[benchIndex] = benchShape(benchSpec, N);

    const A = shapes[a] || shapes[0];
    const B = shapes[b] || A;
    const live = pointer.active && gridWeight > .5 && scrollY < H * .5 && !reduced;
    const red = (a >= 2 || b >= 2);

    ctx.clearRect(0, 0, W, H);

    for (let i = ripples.length - 1; i >= 0; i--){
      ripples[i].t += dt;
      if (ripples[i].t > 2000) ripples.splice(i, 1);
    }

    const whitePath = new Path2D();
    const redPath = new Path2D();

    for (let i = 0; i < N; i++){
      const tx = A[i][0] + (B[i][0] - A[i][0]) * t;
      const ty = A[i][1] + (B[i][1] - A[i][1]) * t;

      const k = jit[i];
      let x = cx[i] + (tx - cx[i]) * k;
      let y = cy[i] + (ty - cy[i]) * k;
      let stirred = 0;

      if (live){
        const dx = x - pointer.x;
        const dy = y - pointer.y;
        const d = Math.hypot(dx, dy) || 1;

        if (d < R){
          // black hole: the dot is pulled in and keeps falling each frame
          const e = Math.pow(1 - d / R, 2);
          const targetDist = Math.max(9, d * (1 - e * (pointer.down ? .72 : .55)));
          const ang = Math.atan2(dy, dx) + e * (pointer.down ? .9 : .5);
          x = pointer.x + Math.cos(ang) * targetDist;
          y = pointer.y + Math.sin(ang) * targetDist;
          stirred = Math.pow(1 - d / R, .55);
        }

        for (const rp of ripples){
          const rd = Math.hypot(x - rp.x, y - rp.y) || 1;
          const dd = Math.abs(rd - (24 + rp.t * .55));
          if (dd < 64){
            const f = (1 - dd / 64) * (1 - rp.t / 2000) * 26;
            x += ((x - rp.x) / rd) * f;
            y += ((y - rp.y) / rd) * f;
          }
        }
      }

      heat[i] += (stirred - heat[i]) * (stirred > heat[i] ? .18 : .08);

      cx[i] = x;
      cy[i] = y;

      const r = 1.35 + heat[i] * .45;
      const flag = B[i].length > 2 ? B[i][2] : (red ? 1 : 0);
      if (flag){
        redPath.moveTo(x + r, y);
        redPath.arc(x, y, r, 0, TAU);
      } else if (heat[i] > .10){
        // pulled dots use the same accent red as everything else
        redPath.moveTo(x + r, y);
        redPath.arc(x, y, r, 0, TAU);
      } else {
        whitePath.moveTo(x + r, y);
        whitePath.arc(x, y, r, 0, TAU);
      }
    }

    if (alpha > .004){
      ctx.globalAlpha = alpha;
      ctx.fillStyle = 'rgba(226,231,240,.30)';
      ctx.fill(whitePath);
      ctx.fillStyle = '#FF4B3E';
      ctx.fill(redPath);
      ctx.globalAlpha = 1;
    }

    const benchOn = benchIndex >= 0 && (a === benchIndex || b === benchIndex);
    if (benchMeta && alpha > .01 && benchOn){
      const on = a === benchIndex ? 1 - t : t;
      if (on > .02){
        ctx.globalAlpha = alpha * on;
        drawBench();
        ctx.globalAlpha = 1;
      }
    }

    // axis numbers of the image figure, as text
    const imgIdx = chartIndex;
    if (figMeta && alpha > .01 && imgIdx >= 0 && (a === imgIdx || b === imgIdx)){
      const on = a === imgIdx ? 1 - t : t;
      if (on > .02){
        ctx.globalAlpha = alpha * on;
        drawAxis();
        ctx.globalAlpha = 1;
      }
    }

    if (live && ripples.length){
      for (const rp of ripples){
        const ra = Math.max(0, 1 - rp.t / 2000) * .18 * alpha;
        if (ra < .01) continue;
        ctx.strokeStyle = 'rgba(255,75,62,' + ra.toFixed(3) + ')';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(rp.x, rp.y, 24 + rp.t * .55, 0, TAU); ctx.stroke();
      }
    }

    // keep running while anything moves
    let moving = alpha > .004 || Math.abs(target - alpha) > .004;
    if (!moving){
      for (let i = 0; i < N; i += 37){
        if (Math.abs(cx[i] - (B[i][0] + (A[i][0] - B[i][0]) * t)) > .6){ moving = true; break; }
      }
    }
    return !reduced && (moving || live || ripples.length > 0);
  }

  /* ---------------- boot ---------------- */
  let raf = 0;
  addEventListener('resize', () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(resize);
  });

  resize();
  if (!reduced){
    running = true;
    last = performance.now();
    requestAnimationFrame(tick);
  }
})();
