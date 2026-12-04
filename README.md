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

## Project structure

```
Plant-Nursery-Website/
├── index.html              # HTML template + Google Fonts + OG meta
├── babel.config.js         # Babel presets (env + react)
├── postcss.config.js       # Tailwind CSS plugin
├── webpack.config.js       # Webpack dev/prod build config
├── package.json            # Dependencies & scripts
├── README.md               # This file
├── dist/                   # Production build output (gitignored typically)
├── public/
│   ├── _redirects          # SPA fallback for static hosts
│   └── images/             # 26 botanical photographs (webp)
└── src/
    ├── main.jsx            # Entry: StrictMode + BrowserRouter
    ├── App.jsx             # App shell: loader, header, routes, footer, titles
    ├── index.css           # Tailwind imports + design tokens & custom animations
    ├── components/         # Reusable UI components (19 files)
    ├── data/
    │   └── content.js      # All content: plants, services, gallery, FAQs, features
    ├── pages/              # Route page components (10 files)
    ├── routes/
    │   └── AppRoutes.jsx   # Route definitions
    └── utils/
        └── cn.js           # clsx + tailwind-merge helper
```

### `src/components/` (19)

`Brand`, `Button`, `CtaBanner`, `CtaButton`, `Contact`, `FaqAccordion`, `Footer`, `Gallery`, `Header`, `Hero`, `Icons`, `LoadingScreen`, `Marquee`, `Motion`, `PageIntro`, `PageTransition`, `PlantCard`, `SmartImage`, `BotanicalOrb`, `BotanicalSculpture`

### `src/pages/` (10)

`HomePage`, `AboutPage`, `ContactPage`, `FaqsPage`, `GalleryPage`, `NotFoundPage`, `ProductDetailsPage`, `ProductsPage`, `ServicesPage`, `WhyChooseUsPage`

### `src/data/content.js`

Central content store exporting: `plants` (12 entries), `services` (5), `galleryPhotos` (12), `galleryCategories` (6), `plantCategories` (5), `features` (4), `faqs` (10), `faqCategories` (5), `photoCredits`.

## Key features

- **Loading screen** — font-aware progress bar with `LeafMark` brand animation; respects `prefers-reduced-motion`
- **Header** — scroll-aware blur, active link underlines, mobile drawer with Escape handling
- **Page transitions** — calm cross-fade/slide on route change via `AnimatePresence`
- **Scroll progress bar** — top-of-page indicator spring-driven by scroll
- **Skip to content** — keyboard-accessible skip link
- **Reduced motion** — all animations disabled when `prefers-reduced-motion: reduce` is set
- **Plant catalogue** — live search, category chips, sort (curated / A–Z / easiest / low light first), empty state
- **Product detail** — breadcrumb, care spec list (light, water, humidity, temperature, size, temperament), care note, tags, related plants, no-payment disclaimer
- **Gallery** — masonry grid, category filter, keyboard-accessible full-screen lightbox with prev/next and photographer credits
- **FAQs** — search + category filtering, grouped accordions, "still curious" contact CTA
- **Contact** — validated form that opens the user's email app (mailto), optional plant prefill from `/products/:slug?plant=`, copy-to-clipboard
- **3D botanical sculpture** — interactive layered-leaf study in the hero, lazy-loaded, falls back to a 2D mark without WebGL

## Accessibility

- Skip-to-content link, `aria-current` on active nav links, `aria-label`s on image buttons, focus management in modals/drawer, `prefers-reduced-motion` support, semantic headings, contrast-tested palette, `sr-only` screen-reader text.

## Credits

Project & photography credits live in the **Footer** (`Project & photography credits` details block). Botanical photography from Pexels contributors. Typefaces: Cormorant Garamond, Manrope, Inter (via Google Fonts).

Techstrota internship · Batch 2 · Mentor: Vidhi Patel.

Made together:
- Vicky — Home, Contact, Header, CTA, FAQs, Gallery
- Laxman — About, Services, Footer, Products, Why Choose Us

## License

Private project. All rights reserved.
