# Data

All site content is static, stored in `src/data/content.js`. No CMS or API is used.

## Exports

### `plants` (12)

Each plant: `slug`, `name`, `latin`, `image`, `alt`, `blurb`, `description`, `longDescription[]`, `difficulty`, `light`, `water`, `humidity`, `temperature`, `category`, `categoryLabel`, `tags[]`, `featured`, `beginnerFriendly`, `lowLight`, `size`, `careNote`, `credit`.

Featured plants (home carousel): Monstera Deliciosa, Snake Plant, Peace Lily, Fiddle Leaf Fig, Aloe Vera, Bird of Paradise, ZZ Plant.

Categories: All, Tropical, Foliage, Flowering, Succulents.

### `services` (5)

01 Indoor plant consultation · 02 Plant care guidance · 03 Home & office greenery · 04 Plant styling & arrangement · 05 Gardening support.

Each: `number`, `title`, `strapline`, `description`, `image`, `alt`, `points[]`.

### `galleryPhotos` (12)

Each: `src`, `alt`, `caption`, `location`, `credit`, `ratio` (landscape/portrait), `category`.

Categories: All, Under glass, Living interiors, Botanical details, Nursery life.

### `features` (4)

01 Chosen with intention · 02 Healthy from the root · 03 Care that stays with you · 04 A living point of view.

Each: `number`, `title`, `copy`, `icon` (leaf/roots/care/home).

### `faqs` (10)

Each: `question`, `answer`, `category` (beginners / water-light / care / studio).

### `faqCategories` (5)

All, Beginner plants, Water & light, Everyday care, The studio.

### `plantCategories` (5)

All, Tropical, Foliage, Flowering, Succulents.

### `galleryCategories` (6)

All, Under glass, Living interiors, Botanical details, Nursery life.

### `photoCredits`

Photographer attributions used in the Footer credits block.

## Updating content

Edit `src/data/content.js` and save — changes reflect on the next dev reload or production build. Images live in `public/images/` (26 webp files) and are referenced by root-relative path (e.g. `/images/monstera.webp`).
