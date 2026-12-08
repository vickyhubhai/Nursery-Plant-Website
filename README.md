# Verdant — Luxury Botanical Atelier

A considered plant nursery introduction redesigned as a luxury botanical lifestyle experience. Cinematic greenery, honest plant care, and warm ivory-and-champagne interiors — built with React, Tailwind CSS, React Router, Framer Motion, and an interactive React Three Fiber botanical study.

## Live structure

The app is a single-page client-side router with 10 routes:

| Route | Page | Purpose |
|-------|------|---------|
| `/` | Home | Hero, marquee, atelier preview, featured plants, services preview, gallery preview, CTA banner |
| `/about` | About | Story, mission & vision, approach, journey timeline |
| `/products` | Products | Searchable, sortable, filterable plant catalogue |
| `/products/:slug` | Product Details | Full plant story, care specs, related plants, enquiry |
| `/services` | Services | Five service offerings, three-step process, what to expect |
| `/why-choose-us` | Why Choose Us | Standards, commitments, plant health |
| `/gallery` | Gallery | Filterable photo grid with full-screen lightbox viewer |
| `/faqs` | FAQs | Searchable, category-grouped accordion answers |
| `/contact` | Contact | Studio form (mailto), plant enquiry prefill, social links |
| `*` | Not Found | 404 with helpful navigation back into the site |

## Tech stack

- **React 19** — UI library
- **React Router DOM v7** — client-side routing
- **Framer Motion** — scroll, layout, and page-transition animations
- **Tailwind CSS 4** — utility-first styling with a custom botanical design token palette
- **Three.js + @react-three/fiber + @react-three/drei** — progressive 3D botanical sculpture (WebGL, gracefully degraded)
- **Webpack 5** — dev server (`:3000`) and production build with code splitting, minification, and asset copying
- **Babel** — JSX/ESM transpilation
- **PostCSS** — Tailwind CSS processing
- **clsx + tailwind-merge** — conditional class composition (`cn` helper)

## Getting started

```bash
# Install dependencies
npm install

# Start the dev server (opens on http://localhost:3000)
npm start

# Build for production
npm run build

# Serve the production build locally (optional)
npx serve dist
```

Scripts:

| Script | What it does |
|--------|--------------|
| `npm run dev` | Webpack dev server with HMR on port 3000 |
| `npm run start` | Same as dev, opens browser automatically |
| `npm run build` | Production build into `dist/` |

---

## Project structure

```
Plant-Nursery-Website/
├── index.html              # HTML template + Google Fonts + OG meta
├── babel.config.js         # Babel presets (env + react)
├── postcss.config.js       # Tailwind CSS plugin
├── webpack.config.js       # Webpack dev/prod build config
├── package.json            # Dependencies & scripts
├── package-lock.json       # Locked dependency tree
├── README.md               # This file
├── LICENSE                 # Project license
├── .gitignore              # Git ignore rules
├── netlify.toml            # Netlify build config + SPA redirect
├── dist/                   # Production build output (gitignored)
├── public/
│   ├── _redirects          # SPA fallback for static hosts
│   └── images/             # 26 botanical photographs (webp)
│       ├── about-nursery.webp
│       ├── about-palm.webp
│       ├── aloe-vera.webp
│       ├── cta-canopy.webp
│       ├── fiddle-leaf.webp
│       ├── gallery-fern.webp
│       ├── gallery-gardener.webp
│       ├── gallery-greenhouse.webp
│       ├── gallery-interior.webp
│       ├── gallery-lily.webp
│       ├── gallery-vines.webp
│       ├── hero-interior.webp
│       ├── hero-monstera.webp
│       ├── jade-plant.webp
│       ├── leaf-detail.webp
│       ├── leaf-shadow.webp
│       ├── monstera.webp
│       ├── peace-lily.webp
│       ├── rubber-plant.webp
│       ├── service-arrange.webp
│       ├── service-care.webp
│       ├── service-consult.webp
│       ├── service-garden.webp
│       ├── service-office.webp
│       ├── snake-plant.webp
│       ├── zz-plant.webp
└── src/
    ├── main.jsx            # Entry: StrictMode + BrowserRouter
    ├── App.jsx             # App shell: loader, header, routes, footer, titles
    ├── index.css           # Tailwind imports + design tokens & custom animations
    ├── components/         # Reusable UI components (19 files)
    │   ├── BotanicalOrb.jsx
    │   ├── BotanicalSculpture.jsx
    │   ├── Brand.jsx
    │   ├── Button.jsx
    │   ├── Contact.jsx
    │   ├── CtaBanner.jsx
    │   ├── FaqAccordion.jsx
    │   ├── Footer.jsx
    │   ├── Gallery.jsx
    │   ├── Header.jsx
    │   ├── Hero.jsx
    │   ├── Icons.jsx
    │   ├── LoadingScreen.jsx
    │   ├── Marquee.jsx
    │   ├── Motion.jsx
    │   ├── PageIntro.jsx
    │   ├── PageTransition.jsx
    │   ├── PlantCard.jsx
    │   └── SmartImage.jsx
    ├── data/
    │   └── content.js      # All content: plants, services, gallery, FAQs, features
    ├── pages/              # Route page components (10 files)
    │   ├── AboutPage.jsx
    │   ├── ContactPage.jsx
    │   ├── FaqsPage.jsx
    │   ├── GalleryPage.jsx
    │   ├── HomePage.jsx
    │   ├── NotFoundPage.jsx
    │   ├── ProductDetailsPage.jsx
    │   ├── ProductsPage.jsx
    │   ├── ServicesPage.jsx
    │   └── WhyChooseUsPage.jsx
    ├── routes/
    │   └── AppRoutes.jsx   # Route definitions (10 routes + 404)
    └── utils/
        └── cn.js           # clsx + tailwind-merge helper
```

