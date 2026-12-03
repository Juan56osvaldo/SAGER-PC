# AGENTS.md (SAGER-PC)

Static, client-side web app (no build/test/lint tooling). Open HTML files directly in a browser (start at `login.html`).

## Run / verify (no commands)
- Run: open `login.html` in a browser (Windows: double-click). No server, no bundler.
- “Verify”: manual browser check of flows (login → dashboard → ventas/inventario/admin). No automated tests.
- Print: use browser Print from pages that call `window.print()` (e.g. Admin panel, ticket view).

## Repo layout (what matters)
- Entry UI: `login.html` → redirects to `index.html` (dashboard). Pages: `index.html`, `ventas-cotizaciones.html`, `inventario.html`, `admin.html`.
- Shared JS: `script.js` (used by `index.html`, `ventas-cotizaciones.html`). `inventario.html` and `admin.html` contain their own inline scripts (duplicated/variant logic) — check the page you edit.
- Styles: `Style.css` (disk). Most HTML links `style.css` (lowercase); `index.html` also loads `Script.js` (capital S). These are case-sensitive on Linux hosts — keep references consistent if deploying to web server.
- Assets: `IMG/` contains `Logo.png` and `icono corban.png` (note spaces/casing in filenames). Some HTML references use `IMG/logo.png` (lowercase) — mismatches can break images off Windows.
- No backend, no env files, no package manifests found.

## Data + auth quirks (do not guess)
- Persistence is `localStorage` only. Key patterns (verified in code):
  - Products: `productos` (array)
  - Sales history: `historialVentas_YYYY_MM`
  - Services history: `historialServicios_YYYY_MM`
  - Scheduled cleanup date: `fechaEliminacionProgramada` (YYYY-MM-DD); admin logic may auto-delete old history when due
  - Login sets `localStorage.usuarioNombre = ...`; `script.js` `cerrarSesion()` removes `usuarioActivo` then navigates to `login.html` (inconsistent keying) — do not assume session enforcement.
- Login credentials are configured in `login.html` (`VALID_USER` / `VALID_PASS` placeholders) — set local credentials before use; do not commit real credentials. No route guards on other pages.
- `ventas-cotizaciones.html` and `script.js` implement product autocomplete + ticket flow; inventory edits live in `inventario.html` (writes `productos`).

## Editing guidance
- Prefer minimal, page-scoped changes: if a feature only affects Ventas/Ticket, edit `ventas-cotizaciones.html` and/or `script.js` (shared). If it only affects Inventario/Admin, those pages have inline JS — edit there too (avoid assuming shared code).
- Be careful with filenames/casing in `<link>/<script>/<img>` paths (Windows is forgiving; deployment may not be). Align to actual disk names when changing paths.
- Do not invent build/test commands or frameworks; none exist in this repo.

## Existing instruction files
- None found (`AGENTS.md`, `CLAUDE.md`, `.cursor/rules/*`, `.github/copilot-instructions.md`, `opencode.json` not present).