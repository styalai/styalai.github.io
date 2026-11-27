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
  site.js             renders rows + status bar
  grid.js             the halftone background
/papers               paper PDFs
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

Copy a block in `assets/data.js`:

```js
{
  title: "Project name",
  metrics: ["115M params", "2.9B tokens"],   // right column, short
  desc: "One or two sentences — what it is and what is notable.",
  tags: ["LLM", "Pretraining"],
  links: [{ label: "GitHub", href: "https://…" }],
  spark: 2                                    // optional: loss-curve seed
}
```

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
- The background is a halftone lattice (27 px) that warps under the cursor and ripples on
  click. On scroll it evaporates: a wave leaves from the bottom, each dot lifts, shrinks and
  dies, and the page ends up completely clean — no ghost of the field behind the work.
- Everything respects `prefers-reduced-motion`, and the render loop stops when the field is
  off-screen so the page doesn't burn CPU in a background tab.