### Root configuration files

| File | What it does |
|------|--------------|
| `index.html` | Shell HTML page that mounts `#root`. Loads Google Fonts (Cormorant Garamond, Manrope, Inter), sets OG meta tags, theme color, favicon, and page title. |
| `babel.config.js` | Babel configuration. Uses `@babel/preset-env` (targets modern browsers, no IE11/Opera Mini) and `@babel/preset-react` with automatic runtime for JSX/ESM transpilation. |
| `postcss.config.js` | PostCSS plugin config. Runs `@tailwindcss/postcss` to process Tailwind CSS 4 utilities. |
| `webpack.config.js` | Webpack 5 build config. Entry `./src/main.jsx`, output to `dist/` with hashed filenames, `HtmlWebpackPlugin`, `MiniCssExtractPlugin`, `CopyPlugin` (copies `public/`), `Dotenv`, Terser + CSS minimizer, split chunks, runtime chunk. Dev server on port 3000 with HMR and `historyApiFallback`. Alias `@` → `src/`. |
| `package.json` | Project manifest. Name `verdant-botanical-atelier`, scripts (`dev`, `start`, `build`), and all production/dev dependencies. |
| `package-lock.json` | Locked dependency versions for reproducible installs. |
| `netlify.toml` | Netlify deployment config: build command `npm run build`, publish dir `dist`, Node 22, and SPA fallback redirect (`/*` → `/index.html`). |
| `.gitignore` | Ignores `node_modules/`, `dist/`, `build/`, `.env*`, logs, and `.DS_Store`. |
| `LICENSE` | Project license file. |

### `src/` — application source

#### `src/main.jsx`
Application entry point. Renders the app inside `React.StrictMode` and `BrowserRouter`, mounts into `document.getElementById("root")`, and imports the global `./index.css`. This is the root of the React tree.

#### `src/App.jsx`
App shell. Owns:
- **Loading state** — shows `LoadingScreen` until fonts/window load (skipped under `prefers-reduced-motion`).
- **Scroll progress bar** — spring-driven top-of-page indicator via `framer-motion` `useScroll`/`useSpring`.
- **Route manager** — scroll restoration (`manual`), hash-based smooth scrolling, and document title management per route (including dynamic product titles).
- **Layout** — `Skip to content` link, grain overlay, `Header`, route outlet wrapped in `AnimatePresence`/`PageTransition`, and `Footer`.
- **Reduced motion** — announces to screen readers when reduced motion is enabled.

#### `src/index.css`
Global styles and design system. Imports Tailwind CSS 4, defines `@theme` custom tokens:
- **Colors**: ivory (`#f4efe6`), beige, porcelain, cream, forest/charcoal (`#242321`), champagne/gold (`#c5a477`), champagne-deep, taupe, earth, botanical, sage.
- **Fonts**: `Cormorant Garamond` (serif), `Manrope`/`Inter` (sans), `Inter` (label).
- **Easing**: `--ease-botanical` cubic-bezier.
Plus custom utilities and keyframes: `.grain` (paper grain overlay), `.container-edge`, `.eyebrow`, `.serif-display`, `.section-display`, `.body-copy`, `.hairline`, `.nav-link` (animated underline), marquee/spin/leaf-sway animations, `.button-fill`, `.card-sheen`, and `prefers-reduced-motion` overrides.

#### `src/utils/cn.js`
Tiny class-composition helper. Combines `clsx` (conditional classes) and `tailwind-merge` (deduplicates conflicting Tailwind classes). Exported as `cn(...inputs)` and used across components for dynamic class lists.

#### `src/routes/AppRoutes.jsx`
Route registry. Defines all 10 client-side routes plus a `*` catch-all fallback to `NotFoundPage`. Uses the `@` alias to import pages from `src/pages/`. This is the single source of truth for route → component mapping.

