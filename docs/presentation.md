# Project Presentation — Verdant: Luxury Botanical Atelier

Slide-deck outline for a project walkthrough. Each slide lists its title, purpose, and the talking points / visuals to show. Use this to build the actual PPT (PowerPoint, Google Slides, or exportable markdown deck).

---

## Slide 1 — Title
**Title:** Verdant — Luxury Botanical Atelier  
**Subtitle:** A plant nursery introduction, reimagined as a considered botanical lifestyle experience  
**Footer:** Techstrota Internship · Batch 2 · Mentor: Vidhi Patel  
**Visual:** Hero image / LeafMark brand mark  
**Talking points:**
- Project name and positioning
- What it is: a considered plant nursery, not a shop
- Core promise: the right plant, in the right light, with honest care

---

## Slide 2 — Problem & Approach
**Title:** The Brief  
**Purpose:** Why this site exists  
**Talking points:**
- Most plant shops are anonymous catalogues — shelves of leaves with no story, no light notes, no care
- Verdant takes the opposite view: fewer plants, known individually
- Design language: warm ivory & champagne, serif headlines (Cormorant Garamond), considered motion
- Roles: Vicky (Home, Contact, Header, CTA, FAQs, Gallery) · Laxman (About, Services, Footer, Products, Why Choose Us)

---

## Slide 3 — Tech Stack
**Title:** Technology  
**Purpose:** What it's built with  
**Visual:** Stack diagram (logos/text chips)  
**Talking points:**
- React 19 + React Router DOM v7 (SPA, client-side routing)
- Framer Motion (scroll, layout, page transitions)
- Tailwind CSS 4 (design tokens: ivory, forest, champagne, botanical)
- Three.js + @react-three/fiber (progressive 3D botanical sculpture, gracefully degraded)
- Webpack 5 (dev server :3000, production build with splitting & hashing)
- Babel + PostCSS, clsx/tailwind-merge (`cn` helper)
- All content static in `src/data/content.js`; 26 webp images in `public/images/`

---

## Slide 4 — Architecture
**Title:** Architecture  
**Purpose:** How the code is organized  
**Visual:** Folder tree  
**Talking points:**
- `src/main.jsx` → `BrowserRouter` → `App` shell
- `App.jsx`: loader, header, route manager, page transitions, footer, scroll progress, titles
- `src/routes/AppRoutes.jsx`: 10 routes + `*` 404 fallback
- `@` alias → `src/`
- Layering: pages → components → shared data (`content.js`) → utils (`cn.js`)
- Styling: Tailwind + custom `@theme` tokens and keyframes (marquee, spin, leaf-sway)

---

## Slide 5 — Routes Overview
**Title:** Site Map  
**Purpose:** Every route and what it does  
**Visual:** Two-column route table  
**Talking points:**
| Route | Page |
|-------|------|
| `/` | Home |
| `/about` | About |
| `/products` | Products (catalogue) |
| `/products/:slug` | Product Details |
| `/services` | Services |
| `/why-choose-us` | Why Choose Us |
| `/gallery` | Gallery |
| `/faqs` | FAQs |
| `/contact` | Contact |
| `*` | Not Found (404) |

---

## Slide 6 — Home Page
**Title:** Home (`/`)  
**Purpose:** Landing experience  
**Visual:** Home screenshot  
**Talking points:**
- Hero with parallax hero image, rotating seal, pointer-followed orb, CTA buttons
- Scrolling marquee of brand phrases
- About preview, why highlights (forest band), featured plant collection (4 cards)
- Services preview, gallery preview (6 photos), CTA banner ("Make room for something natural")
- Skip-to-content link + scroll-progress bar

---

## Slide 7 — About Page
**Title:** About (`/about`)  
**Purpose:** The atelier's story  
**Visual:** About screenshot  
**Talking points:**
- PageIntro masthead with breadcrumb, masked-line headline, image band
- Story: plants as living sculpture, philosophy blockquote
- Mission & vision cards on forest background
- Our approach: the 4 standards (chosen with intention, healthy from the root, care that stays with you, a living point of view)
- Journey timeline: 3 numbered milestones

---

## Slide 8 — Products Page
**Title:** Products (`/products`)  
**Purpose:** Searchable plant catalogue  
**Visual:** Products screenshot  
**Talking points:**
- Live search across name, latin, blurb, description, category, tags
- Category filter chips: All, Tropical, Foliage, Flowering, Succulents
- Sort: Curated order / Name A–Z / Easiest care first / Low light first
- Result count, responsive `PlantCard` grid, empty state, clear filters
- Honest disclaimer: no prices, stock, or delivery promises — enquire by conversation

---

## Slide 9 — Product Details Page
**Title:** Product Details (`/products/:slug`)  
**Purpose:** Single plant story  
**Visual:** Product details screenshot  
**Talking points:**
- Breadcrumb, hero image with category/difficulty badge, photo credit
- Name, latin name, blurb, long description
- Care spec list: Light, Water, Humidity, Temperature, Size, Temperament (icons)
- Care note callout, tag chips
- "Enquire about this plant" prefills the contact form with the plant slug
- Related plants (same-category prioritized)

---

## Slide 10 — Services Page
**Title:** Services (`/services`)  
**Purpose:** What the studio offers  
**Visual:** Services screenshot  
**Talking points:**
- `PageIntro` masthead ("More than a nursery.")
- 5 service cards: Indoor plant consultation, Plant care guidance, Home & office greenery, Plant styling & arrangement, Gardening support — each with image, description, check-list points
- "How it works": 3 steps — A conversation → A considered proposal → Care that continues
- "What to expect": honest-advice bullets, no invented prices/stock/delivery

