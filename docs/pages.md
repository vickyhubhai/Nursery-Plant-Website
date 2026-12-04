# Pages

A route-by-route walkthrough of every page in the site, its purpose, and its key UI.

## 1. Home (`/`)

Landing page. Sections:

- **Hero** — large serif headline ("Nature, reimagined for modern living"), parallax hero image, rotating seal, CTA buttons, scroll hint
- **Marquee** — scrolling band of brand phrases (Thoughtfully grown, Naturally beautiful, …)
- **About preview** — two-plant composition, "Where nature meets design" heading, link to About
- **Why highlights** — 4 feature cards on a forest background, CTA to Why Choose Us
- **Featured collection** — 4 featured `PlantCard`s, link to all products
- **Services preview** — first 3 services, link to Services
- **Gallery preview** — 6-photo `GalleryGrid`, link to Gallery
- **CTA banner** — dark "Make room for something natural" band, contact + explore links

## 2. About (`/about`)

The atelier's story.

- `PageIntro` masthead ("Rooted in nature. Designed for living.")
- Story section — plants as living sculpture, philosophy blockquote
- Mission & vision — two cards on forest background
- Our approach — the 4 features (chosen with intention, healthy from the root, care that stays with you, a living point of view)
- Journey timeline — 3 numbered milestones, CTA to contact

## 3. Products (`/products`)

Searchable plant catalogue.

- Search input (name, latin, blurb, description, category, tags)
- Category filter chips (All, Tropical, Foliage, Flowering, Succulents)
- Sort dropdown (Curated order, Name A–Z, Easiest care first, Low light first)
- Result count + responsive plant grid (`PlantCard`)
- Empty state with "Clear filters"
- Disclaimer: no prices/stock/delivery promises; enquire by conversation

## 4. Product Details (`/products/:slug`)

Single plant page.

- Breadcrumb: Home / Products / Plant name
- Hero plant image with category + difficulty badge, photo credit
- Plant name, latin name, blurb, long description paragraphs
- Care spec list: Light, Water, Humidity, Temperature, Size, Temperament (with icons)
- Care note callout, tag chips
- "Enquire about this plant" (prefills contact form with plant slug)
- Related plants (same category prioritized), link to all plants

## 5. Services (`/services`)

Service offerings.

- `PageIntro` ("More than a nursery.")
- 5 service cards (Indoor plant consultation, Plant care guidance, Home & office greenery, Plant styling & arrangement, Gardening support), each with image, description, check-list points, enquiry link
- "How it works" — 3 steps: A conversation, A considered proposal, Care that continues
- "What to expect" — honest advice bullets, CTA to start a conversation

## 6. Why Choose Us (`/why-choose-us`)

Studio standards and commitments.

- `PageIntro` ("A different kind of plant studio.")
- Our standards — 4 feature cards
- Our commitments — 4 honest promises (plant health over volume, selection that respects the room, support after the doorstep, no invented promises)
- Plant health — root-first approach, maintenance checklist (root health, leaf health, seasonal rhythm), care note guarantee

## 7. Gallery (`/gallery`)

Visual field guide.

- `PageIntro` (dark variant, "A world in green.")
- Category filter (All, Under glass, Living interiors, Botanical details, Nursery life)
- Masonry `GalleryGrid` with hover zoom and plus icon
- Full-screen keyboard-accessible lightbox (Escape, arrows, Tab trapping) with photographer credits
- CTA to enquire about spaces

## 8. FAQs (`/faqs`)

Questions & answers.

- Search input + category filter chips (Beginner plants, Water & light, Everyday care, The studio)
- Answer count, clear search
- Grouped accordions when no search/category; flat accordion when filtered
- "Still curious" contact CTA
- Final "question we have not answered" CTA section

## 9. Contact (`/contact`)

Studio enquiry.

- Left: studio inbox (`hello@verdant.studio` mailto), how-it-works note, social links (Instagram, Pinterest), leaf-shadow image
- Right: validated form (name, email, subject, message up to 600 chars), inline errors, character counter
- Optional plant prefill when arriving from `/products/:slug?plant=`
- Submit opens the user's email app (mailto); nothing is sent from the page
- Copy my message / Write another actions after prepare

## 10. Not Found (`*`)

404 page.

- "Nothing grows here." heading on forest background
- Circular `LeafMark` illustration, "Living form · 04" caption
- Helpful navigation: The collection, About the atelier, Services, Gallery
- Return home / Explore the plants CTAs