### `src/components/` — reusable UI (19 files)

| Component | Purpose |
|-----------|---------|
| `Brand.jsx` | Brand mark: `LeafMark` SVG + "Verdant Botanical Atelier" text, with compact/light variants. Used in Header and Footer. |
| `Button.jsx` | Action buttons: `CtaButton` (rounded-full, variants: forest/cream/outline/outline-light, animated arrow) and `TextLink` (underline grow on hover). |
| `CtaBanner.jsx` | Dark call-to-action band ("Make room for something natural") with contact + explore links. Used on Home. |
| `Contact.jsx` | Validated mailto contact form with plant prefill from query param, inline errors, character counter, copy-to-clipboard. Used on `/contact`. |
| `FaqAccordion.jsx` | Numbered accordion items with expand/collapse animation. Used on `/faqs`. |
| `Footer.jsx` | Site footer: brand mark, studio description, link groups (Explore / The studio), mailto, social icons (Instagram, Pinterest), back-to-top, copyright. |
| `Gallery.jsx` | Masonry photo grid (`GalleryGrid`) with in-view reveal, hover zoom, plus icon, and a full-screen keyboard-accessible lightbox (prev/next/close, Escape, arrow keys, tab trap, photographer credit). Used on `/gallery`. |
| `Header.jsx` | Fixed top navigation: scroll-aware blur, active link underlines, "Explore" CTA, mobile drawer with Escape handling, focus trap, body scroll lock. |
| `Hero.jsx` | Landing hero: pointer-parallax photo + text, scroll-driven movement, rotating seal, info card, signature no. 01, CTA buttons, scroll hint. |
| `Icons.jsx` | 16 SVG icons (ArrowUpRight, ArrowRight, ArrowLeft, ArrowDown, ArrowUp, LeafIcon, SunIcon, DropIcon, RootsIcon, CareIcon, HomeIcon, SproutIcon, ScissorsIcon, MenuIcon, CloseIcon, PlusIcon, MinusIcon, CheckIcon, MailIcon, InstagramIcon, PinterestIcon, QuoteMark) plus `featureIcon(name)` mapper for leaf/roots/care/home. |
| `LoadingScreen.jsx` | Font-aware progress bar, `LeafMark` spinner, "Something beautiful is growing" line. Completes when fonts + window load; respects `prefers-reduced-motion`. |
| `Marquee.jsx` | Scrolling band of brand phrases (Thoughtfully grown, Naturally beautiful, …), bidirectional animation. |
| `Motion.jsx` | Motion utilities: `Reveal` (fade-up on scroll, `once` option, `botanicalEase`), `MaskedLines` (staggered headline reveal behind overflow mask), `SectionTag` (numbered eyebrow tag), and shared `botanicalEase` cubic-bezier. |
| `PageIntro.jsx` | Shared masthead for inner pages: breadcrumb, eyebrow, masked-line headline, description, meta chips, cinematic image band with caption. Light and dark variants. |
| `PageTransition.jsx` | `AnimatePresence` route wrapper — fade/slide in on entry, shorter exit; skipped under reduced motion. |
| `PlantCard.jsx` | Plant card: image with gradient overlay, category badge, name, latin, light/water specs, details link. Used on Home and Products. |
| `SmartImage.jsx` | Eager/lazy image component with load/error states; shows a botanical leaf fallback on failure. Supports `priority` for above-the-fold images. |
| `BotanicalOrb.jsx` | Progressive WebGL study. Mounts only on desktop + fine pointer + WebGL + not reduced-motion; falls back to 2D `LeafMark`. |
| `BotanicalSculpture.jsx` | React Three Fiber canvas with a rotating leaf rosette, stem, brass orbit rings, and ambient/hemisphere/directional/point lights. Interactive 3D botanical study in the hero. |

### `src/data/content.js` — single content source (599 lines)

All site content is static (no CMS, no API). This file exports:

| Export | Count | Description |
|--------|-------|-------------|
| `plants` | 12 | Plant objects: slug, name, latin, image, alt, blurb, description, longDescription[], difficulty, light, water, humidity, temperature, category, categoryLabel, tags[], featured, beginnerFriendly, lowLight, size, careNote, credit |
| `services` | 5 | Service objects: number, title, strapline, description, image, alt, points[] |
| `galleryPhotos` | 12 | Photo objects: src, alt, caption, location, credit, ratio (landscape/portrait), category |
| `features` | 4 | Feature objects: number, title, copy, icon (leaf/roots/care/home) |
| `faqs` | 10 | FAQ objects: question, answer, category |
| `faqCategories` | 5 | Filter chips: All, Beginner plants, Water & light, Everyday care, The studio |
| `plantCategories` | 5 | Filter chips: All, Tropical, Foliage, Flowering, Succulents |
| `galleryCategories` | 6 | Filter chips: All, Under glass, Living interiors, Botanical details, Nursery life |

