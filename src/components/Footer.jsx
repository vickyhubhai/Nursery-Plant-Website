import { useState } from "react";
import { Link } from "react-router-dom";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import { subscribeNewsletter } from "@/services/api";
import { Brand } from "./Brand";
import {
  ArrowUp,
  ArrowUpRight,
  CheckIcon,
  InstagramIcon,
  LeafIcon,
  MailIcon,
  PinterestIcon,
} from "./Icons";
import { Reveal } from "./Motion";

/**
 * Module Owner: Laxman
 * Warm charcoal footer (distinct from the deep-forest sections above it)
 * with navigation, categories, services, verified contact/social links,
 * database-backed newsletter form, legal links, and back-to-top action.
 */
const explore = [
  { label: "Home", to: "/" },
  { label: "About the atelier", to: "/about" },
  { label: "Plant catalog", to: "/products" },
  { label: "Botanical collections", to: "/collections" },
  { label: "Plant categories", to: "/categories" },
  { label: "Featured plants", to: "/featured-plants" },
];

const studio = [
  { label: "Services", to: "/services" },
  { label: "Plant care guides", to: "/plant-care" },
  { label: "Botanical journal", to: "/journal" },
  { label: "Gallery", to: "/gallery" },
  { label: "Why Verdant", to: "/why-choose-us" },
  { label: "Testimonials", to: "/testimonials" },
  { label: "FAQs", to: "/faqs" },
  { label: "Contact", to: "/contact" },
];

function scrollToTop() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
}

