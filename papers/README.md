# papers/

Put paper PDFs here, then add one line to `assets/data.js`:

```js
{ kind: "PDF · 2026", title: "Luciole-115M: …", note: "8 pages · preprint",
  href: "papers/luciole.pdf" }
```

Notes:

- File names become URLs — use lowercase, no spaces (`luciole-115m.pdf`).
- The link opens in the browser; browsers embed PDFs, so nothing else is needed.
- Keep PDFs under ~25 MB — that's the GitHub Pages soft limit per file.
- If you want a citation block later, add `authors` / `venue` fields to the entry and
  the paper row will have room for them.
