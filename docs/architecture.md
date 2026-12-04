# Architecture

## Overview

Verdant is a client-side rendered single-page application. The browser loads `index.html`, which mounts `#root` via `src/main.jsx` inside a `BrowserRouter`. `src/App.jsx` is the app shell and owns the loading screen, header, route manager, page transitions, footer, scroll-progress bar, and document-title management.

## Entry & routing

- `src/main.jsx` — `StrictMode` > `BrowserRouter` > `App`
- `src/App.jsx` — app shell; manages loading state, scroll restoration, hash scrolling, page titles
- `src/routes/AppRoutes.jsx` — 10 `Route` definitions plus a `*` fallback to `NotFoundPage`

Route alias `@` resolves to `src/` (webpack `resolve.alias`).

## Pages (10)

Each page lives in `src/pages/` and is a self-contained route component:

1. `HomePage` — landing: hero, marquee, about preview, why highlights, featured plants, services preview, gallery preview, CTA banner
2. `AboutPage` — story, mission & vision, approach (4 features), journey timeline
3. `ProductsPage` — catalogue with search, category filter, sort, empty state
4. `ProductDetailsPage` — single plant with care specs, related plants, enquiry CTA
5. `ServicesPage` — 5 services, 3-step process, what-to-expect list
6. `WhyChooseUsPage` — standards, commitments, plant health maintenance
7. `GalleryPage` — masonry photo grid + full-screen lightbox
8. `FaqsPage` — searchable, category-grouped accordion
9. `ContactPage` — mailto form with validation and optional plant prefill
10. `NotFoundPage` — 404 with helpful links

## Data layer

All copy and assets live in `src/data/content.js` (no CMS, no API). Exports:

- `plants` — 12 plant objects (slug, name, latin, image, blurb, description, longDescription, difficulty, light, water, humidity, temperature, category, tags, featured, beginnerFriendly, lowLight, size, careNote, credit)
- `services` — 5 service objects (number, title, strapline, description, image, alt, points[])
- `galleryPhotos` — 12 photo objects (src, alt, caption, location, credit, ratio, category)
- `features` — 4 feature objects (number, title, copy, icon)
- `faqs` — 10 FAQ objects (question, answer, category)
- `plantCategories`, `galleryCategories`, `faqCategories` — filter lists
- `photoCredits` — photographer attributions

## Components (19)

Reusable UI in `src/components/`:

- Layout/shell: `Header`, `Footer`, `PageIntro`, `PageTransition`, `LoadingScreen`, `Marquee`, `CtaBanner`
- Navigation/actions: `Button` (`CtaButton`, `TextLink`), `Brand` (`LeafMark`)
- Content display: `Hero`, `Gallery` (`GalleryGrid`), `PlantCard`, `SmartImage`, `Contact`, `FaqAccordion`
- Motion utilities: `Motion` (`Reveal`, `MaskedLines`, `SectionTag`, `botanicalEase`)
- Icons: `Icons` (16 SVG icons + `featureIcon` mapper)
- 3D: `BotanicalOrb` (progressive WebGL), `BotanicalSculpture` (React Three Fiber leaf rosette)

## Styling

Tailwind CSS 4 via `@tailwindcss/postcss`. Design tokens live in `src/index.css` `@theme`: ivory/forest/champagne/botanical palette, Cormorant Garamond (serif) & Manrope/Inter (sans). Custom utilities: `.grain`, `.container-edge`, `.eyebrow`, `.serif-display`, `.section-display`, `.body-copy`, `.hairline`, `.nav-link`, marquee/spin/leaf-sway keyframes, `.button-fill`, `.card-sheen`.

Accessibility: `prefers-reduced-motion` disables all animations; skip-to-content link; focus-visible outlines; `sr-only` text.

## Build tooling

Webpack 5: babel-loader (JS/JSX), css/postcss loaders, asset modules (images/fonts), `HtmlWebpackPlugin`, `MiniCssExtractPlugin`, `CopyPlugin` (public/), `Dotenv`, `TerserPlugin`, `CssMinimizerPlugin`, `splitChunks` + `runtimeChunk`. Dev server on port 3000 with HMR.
