# Sprite pipeline: from ChatGPT Image to game-ready spritesheet

How the character sprite was made and embedded, so you can make your own.

## Pipeline overview

```
ChatGPT Image (generate character art on a magenta #FF00FF background)
   → Python: chroma-key the magenta out
   → scale every pose by ONE shared factor, drop each into a 128×160 cell
   → stitch 5 frames into a 640×160px spritesheet
   → base64-encode
   → embed directly in HTML as an <img>/canvas drawImage() source
```

The sheet holds five poses in this order:

| # | Pose | Used when |
|---|------|-----------|
| 0 | stand | on the ground, not moving |
| 1 | walk-A | on the ground, moving (alternates with 2) |
| 2 | walk-B | on the ground, moving |
| 3 | jump | airborne |
| 4 | fall | out of lives — the death fall |

`NFR` and `FR` near the top of the sprite section in `index.html` are the only
places the frame count and pose order are written down; change those two lines
and the rest of the renderer follows.

## Step 1 — Generate the art

Use ChatGPT Image (or similar) to generate a side-view character, one pose per generation so the scale doesn't drift. School PE uniform, or whatever fits your context — this is the easiest part to personalise.

Two things in the prompt do most of the work:

- **Ask for a solid magenta `#FF00FF` background.** A colour that appears nowhere on the character keys out cleanly, which beats trying to separate a white or transparent background from white shoes and highlights.
- **Ask for one connected silhouette** — "hair merged into the head, no background-coloured line, gap or outline between body parts, no floating pieces". Generated art often draws thin background-coloured seams at the neck, waist and knees; keying those out leaves the character in visibly separate pieces, and patching it afterwards smears the pixels.

## Step 2 — Remove the background

With a magenta background this is a plain colour test — no flood-fill needed, and it also clears magenta trapped *inside* the outline (between the ankles, under a bent knee) that a border flood-fill can never reach:

```python
from PIL import Image
import numpy as np

img = Image.open('pose.png').convert('RGB')
p = np.array(img).astype(int)
r, g, b = p[..., 0], p[..., 1], p[..., 2]

# magenta = red and blue both far above green; nothing on the character is
bg = (r - g > 45) & (b - g > 45) & (g < 140)

rgba = np.dstack([p, np.where(bg, 0, 255)]).astype(np.uint8)
Image.fromarray(rgba).save('pose_transparent.png')
```

Before downscaling, bleed the character's colours outward into the transparent
area a few pixels. Without it the resize averages background into the edge and
leaves a magenta halo:

```python
filled, known = rgb.copy(), ~bg
for _ in range(10):
    for dy, dx in ((1,0), (-1,0), (0,1), (0,-1)):
        take = np.roll(known, (dy,dx), (0,1)) & ~known
        filled[take] = np.roll(filled, (dy,dx), (0,1))[take]
        known |= take
```

Then resize the colour and alpha channels separately with LANCZOS and merge them.

**If your background isn't magenta**, flood-fill from the image borders instead of thresholding: it only removes background *connected* to the edges, so dark pixels inside the character (outlines, hair, shoes) survive even when they're close to the background shade.

```python
from PIL import Image
import numpy as np
from scipy import ndimage

img = Image.open('sprite_raw.png').convert('RGBA')
arr = np.array(img)

# Build a mask of "dark" pixels (adjust threshold to your art)
dark_mask = arr[:, :, :3].sum(axis=2) < 200  # tune this threshold

# Label connected regions of dark pixels
labels, n = ndimage.label(dark_mask)

# Find which labels touch the image border — those are background, not character
border_labels = set(labels[0, :]) | set(labels[-1, :]) | set(labels[:, 0]) | set(labels[:, -1])
border_labels.discard(0)

# Zero out alpha only for border-connected dark regions
for lbl in border_labels:
    arr[labels == lbl, 3] = 0

Image.fromarray(arr).save('sprite_transparent.png')
```

## Step 3 — Resize and stitch into a spritesheet

**Scale every pose by the same factor** — don't resize each one to fill its cell.
Poses have different proportions (the jump tucks the legs up, the fall is wide and
short), so stretching each to the cell makes the character grow and shrink as it
animates. Pick the factor from the tallest pose and apply it to all of them:

```python
frames = ['stand.png', 'walk_a.png', 'walk_b.png', 'jump.png', 'fall.png']
cell_w, cell_h, base = 128, 160, 158     # base = feet line inside the cell

crops = [trim_to_content(Image.open(f).convert('RGBA')) for f in frames]
scale = 150 / max(c.height for c in crops)   # tallest pose fills 150 of 160px

sheet = Image.new('RGBA', (cell_w * len(crops), cell_h), (0, 0, 0, 0))
for i, c in enumerate(crops):
    nw, nh = round(c.width * scale), round(c.height * scale)
    r = c.resize((nw, nh), Image.LANCZOS)
    sheet.alpha_composite(r, (i * cell_w + (cell_w - nw) // 2, base - nh))

sheet.save('spritesheet.png')  # 640×160px for 5 frames
```

Where a pose sits inside its cell doesn't actually matter — `measureSprite()` in
the game re-measures each frame's real bounding box on load and anchors on the
head — but keeping the feet on a common baseline makes the sheet easy to eyeball.

## Step 4 — Base64-encode and embed

```python
import base64
with open('spritesheet.png', 'rb') as f:
    b64 = base64.b64encode(f.read()).decode('ascii')
print(f'data:image/png;base64,{b64}')
```

Paste the resulting string directly as the `src` of an `Image()` object in your JavaScript:

```javascript
const sprite = new Image();
sprite.onload = () => { spriteLoaded = true; };
sprite.src = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...'; // your string here
```

Then draw individual frames with canvas `drawImage()`, slicing the relevant 128×160 region out of the 640×160 sheet based on which pose the player state calls for (see the table at the top).

## Why base64 instead of a separate image file?

Because SLS's sandbox blocks all external URLs (see [sls-deployment.md](sls-deployment.md)) — everything has to live inside the single `index.html` file. Base64-encoding the spritesheet and embedding it as a data URI is the only way to keep a visual asset working once the game is inside SLS.

## File size note

A 640×160px 5-frame spritesheet base64-encodes to roughly 120KB of text inside the HTML. Keep your source art simple (flat colours, limited palette) — highly detailed or photographic sprites will bloat the base64 string and slow down loading on student iPads.
