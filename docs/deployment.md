# Deployment

## Build

```bash
npm run build
```

Produces a static site in `dist/`:
- Hashed JS/CSS bundles with code splitting and a runtime chunk
- Minified assets (Terser + css-minimizer)
- `public/` contents copied to the output root (including `images/` and `_redirects`)

## Static hosting

`dist/` is a static SPA. Deploy it to any static host (Netlify, Vercel, GitHub Pages, Cloudflare Pages, S3 + CloudFront, etc.).

### Important: SPA fallback

Client-side routes (e.g. `/products`, `/about`) must fall back to `index.html` on refresh. The repo includes `public/_redirects`:

```
/*    /index.html   200
```

Configure your host with the equivalent SPA rewrite rule so direct links and page refreshes work.

### Netlify

Use the included `_redirects` file (copied to `dist/` by CopyPlugin). No further config needed.

### Vercel

Add a `vercel.json` rewrite:

```json
{
  "rewrites": [{ "source": "/:path*", "destination": "/index.html" }]
}
```

### Cloudflare Pages

Add a `_routes.json` or use the Pages SPA fallback setting.

### GitHub Pages

Publish from the `dist/` folder and add a 404-based SPA fallback, or use a GitHub Action that serves `dist/` with a custom 404 redirect.

## Environment

The build reads `.env` via `dotenv-webpack`. No build-time secrets are required to run the site.

## Performance notes

- Images are `webp`, lazy-loaded by default (`SmartImage` uses `loading="lazy"`), eager only when `priority` is set (hero, above-the-fold)
- Fonts: Cormorant Garamond, Manrope, Inter from Google Fonts with `preconnect`
- `splitChunks` + `runtimeChunk` for caching efficiency
- `console` statements dropped in production builds
