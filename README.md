# portfolio

Personal site for **Arthur Lagacherie** — LLM pretraining, sequence models, computer vision.

Static HTML/CSS/JS. No build step, no dependencies, no framework. Deploys to GitHub Pages
straight from the `main` branch.

## Structure

```
index.html            the site (one page)
404.html
favicon.svg
/assets
  style.css           all styling
  data.js             ← projects and papers live here
  site.js             renders projects + status bar + deck
  field.js            the particle field (grid → column → project figures)
/papers               paper PDFs
/training             the script that produced the real xLSTM loss curve
/preview              three earlier design directions (not linked from the site)
```

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Or just double-click `index.html` — everything is relative and works from `file://`.

## Publish to styalai.github.io

The URL is decided by the **repository name**: create a repo called exactly
`styalai.github.io` under the `styalai` account, push this folder to `main`, then:

**Settings → Pages → Build and deployment → Source: Deploy from a branch → `main` / `root` → Save.**

First deploy takes ~1 minute. The site is then at `https://styalai.github.io`.

```bash
git init
git add .
git commit -m "Portfolio"
git branch -M main
git remote add origin https://github.com/styalai/styalai.github.io.git
git push -u origin main
```

A custom domain (e.g. `arthurlagacherie.com`) can be attached later in the same Pages
settings — add the domain, and GitHub writes a `CNAME` file. Nothing in the code changes.

## Add a project

Copy a block in `assets/data.js`. Each project is a full section, so there is room for
detail:

```js
{
  title: "Project name",
  year: "2026",
  desc: "One or two sentences — what it is and what is notable.",
  details: [                       // bullet list under the description
    "What you actually did.",
    "A number worth knowing.",
    "Something that shows rigour: what failed, what was surprising."
  ],
  tags: ["LLM", "Pretraining"],
  metrics: [                       // right column, big numbers
    { v: "115M", l: "parameters" },
    { v: "2.9B", l: "tokens" }
  ],
  links: [{ label: "GitHub", href: "https://…" }],
  visual: { type: "loss", seed: 0, caption: "train loss" },
  // or: visual: { type: "bench", caption: "Zero-shot", items: [{ l: "PIQA", v: 58.6 }] }
  //        (not drawn in the page; backdrop: { type: "bench" } builds it from these numbers)
  // or: visual: { type: "arch", blocks: ["tokens", "mLSTM", "sLSTM", "logits"] }
  // or: visual: null
  backdrop: { type: "curve", seed: 0 }   // the big faint figure behind the slide
  // or: { type: "arch", blocks: [...] } · { type: "bars", items: [...] }
  // or: { type: "field" } · { type: "boxes" }
  // or: { type: "perceptron", layers: [4, 6, 2] } (4 inputs -> 6 hidden -> 2 out, ~30% skipped)
  // or: { type: "series", data: "LOSS_XLSTM" } (a real curve from assets/loss-data.js)
  // or: { type: "bench" } (bars from visual.items, labels and values as text)
  // or: { type: "image", src: "…" } (pixels of a chart, blue line only)
  // or: null
}
```

Every field except `title` and `desc` is optional — the layout collapses cleanly when a
project has no metrics or no figure.

Each project also gets an anchor (`#luciole-115m`, `#xlstm-pytorch`, …) so you can link
straight to it.

## Add a paper

1. Drop the PDF in `papers/` (lowercase, no spaces).
2. Add an entry to `PAPERS` in `assets/data.js`:

```js
{ kind: "PDF · 2026", title: "Title", note: "8 pages · preprint",
  href: "papers/title.pdf" }
```

Medium links use `kind: "Medium · 2024"` and an absolute `https://` href.

## Design notes

- Accent `#FF4B3E`, base `#0B0A0A` — the base is warmed slightly so the red reads as chosen,
  not as an error state.
- The background is **one particle field** (`assets/field.js`) that changes shape. In the hero
  it is a 27 px halftone lattice. Dots within reach fall toward the cursor like a black hole —
  each frame they are pulled in further, swirling slightly, and they turn red as they pile up at
  the centre. Moving away releases them back into the lattice. Clicks ripple. As you
  leave the hero it gathers into a column on the right; on each project it disperses to draw
  that project's `backdrop` figure — a loss curve, an architecture diagram, benchmark bars,
  detection boxes — then gathers again before the next one.
- The work section is a **deck**: one project is pinned in the viewport at a time. Scrolling
  dissolves the current project out, leaves a short beat of empty background, then brings the
  next one in. Nothing scrolls past anything else.
- Each project's `backdrop` is the point cloud it assembles into, so the background carries the
  content instead of repeating the foreground chart.
- xLSTM's figure is **real data**: `training/xlstm_tinyshakespeare.py` trains the TinyShakespeare
  xLSTM (sLSTM + mLSTM, 3.6M parameters, 3 000 steps, batch 24, block 124) and writes the cross-entropy it
  measured every 100 steps; `assets/loss-data.js` holds that curve and the chart is drawn from it.
- The deck is disabled below 900 px wide, below 700 px tall, and under
  `prefers-reduced-motion` — there, the projects stack as normal sections.
- Hidden slides are `inert`, so keyboard focus never lands on an invisible project.
- Everything respects `prefers-reduced-motion`, and the field's render loop stops when the
  field is off-screen so the page doesn't burn CPU in a background tab.
