# NELS Training Management Portal (demo)

Static Next.js build hosted on GitHub Pages. There is no backend: demo data is seeded
in the browser on first load and every change is saved to that browser's `localStorage`
(see `src/lib/store.ts`). Clear site data to reset.

## Local development

```bash
npm install
npm run dev                     # http://localhost:3000
```

## Deploy

Pushing to `main` runs `.github/workflows/deploy-pages.yml`, which builds the static
export (`out/`) with the repo's base path and publishes it to GitHub Pages.
One-time setup: **Settings → Pages → Source: GitHub Actions**.
