import { Link } from "react-router-dom";
import { Brand } from "./Brand";
import {
  ArrowUp,
  ArrowUpRight,
  InstagramIcon,
  LeafIcon,
  MailIcon,
  PinterestIcon,
  PlusIcon,
} from "./Icons";
import { Reveal } from "./Motion";

const explore = [
  { label: "Home", to: "/" },
  { label: "About the atelier", to: "/about" },
  { label: "Plant collection", to: "/products" },
  { label: "Services", to: "/services" },
  { label: "Gallery", to: "/gallery" },
];

const studio = [
  { label: "Why Verdant", to: "/why-choose-us" },
  { label: "FAQs", to: "/faqs" },
  { label: "Contact", to: "/contact" },
  { label: "Plant care guidance", to: "/services" },
  { label: "Begin an enquiry", to: "/contact" },
];

const credits = [
  "kaboompics",
  "Sasha Kim",
  "Nataliya Vaitkevich",
  "Mikkel Kvist",
  "Tim Mossholder",
  "Gül Işık",
  "Yuri Elizegi",
  "Carolin Wenske",
  "Adrien Olichon",
  "cottonbro studio",
  "Feyza Yıldırım",
  "Sami Abdullah",
  "Lachlan Ross",
  "Lidia Bekenova",
  "Raymond Petrik",
  "Anna Shvets",
  "Jaime Joel Vargas Huacre",
  "syd.trgt",
  "Andrea Davis",
  "Thành Đỗ",
  "cnrdmroglu",
  "cottonbro studio",
  "Max Vakhtbovych",
];

