# Orbit — 3D Image Gallery

An interactive six-photo gallery built with HTML, CSS 3D transforms and vanilla JavaScript. Orbit modernises a rotating image box into a responsive studio interface.

## Features
- Automatic horizontal rotation and vertical tilt with play/pause and adjustable speed
- Two-axis drag-to-rotate, keyboard navigation and individual face selection
- Adjustable viewing tilt, reset and expanded viewer
- Local photo replacement (no upload to a server)
- Responsive layout and reduced-motion preference support

## Run locally

Open `index.html` in a modern browser or use VS Code Live Server. No PHP, database or dependencies are required.

Keep your six photographs in `images/` beside `index.html`:

- `Profile.jpg`
- `Rosu.jpg`
- `dharan.jpg`
- `third.jpg`
- `top.jpg`
- `bottom.jpg`

The original uppercase `Images/` folder is also supported. Filenames are case-sensitive on most web hosts. Missing images show abstract sample artwork. Use **Add your photos** to replace the selected face with one photo, or the first six faces with multiple photos. Changes are temporary, local to the current browser session and are not uploaded or saved. Use **Restore originals** to return to the project files.

## Deployment

Publish `index.html`, `style.css`, `script.js` and your image folder to any static hosting platform, such as GitHub Pages or InfinityFree. Only publish photos you have permission to share.

**Author:** Roshan Khatiwada

Use the up/down arrow keys while the viewer is focused to select the top/bottom faces. Vertical tilt is limited to ±90° so all six faces can be viewed without turning the cube upside down.
