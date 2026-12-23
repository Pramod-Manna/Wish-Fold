# Wishfold

Wishfold is a small, static greeting-card maker. It runs in a browser and can be hosted from a GitHub repository with GitHub Pages.

## Use it locally

Open `index.html` in a current browser. For the most reliable animated video download and share-link clipboard support, serve the folder over a local web server or use GitHub Pages.

## Publish with GitHub Pages

1. Create a GitHub repository and add the files in this folder to its root (or the root of a `docs` folder).
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select the branch and folder containing `index.html`, then save.
4. GitHub Pages will show the website URL when the first deployment is ready.

There is no build step, framework, server, or API key.

## What it includes

- A pinned, scroll-reversible introduction: the Wishfold cutout wordmark zooms outward to reveal the luminous backdrop, then the intro copy and sample cards rise and open in sequence.
- Story, occasion, details, maker, and closing sections use the same pinned scroll chapters, with reverse scroll replaying their reveals.
- The maker's left and right editor rails orbit clockwise around the large, uncropped card preview, then settle into place and pause for editing; reverse scroll plays the orbit back.
- Eight occasions, 14 paper colors, four visual templates, four lettering styles, three photo shapes, resizable text, sticker scale, movable stickers, and separate sticker placement for the cover and inside spread.
- Front-cover and inside editing tabs, a single-cover closed preview, open/close card animation, draggable and resizable text boxes, and live text editing.
- Local photo upload, visible preview, crop position and zoom controls, and browser-only autosave.
- Two MP4 video styles at a fixed 1080×1440 (3:4) portrait ratio: a calm isometric card opening, and a photo celebration video studio with up to six photos, draggable and resizable photo and message panels, personal message text, movable stickers, falling confetti, and animated lettering.
- Share link for the text, color, and sticker layout. Photo files are intentionally left out of share links and remain on the creator's device.

## Browser notes

Animated MP4 export uses the browser's H.264 WebCodecs encoder and loads Mediabunny on demand from esm.sh. It needs an internet connection and a browser with H.264 WebCodecs support. Video photos stay in memory in your browser and are not uploaded. Card content autosaves in the browser's local storage. Clearing site data clears that saved card.
