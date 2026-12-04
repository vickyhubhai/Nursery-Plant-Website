# Components

Reusable component inventory in `src/components/`.

## Shell & layout

- `Header` — fixed top nav with scroll-aware blur, active link underlines, "Explore" CTA, mobile drawer (Escape to close, focus trap, body scroll lock)
- `Footer` — brand mark, studio description, Explore / The studio link groups, mailto, social icons, project & photography credits accordion, back-to-top button, copyright
- `PageIntro` — shared masthead for inner pages: breadcrumb, eyebrow, masked-line headline, description, meta chips, cinematic image band with caption
- `PageTransition` — `AnimatePresence` route wrapper (fade/slide in, shorter exit); skipped under reduced motion
- `LoadingScreen` — font-aware progress bar, `LeafMark` spinner, "Something beautiful is growing" line; completes when fonts + window load

## Navigation & actions

- `Button` — `CtaButton` (rounded full, variants: forest / cream / outline / outline-light, animated arrow) and `TextLink` (underline grow on hover)
- `Brand` — `LeafMark` SVG + "Verdant Botanical Atelier" text, compact/light variants

## Content display

- `Hero` — pointer-parallax photo + text, scroll-driven image/text movement, rotating seal, info card, signature no. 01
- `PlantCard` — plant image with gradient overlay, category badge, name, latin, light/water, details link
- `SmartImage` — eager/lazy image with load/error states; shows a botanical leaf fallback on failure
- `Gallery` (`GalleryGrid`) — masonry photo grid with in-view reveal, opens a full-screen accessible lightbox (prev/next/close, Escape, arrow keys, tab trap, photographer credit)
- `Contact` — mailto form with validation, plant prefill from query param, copy-to-clipboard
- `FaqAccordion` — numbered accordion items with expand/collapse animation

## Motion utilities (`Motion.jsx`)

- `Reveal` — fade-up on scroll, `once` option, `botanicalEase`
- `MaskedLines` — headline lines revealed behind an overflow mask, staggered
- `SectionTag` — numbered eyebrow tag
- `botanicalEase` — shared cubic-bezier [0.22, 1, 0.36, 1]

## Icons (`Icons.jsx`)

16 SVG icons: ArrowUpRight, ArrowRight, ArrowLeft, ArrowDown, ArrowUp, LeafIcon, SunIcon, DropIcon, RootsIcon, CareIcon, HomeIcon, SproutIcon, ScissorsIcon, MenuIcon, CloseIcon, PlusIcon, MinusIcon, CheckIcon, MailIcon, InstagramIcon, PinterestIcon, QuoteMark. Plus `featureIcon(name)` mapper for leaf/roots/care/home.

## 3D

- `BotanicalOrb` — progressive WebGL study; only mounts on desktop + fine pointer + WebGL + not reduced-motion; falls back to 2D `LeafMark`
- `BotanicalSculpture` — React Three Fiber canvas with a rotating leaf rosette, stem, brass orbit rings, ambient/hemisphere/directional/point lights
