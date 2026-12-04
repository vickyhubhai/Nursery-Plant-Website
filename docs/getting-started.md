# Getting Started

## Prerequisites

- Node.js (v18+ recommended)
- npm

## Install

```bash
cd Plant-Nursery-Website
npm install
```

## Run the dev server

```bash
npm run dev        # http://localhost:3000 with HMR
npm run start      # same, opens browser automatically
```

The dev server uses Webpack 5 with `historyApiFallback`, so direct links to client routes refresh correctly.

## Build for production

```bash
npm run build
```

Output goes to `dist/`. The build minifies JS (Terser) and CSS (css-minimizer), splits chunks, extracts CSS, hashes asset filenames for cache busting, and copies `public/` into the output root.

## Scripts

| Script | Command | Purpose |
|--------|---------|---------|
| `dev` | `webpack serve --mode development` | Dev server on port 3000 |
| `start` | `webpack serve --mode development --open` | Dev server + open browser |
| `build` | `webpack --mode production` | Production build to `dist/` |

## Environment

The build loads `.env` via `dotenv-webpack`. No secrets are required to run the site; all content is static in `src/data/content.js`.
