# Portfolio — 3 directions

Three standalone previews of the same portfolio content. No build step, no dependencies.

| File | Direction | Feel |
|---|---|---|
| `index.html` | — | Chooser page |
| `backgrounds.html` | A · backgrounds | Compare the three quieter background tests |
| `a-instrument-grid.html` | A · **halftone grid** | Regular dot lattice, warp + swirl under the cursor, ripple on click. Red accent. |
| `a-instrument-dust.html` | A · **dust** | A hundred faint grains; cursor lifts and warms them. Red accent. |
| `a-instrument-flow.html` | A · **flow** | 74 particles on a slow noise field with short trails; cursor bends the flow. Red accent. |
| `a-instrument-red.html` | A · node network | Previous version — linked nodes, lens, reticle. Kept for reference. |
| `a-instrument.html` | A · node network | Same, green accent. |
| `b-thread.html` | B · Thread | Warm paper, serif, editorial. A single thread draws itself down the page as you scroll. |
| `c-latent.html` | C · Latent | 3D point lattice, depth fog, camera flight between project regions. |

## View

Double-click `index.html`, or:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Interaction (direction A)

- **Move** the pointer over the hero → points bend toward it (a lens, not a magnet), the 12 nearest light up red, and the status bar reads `lens · N nodes`.
- **Drag** → stirs nearby points; they drift back on a weak spring.
- **Click / hold** → a shockwave ring pushes points outward; holding compresses the field further.
- **Scroll** → the whole field collapses into a horizontal "context window" bar and fades behind the project list.

## Notes

- All four projects are populated: xLSTM-pytorch, LeFFM-1.7B, Luciole-115M, Minecraft player detection.
- Motion is canvas 2D / CSS only — no GSAP, no WebGL, no CDN.
- Each page respects `prefers-reduced-motion`.
- Placeholder content to confirm: LeFFM details, Minecraft project metrics, email address.
