# Site templates

`golden/render.mjs` contains the new design's page transformation. All of its
CSS and browser assets live in `assets/themes/golden/` (including
`tokens.css`, `redesign.css`, and the other Golden-only stylesheets injected
by `render.mjs`) — nothing Golden-specific lives under `assets/css/`. The
static builder renders shared content once, then applies this transformation
for the `/golden/` routes.

The original template remains in Jekyll's conventional `_layouts/` and
`_includes/` directories, with `assets/css/site.css`, `assets/css/ribbon-menu.css`,
and `assets/js/site.js` — the only stylesheets shared by every page regardless
of theme. Keeping these paths preserves the existing GitHub Pages build.
Golden extends this base, so edit Golden-specific appearance in its theme
folder.

Portfolio data, project pages, and game engines are shared rather than copied.
See `docs/DESIGN.md` for editing and local preview instructions.

Production (`npm run build`) publishes Golden at `/` and the original at
`/original/`, with `/golden/` retained as an alias.