---

## Slide 11 — Why Choose Us Page
**Title:** Why Choose Us (`/why-choose-us`)  
**Purpose:** Studio standards & commitments  
**Visual:** Why Choose Us screenshot  
**Talking points:**
- Our standards: the 4 feature cards
- Our commitments: 4 honest promises (plant health over volume, selection that respects the room, support after the doorstep, no invented promises)
- Plant health: root-first approach, maintenance checklist (root, leaf, seasonal rhythm), care note on every plant

---

## Slide 12 — Gallery Page
**Title:** Gallery (`/gallery`)  
**Purpose:** Visual field guide  
**Visual:** Gallery screenshot  
**Talking points:**
- Dark variant `PageIntro`
- Category filter: All, Under glass, Living interiors, Botanical details, Nursery life
- Masonry `GalleryGrid` with hover zoom and plus icon
- Full-screen keyboard-accessible lightbox: Escape, arrow keys, tab trapping, photographer credits
- Genuine Pexels photography with per-photo attribution

---

## Slide 13 — FAQs Page
**Title:** FAQs (`/faqs`)  
**Purpose:** Honest answers  
**Visual:** FAQs screenshot  
**Talking points:**
- Search input + category filter chips (Beginner plants, Water & light, Everyday care, The studio)
- Answer count, clear search
- Grouped accordions (no filter) vs flat accordion (filtered)
- "Still curious" contact CTA
- Final unanswered-question CTA section

---

## Slide 14 — Contact Page
**Title:** Contact (`/contact`)  
**Purpose:** Studio enquiry  
**Visual:** Contact screenshot  
**Talking points:**
- Left: studio inbox mailto, how-it-works note, social links (Instagram, Pinterest), leaf-shadow image
- Right: validated form (name, email, subject, message ≤ 600 chars), inline errors, character counter
- Optional plant prefill from `/products/:slug?plant=`
- Submit opens the user's own email app (mailto) — nothing sent from the page
- Copy my message / Write another actions

---

## Slide 15 — Not Found Page
**Title:** Not Found (`*`)  
**Purpose:** Graceful 404  
**Visual:** 404 screenshot  
**Talking points:**
- "Nothing grows here." on forest background
- Circular `LeafMark` illustration, "Living form · 04" caption
- Helpful navigation: The collection, About the atelier, Services, Gallery
- Return home / Explore the plants CTAs

---

## Slide 16 — Key Features
**Title:** Features & Polish  
**Purpose:** Standout UX details  
**Talking points:**
- Loading screen (font-aware progress, `LeafMark` spinner), respects `prefers-reduced-motion`
- Scroll-aware header blur + active underlines; mobile drawer with Escape/focus trap
- Page transitions via `AnimatePresence`; scroll-progress bar
- Skip-to-content link, focus-visible outlines, `sr-only` text — accessibility throughout
- 3D botanical sculpture in hero (WebGL, lazy, falls back to 2D mark)
- `SmartImage` with load/error fallback; lazy + priority loading

---

## Slide 17 — Data Layer
**Title:** Content Model  
**Purpose:** Where content lives  
**Visual:** Schema summary  
**Talking points:**
- Single source: `src/data/content.js`
- `plants` (12): slug, name, latin, image, blurb, description, longDescription, difficulty, light, water, humidity, temperature, category, tags, featured, beginnerFriendly, lowLight, size, careNote, credit
- `services` (5), `galleryPhotos` (12), `features` (4), `faqs` (10), category lists, `photoCredits`
- Images: 26 webp files in `public/images/`

---

## Slide 18 — Getting Started
**Title:** Run It  
**Purpose:** How to run the project  
**Visual:** Code block  
**Talking points:**
- `npm install`
- `npm run dev` → http://localhost:3000 (HMR)
- `npm run build` → `dist/` (production, hashed assets)
- `public/_redirects` provides SPA fallback for static hosts

---

## Slide 19 — Deployment
**Title:** Deploy  
**Purpose:** Static hosting notes  
**Talking points:**
- `dist/` is a static SPA; deploy to Netlify, Vercel, GitHub Pages, Cloudflare Pages, S3
- Critical: client routes must rewrite to `index.html` (use `_redirects` / `vercel.json` / host SPA setting)
- No build-time secrets; `.env` loaded via `dotenv-webpack` (optional)
- Performance: webp images, lazy loading, split chunks, font preconnect

---

## Slide 20 — Credits & Closing
**Title:** Credits  
**Purpose:** Attribution  
**Talking points:**
- Botanical photography: Pexels contributors (kaboompics, Sasha Kim, Mikkel Kvist, Tim Mossholder, Gül Işık, Yuri Elizegi, Carolin Wenske, Adrien Olichon, cottonbro studio, Feyza Yıldırım, Sami Abdullah, Lachlan Ross, Lidia Bekenova, Raymond Petrik, Anna Shvets, Jaime Joel Vargas Huacre, syd.trgt, Andrea Davis, Thành Đỗ, cnrdmroglu, Max Vakhtbovych)
- Typefaces: Cormorant Garamond, Manrope, Inter (Google Fonts)
- Techstrota Internship · Batch 2 · Mentor: Vidhi Patel
- Thank you

---

## Build instructions for the PPT

Copy each slide above into PowerPoint or Google Slides. For visuals, run `npm run dev`, open http://localhost:3000, and capture screenshots of each route (Home, About, Products, Product Details, Services, Why Choose Us, Gallery, FAQs, Contact, 404) to paste into the corresponding slide.
