# Niti Web

Standalone web deployment of the **Niti** landing showcase and interactive CA workstation preview (sourced from [`atharhive/niti`](https://github.com/atharhive/niti)).

- **Landing Experience (`WelcomePage`):** Scroll-choreographed Docking Blueprint Runway with an interactive 3D cube, deterministic FY 2025-26 pipeline beam, AIS interest variance comparator, and Obsidian / Warm Stone dual themes.
- **Interactive Workbench Demo:** Launches straight into the browser-simulated CA desk when no local Python sidecar is running on `127.0.0.1:8642` (or connects automatically when paired with the local desktop sidecar).

## Development

```bash
npm install
npm run dev
```

## Build & Verification

```bash
npm run typecheck
npm test
npm run build
```

Deploy `dist/` directly on **Vercel**, **Netlify**, **Cloudflare Pages**, or any static host (`vercel.json` and `public/_redirects` included).
