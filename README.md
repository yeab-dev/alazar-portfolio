# Alazar Wondwosen — Portfolio

One-page portfolio for an AI video production specialist. Plain HTML, CSS and JavaScript — no build step.

## Hover-to-play videos

Each project card plays a muted preview loop on hover (on touch screens, the card most in view plays). The play button opens the full video with sound in a lightbox.

## Replacing the placeholder media

| What | Where |
|---|---|
| Card preview clips | `assets/videos/<id>.mp4` (`rh`, `hinote`, `cu29`, `farsk`, `zenovate`, `alpenfaser`, `showreel`) |
| Card still frames | `assets/posters/<id>.jpg` (same ids) |
| Hero image | `assets/hero.jpg` |
| Contact background | `assets/cta.jpg` |

Keep preview clips short and small:

```bash
ffmpeg -i in.mp4 -t 8 -vf scale=-2:720 -an -c:v libx264 -crf 28 -movflags +faststart out.mp4
```

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server
```
