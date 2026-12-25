# AI TEA HOUSE — Grid Study 01

A redesign of the existing **Imitation Continued** scan archive. The production branch is unchanged.

## Layout system

Adapted from RYTR's outer 20-column page grid, not its random book layouts.

- 20 equal columns; the primary live area is columns 2–19 (grid lines 2 / 20).
- An 8px vertical baseline for spacing rather than a fixed-height page.
- Each section follows the same primary columns. Nested 18-column grids reproduce the live area's divisions.
- At 740px and below, the title, overview, diagram and scan groups share one vertical reading order.
- Add `?grid=1` to the URL, or press G, to see the working grid. The overlay does not intercept input.

## Contents

All existing project text, one workflow diagram link, nine original Kiri Engine scan links, and the project credits are retained. No additional content or randomized arrangement.

## Local preview

Serve this folder as a static site, e.g. `python3 -m http.server 8000`, and open `http://localhost:8000/`.

`grid.css` defines the reusable sheet system; `style.css` defines the archive's specific typography and composition. `grid.js` controls the development overlay.