function scrollToTop() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
}

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-forest text-cream">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          background:
            "radial-gradient(50% 60% at 88% 0%, rgba(197,164,119,0.12) 0%, transparent 65%), radial-gradient(50% 45% at 0% 100%, rgba(150,124,92,0.55) 0%, transparent 70%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-10 right-0 select-none font-serif text-[23vw] leading-[0.7] text-cream/[0.028]"
      >
        Verdant
      </div>

      <div className="container-edge relative z-10 pb-8 pt-16 sm:pt-20">
        <div className="grid gap-10 border-b border-cream/12 pb-12 md:grid-cols-2 lg:grid-cols-12 lg:gap-8 lg:pb-14">
          <Reveal className="lg:col-span-5">
            <Link to="/" aria-label="Verdant — home" className="inline-block">
              <Brand light />
            </Link>
            <p className="mt-6 max-w-[21ch] font-serif text-[1.9rem] leading-[1.14] text-cream/90 sm:text-[2.2rem]">
              Living things,
              <br />
              thoughtfully <span className="italic text-sage">placed.</span>
            </p>
            <p className="mt-4 max-w-[36ch] text-[11.5px] leading-relaxed text-cream/45">
              A botanical atelier for considered greenery — plants chosen for character, cared for
              from the root, and placed to belong.
            </p>

            <div className="mt-6 flex items-center gap-2.5">
              {[
                { label: "Instagram", Icon: InstagramIcon, href: "https://www.instagram.com/" },
                { label: "Pinterest", Icon: PinterestIcon, href: "https://www.pinterest.com/" },
                { label: "Email the studio", Icon: MailIcon, href: "mailto:hello@verdant.studio" },
              ].map(({ label, Icon, href }) => (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel={href.startsWith("http") ? "noreferrer noopener" : undefined}
                  aria-label={label}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-cream/18 text-cream/65 transition-all duration-500 hover:-translate-y-0.5 hover:border-sage hover:text-sage"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-2">
            <h2 className="eyebrow text-[8.5px] text-cream/35">Explore</h2>
            <ul className="mt-4 space-y-2.5">
              {explore.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="group inline-flex items-center gap-1.5 text-[11.5px] text-cream/65 transition-colors duration-300 hover:text-cream"
                  >
                    <span className="h-px w-0 bg-sage transition-all duration-400 group-hover:w-3" aria-hidden="true" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.14} className="lg:col-span-2">
            <h2 className="eyebrow text-[8.5px] text-cream/35">The studio</h2>
            <ul className="mt-4 space-y-2.5">
              {studio.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="group inline-flex items-center gap-1.5 text-[11.5px] text-cream/65 transition-colors duration-300 hover:text-cream"
                  >
                    <span className="h-px w-0 bg-sage transition-all duration-400 group-hover:w-3" aria-hidden="true" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.2} className="lg:col-span-3">
            <h2 className="eyebrow text-[8.5px] text-cream/35">Write to us</h2>
            <a
              href="mailto:hello@verdant.studio"
              className="group mt-4 inline-flex items-start gap-2 font-serif text-[1.25rem] leading-tight text-cream/90 transition-colors duration-300 hover:text-sage"
            >
              hello@verdant.studio
              <ArrowUpRight className="mt-1 h-3.5 w-3.5 shrink-0 text-cream/40 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
            <p className="mt-3 max-w-[27ch] text-[11px] leading-relaxed text-cream/40">
              For plant advice, a considered space, or to begin a conversation. We reply from the
              studio.
            </p>
            <div className="mt-5 flex items-center gap-2">
              <LeafIcon className="h-4 w-4 text-sage/60" />
              <span className="text-[8.5px] uppercase tracking-[0.16em] text-cream/35">
                Consultations by arrangement
              </span>
            </div>
          </Reveal>
        </div>

        <details className="group border-b border-cream/12 py-4">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[9px] font-semibold uppercase tracking-[0.16em] text-cream/45 transition-colors hover:text-cream/75 [&::-webkit-details-marker]:hidden">
            Project & photography credits
            <PlusIcon className="h-3.5 w-3.5 transition-transform duration-300 group-open:rotate-45" />
          </summary>
          <div className="mt-4 grid gap-4 text-[10px] leading-relaxed text-cream/35 sm:grid-cols-2 lg:grid-cols-4">
            <p>
              <span className="mb-1 block text-champagne/80">The project</span>
              A plant nursery introduction, redesigned as a luxury botanical lifestyle experience. Techstrota
              internship · Batch 2 · Mentor: Vidhi Patel.
            </p>
            <p>
              <span className="mb-1 block text-cream/55">Made together</span>
              Vicky — Home, Contact, Header, CTA, FAQs, Gallery.
              <br />
              Laxman — About, Services, Footer, Products, Why Choose Us.
            </p>
            <p>
              <span className="mb-1 block text-cream/55">Photography</span>
              Genuine botanical photography from Pexels contributors, stored locally and used with
              gratitude. See the gallery captions for individual credits.
            </p>
            <p>
              <span className="mb-1 block text-cream/55">Crafted with</span>
              React, Vite, Tailwind CSS and React Router, with Framer Motion and an interactive
              React Three Fiber botanical study. Typefaces: Cormorant Garamond &amp; Manrope.
            </p>
            <p className="sm:col-span-2 lg:col-span-4">
              <span className="text-cream/55">Photographers: </span>
              {credits.join(" · ")}
            </p>
          </div>
        </details>

        <div className="flex flex-col-reverse items-start justify-between gap-5 pt-6 sm:flex-row sm:items-center">
          <p className="text-[9.5px] uppercase tracking-[0.13em] text-cream/30">
            © {new Date().getFullYear()} Verdant botanical atelier · All living things reserved
          </p>
          <div className="flex items-center gap-5">
            <span className="hidden text-[9px] uppercase tracking-[0.14em] text-cream/30 sm:block">
              Grow something lasting
            </span>
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="group flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.16em] text-cream/55 transition-colors duration-300 hover:text-cream"
            >
              Back to top
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-cream/20 transition-all duration-500 group-hover:-translate-y-0.5 group-hover:border-sage group-hover:text-sage">
                <ArrowUp className="h-3.5 w-3.5" />
              </span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