export function Footer() {
  const { settings } = useSiteSettings();
  const [email, setEmail] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const contactEmail = settings.contact_email || "thegreatlordvicky185@gmail.com";
  const footerDesc =
    settings.footer_description ||
    "A botanical atelier for considered greenery — plants chosen for character, cared for from the root, and placed to belong.";

  const handleSubscribe = async (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
      setError("Please enter a valid email address.");
      setMessage("");
      return;
    }
    setSubmitting(true);
    setError("");
    setMessage("");
    try {
      const res = await subscribeNewsletter({ email: trimmed, website: honeypot });
      setMessage(res?.message || "Subscribed to Verdant seasonal botanical notes.");
      setEmail("");
    } catch (err) {
      setError(err?.message || "Unable to subscribe right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="glass-footer relative overflow-hidden border-t border-champagne/45 bg-charcoal text-cream">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-75"
        style={{
          background:
            "radial-gradient(50% 60% at 88% 0%, rgba(185,154,101,0.14) 0%, transparent 65%), radial-gradient(50% 45% at 0% 100%, rgba(49,92,67,0.45) 0%, transparent 70%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-10 right-0 select-none font-serif text-[23vw] leading-[0.7] text-cream/[0.03]"
      >
        Verdant
      </div>

      <div className="container-edge relative z-10 pb-8 pt-16 sm:pt-20">
        <div className="grid gap-10 border-b border-cream/14 pb-12 md:grid-cols-2 lg:grid-cols-12 lg:gap-8 lg:pb-14">
          <Reveal className="lg:col-span-4">
            <Link to="/" aria-label="Verdant — home" className="inline-block">
              <Brand light />
            </Link>
            <p className="mt-6 max-w-[21ch] font-serif text-[1.9rem] leading-[1.14] text-cream/92 sm:text-[2.15rem]">
              Living things,
              <br />
              thoughtfully <span className="italic text-sage">placed.</span>
            </p>
            <p className="mt-4 max-w-[36ch] text-[12px] leading-relaxed text-cream/55">
              {footerDesc}
            </p>

            <div className="mt-6 flex items-center gap-2.5">
              {[
                { label: "Instagram", Icon: InstagramIcon, href: settings.instagram_url || "https://www.instagram.com/itsvicky.root" },
                { label: "Pinterest", Icon: PinterestIcon, href: settings.pinterest_url || "https://www.pinterest.com/" },
                { label: "Email the studio", Icon: MailIcon, href: `mailto:${contactEmail}` },
              ].map(({ label, Icon, href }) => (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel={href.startsWith("http") ? "noreferrer noopener" : undefined}
                  aria-label={label}
                  className="glass-chip flex h-9 w-9 items-center justify-center rounded-full border border-cream/20 text-cream/70 transition-all duration-500 hover:-translate-y-0.5 hover:border-sage hover:text-sage"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-2">
            <h2 className="eyebrow text-[8.5px] text-cream/45">Plants & Catalog</h2>
            <ul className="mt-4 space-y-2.5">
              {explore.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="group inline-flex items-center gap-1.5 text-[11.5px] text-cream/70 transition-colors duration-300 hover:text-cream"
                  >
                    <span className="h-px w-0 bg-sage transition-all duration-400 group-hover:w-3" aria-hidden="true" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.14} className="lg:col-span-2">
            <h2 className="eyebrow text-[8.5px] text-cream/45">Studio & Care</h2>
            <ul className="mt-4 space-y-2.5">
              {studio.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="group inline-flex items-center gap-1.5 text-[11.5px] text-cream/70 transition-colors duration-300 hover:text-cream"
                  >
                    <span className="h-px w-0 bg-sage transition-all duration-400 group-hover:w-3" aria-hidden="true" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.2} className="lg:col-span-4">
            <h2 className="eyebrow text-[8.5px] text-cream/45">Seasonal Botanical Notes</h2>
            <p className="mt-3 max-w-[34ch] text-[11.5px] leading-relaxed text-cream/55">
              Receive occasional plant care notes, new botanical arrivals, and journal stories from the studio.
            </p>
            <form onSubmit={handleSubscribe} noValidate className="mt-4">
              <div className="hidden" aria-hidden="true">
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-2 rounded-full border border-cream/22 bg-cream/[0.06] p-1 pl-4 backdrop-blur-sm focus-within:border-sage">
                <label htmlFor="footer-newsletter-email" className="sr-only">
                  Email address for seasonal notes
                </label>
                <input
                  id="footer-newsletter-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError("");
                  }}
                  placeholder="you@example.com"
                  className="min-w-0 flex-1 bg-transparent text-[12px] text-cream outline-none placeholder:text-cream/40"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="shrink-0 rounded-full bg-cream px-4 py-2 text-[9px] font-semibold uppercase tracking-[0.15em] text-forest transition-colors hover:bg-sage disabled:opacity-60"
                >
                  {submitting ? "Saving…" : "Subscribe"}
                </button>
              </div>
              {error && (
                <p role="alert" className="mt-2 text-[10.5px] text-champagne">
                  {error}
                </p>
              )}
              {message && (
                <p role="status" className="mt-2 flex items-center gap-1.5 text-[10.5px] text-sage">
                  <CheckIcon className="h-3.5 w-3.5 shrink-0" />
                  {message}
                </p>
              )}
            </form>

            <div className="mt-6 border-t border-cream/12 pt-5">
              <a
                href={`mailto:${contactEmail}`}
                className="group inline-flex items-start gap-2 font-serif text-[1.15rem] leading-tight text-cream/90 transition-colors duration-300 hover:text-sage"
              >
                {contactEmail}
                <ArrowUpRight className="mt-1 h-3.5 w-3.5 shrink-0 text-cream/45 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
              <div className="mt-2.5 flex items-center gap-2">
                <LeafIcon className="h-4 w-4 text-sage/65" />
                <span className="text-[8.5px] uppercase tracking-[0.16em] text-cream/40">
                  Informational nursery & consultations
                </span>
              </div>
            </div>
          </Reveal>
        </div>

        <div className="flex flex-col-reverse items-start justify-between gap-5 pt-6 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[9.5px] uppercase tracking-[0.13em] text-cream/40">
            <span>© {new Date().getFullYear()} Verdant Botanical Atelier</span>
            <Link to="/privacy-policy" className="hover:text-cream">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-cream">
              Terms & Conditions
            </Link>
            <Link to="/admin/login" className="hover:text-cream">
              Studio Admin
            </Link>
          </div>
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="group flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.16em] text-cream/60 transition-colors duration-300 hover:text-cream"
          >
            Back to top
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-cream/22 transition-all duration-500 group-hover:-translate-y-0.5 group-hover:border-sage group-hover:text-sage">
              <ArrowUp className="h-3.5 w-3.5" />
            </span>
          </button>
        </div>
      </div>
    </footer>
  );
}