Featured plants (home carousel): Monstera Deliciosa, Snake Plant, Peace Lily, Fiddle Leaf Fig, Aloe Vera, Bird of Paradise, ZZ Plant.

To update content, edit `src/data/content.js` and save — changes reflect on next dev reload or production build. Images live in `public/images/` (26 webp files) referenced by root-relative path (e.g. `/images/monstera.webp`).

### `src/pages/` — route page components (10 files)

| Page | Route | Purpose |
|------|-------|---------|
| `HomePage.jsx` | `/` | Landing: hero, marquee, about preview, why highlights, featured plants, services preview, gallery preview, CTA banner |
| `AboutPage.jsx` | `/about` | Atelier story: PageIntro masthead, philosophy blockquote, mission & vision cards, 4 feature approach cards, journey timeline |
| `ProductsPage.jsx` | `/products` | Searchable plant catalogue: live search, category filter chips, sort dropdown, result count, responsive grid, empty state, disclaimer |
| `ProductDetailsPage.jsx` | `/products/:slug` | Single plant: breadcrumb, hero image, name/latin/blurb/long description, care spec list (light/water/humidity/temperature/size/temperament), care note, tags, related plants, enquiry CTA |
| `ServicesPage.jsx` | `/services` | Service offerings: PageIntro, 5 service cards with images/points, 3-step "How it works", "What to expect" honest advice |
| `WhyChooseUsPage.jsx` | `/why-choose-us` | Studio standards: 4 feature cards, 4 commitments, plant health maintenance checklist (root/leaf/seasonal rhythm) |
| `GalleryPage.jsx` | `/gallery` | Visual field guide: dark PageIntro, category filter, masonry grid, full-screen lightbox with credits |
| `FaqsPage.jsx` | `/faqs` | Searchable + category-filtered FAQs: grouped accordions (no filter) vs flat (filtered), "still curious" CTA |
| `ContactPage.jsx` | `/contact` | Studio enquiry: left inbox/social, right validated form (name/email/subject/message ≤600 chars), optional plant prefill from `?plant=`, mailto submit |
| `NotFoundPage.jsx` | `*` | 404: "Nothing grows here.", LeafMark illustration, helpful navigation links, return-home CTA |

### `public/` — static assets

| Path | Purpose |
|------|---------|
| `public/_redirects` | SPA fallback rule (`/* /index.html 200`) copied to `dist/` by CopyPlugin so direct links/refreshes work on static hosts |
| `public/images/` | 26 botanical photographs in WebP format, lazy-loaded by `SmartImage`, credited per-image in content data |

### `dist/` — production build output

Generated by `npm run build`. Contains hashed JS/CSS bundles, extracted CSS, runtime chunk, split chunks, and copied `public/` contents. Gitignored. Ready to deploy to any static host (Netlify, Vercel, GitHub Pages, Cloudflare Pages, S3 + CloudFront).

---

## Key features

- **Loading screen** — font-aware progress bar with `LeafMark` brand animation; respects `prefers-reduced-motion`.
- **Header** — scroll-aware blur, active link underlines, mobile drawer with Escape handling and focus trap.
- **Page transitions** — calm cross-fade/slide on route change via `AnimatePresence`.
- **Scroll progress bar** — spring-driven top-of-page indicator.
- **Skip to content** — keyboard-accessible skip link.
- **Reduced motion** — all animations disabled when `prefers-reduced-motion: reduce` is set.
- **Plant catalogue** — live search, category chips, sort (curated / A–Z / easiest / low light first), empty state.
- **Product detail** — breadcrumb, care spec list (light, water, humidity, temperature, size, temperament), care note, tags, related plants, no-payment disclaimer.
- **Gallery** — masonry grid, category filter, keyboard-accessible full-screen lightbox with prev/next and photographer credits.
- **FAQs** — search + category filtering, grouped accordions, "still curious" contact CTA.
- **Contact** — validated form that opens the user's email app (mailto), optional plant prefill from `/products/:slug?plant=`, copy-to-clipboard.
- **3D botanical sculpture** — interactive layered-leaf study in the hero, lazy-loaded, falls back to a 2D mark without WebGL.

## Accessibility

- Skip-to-content link, `aria-current` on active nav links, `aria-label`s on image buttons, focus management in modals/drawer, `prefers-reduced-motion` support, semantic headings, contrast-tested palette, `sr-only` screen-reader text, keyboard-navigable lightbox and mobile drawer.

## Deployment

`dist/` is a static SPA. Deploy to any static host. Critical: client routes must fall back to `index.html` on refresh (SPA rewrite). The repo includes `public/_redirects` for Netlify; use `vercel.json` rewrites for Vercel, or the host's SPA fallback setting for Cloudflare Pages/GitHub Pages.

## License

Private project. All rights reserved.
