# Sprite pipeline: from ChatGPT Image to game-ready spritesheet

How the character sprite was made and embedded, so you can make your own.

## Pipeline overview

```
ChatGPT Image (generate character art)
   → Python: remove background (flood-fill, not simple threshold)
   → resize each frame to 128×160px
   → stitch 3 frames into a 384×160px spritesheet
   → base64-encode
   → embed directly in HTML as an <img>/canvas drawImage() source
```

## Step 1 — Generate the art

Use ChatGPT Image (or similar) to generate a simple side-view character in 2–3 poses (standing, running-A, running-B). School PE uniform, or whatever fits your context — this is the easiest part to personalise.

## Step 2 — Remove the background properly

**Don't use simple color-threshold removal** (e.g. "make all near-white pixels transparent") — it tends to eat into dark outlines and hair detail. Flood-fill from the image borders is much more reliable: it only removes background that's *connected* to the edges, leaving dark pixels inside the character (outlines, hair, shoes) untouched even if they're a similar shade to the background.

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

```python
frames = ['stand.png', 'run_a.png', 'run_b.png']
frame_w, frame_h = 128, 160

sheet = Image.new('RGBA', (frame_w * len(frames), frame_h), (0, 0, 0, 0))
for i, f in enumerate(frames):
    frame_img = Image.open(f).convert('RGBA').resize((frame_w, frame_h))
    sheet.paste(frame_img, (i * frame_w, 0), frame_img)

sheet.save('spritesheet.png')  # 384×160px for 3 frames
```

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

Then draw individual frames with canvas `drawImage()`, slicing the relevant 128×160 region out of the 384×160 sheet based on which frame (stand / run-A / run-B) the animation state calls for.

## Why base64 instead of a separate image file?

Because SLS's sandbox blocks all external URLs (see [sls-deployment.md](sls-deployment.md)) — everything has to live inside the single `index.html` file. Base64-encoding the spritesheet and embedding it as a data URI is the only way to keep a visual asset working once the game is inside SLS.

## File size note

A 384×160px 3-frame spritesheet typically base64-encodes to a reasonably small footprint. Keep your source art simple (flat colours, limited palette) — highly detailed or photographic sprites will bloat the base64 string and slow down loading on student iPads.
