import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Link, NavLink, useLocation } from "react-router-dom";
import { cn } from "@/utils/cn";
import { Brand, LeafMark } from "./Brand";
import { CtaButton } from "./Button";
import { CloseIcon, MailIcon, MenuIcon, SearchIcon } from "./Icons";
import { botanicalEase } from "./Motion";
import { SearchModal } from "./SearchModal";

/**
 * Module Owner: Vicky
 * Floating header with transparent hero state, scroll glassmorphism,
 * catalog/content search overlay, contact shortcut, and accessible mobile drawer.
 */
const links = [
  { to: "/", label: "Home", end: true },
  { to: "/about", label: "About" },
  { to: "/products", label: "Plants" },
  { to: "/services", label: "Services" },
  { to: "/gallery", label: "Gallery" },
  { to: "/plant-care", label: "Plant Care" },
  { to: "/contact", label: "Contact" },
];

const drawerExtraLinks = [
  { to: "/collections", label: "Collections" },
  { to: "/categories", label: "Categories" },
  { to: "/journal", label: "Journal" },
  { to: "/why-choose-us", label: "Why Verdant" },
  { to: "/faqs", label: "FAQs" },
];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const reduce = useReducedMotion();
  const location = useLocation();
  const toggleRef = useRef(null);
  const closeRef = useRef(null);

  const isDarkHeroRoute = location.pathname === "/gallery";

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        setScrolled(window.scrollY > 24);
        frame = 0;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const useLightText = isDarkHeroRoute && !scrolled && !open;

  return (
    <>
      <motion.header
        initial={reduce ? false : { y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.9, delay: 0.15, ease: botanicalEase }}
        className={cn(
          "glass-nav fixed inset-x-0 top-0 z-50",
          scrolled || open ? "glass-nav--visible" : "border-transparent bg-transparent"
        )}
      >
        <div className="container-edge flex h-[72px] items-center justify-between gap-4 lg:h-[82px]">
          <Link
            to="/"
            className="rounded-sm py-1"
            aria-label="Verdant botanical atelier — home"
          >
            <Brand compact={scrolled} light={useLightText} />
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-5 lg:flex xl:gap-6">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  cn(
                    "nav-link whitespace-nowrap text-[9.5px] font-semibold uppercase tracking-[0.13em] transition-colors duration-300 xl:text-[10px] xl:tracking-[0.15em]",
                    useLightText
                      ? isActive
                        ? "text-cream is-active"
                        : "text-cream/75 hover:text-cream"
                      : isActive
                        ? "text-forest is-active"
                        : "text-forest/65 hover:text-forest"
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search plants and care guides"
              className={cn(
                "glass-chip flex h-9 w-9 items-center justify-center rounded-full border transition-colors duration-300",
                useLightText
                  ? "border-cream/25 text-cream/85 hover:border-cream hover:bg-cream hover:text-forest"
                  : "border-forest/18 text-forest/75 hover:border-forest hover:bg-forest hover:text-cream"
              )}
            >
              <SearchIcon className="h-4 w-4" />
            </button>

            <Link
              to="/contact"
              aria-label="Contact the studio"
              className={cn(
                "glass-chip hidden h-9 w-9 items-center justify-center rounded-full border transition-colors duration-300 sm:flex",
                useLightText
                  ? "border-cream/25 text-cream/85 hover:border-cream hover:bg-cream hover:text-forest"
                  : "border-forest/18 text-forest/75 hover:border-forest hover:bg-forest hover:text-cream"
              )}
            >
              <MailIcon className="h-4 w-4" />
            </Link>

            <CtaButton
              to="/products"
              size="compact"
              className="hidden shrink-0 sm:inline-flex"
              variant={useLightText ? "cream" : "forest"}
              ariaLabel="Explore plants"
            >
              Explore Plants
            </CtaButton>

            <button
              ref={toggleRef}
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="mobile-navigation"
              aria-label="Open navigation menu"
              className={cn(
                "glass-chip flex h-10 w-10 items-center justify-center rounded-full border transition-colors duration-300 lg:hidden",
                useLightText
                  ? "border-cream/25 text-cream hover:border-cream hover:bg-cream hover:text-forest"
                  : "border-forest/20 text-forest hover:border-forest hover:bg-forest hover:text-cream"
              )}
            >
              <MenuIcon className="h-[18px] w-[18px]" />
            </button>
          </div>
        </div>
      </motion.header>

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-navigation"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.7, ease: botanicalEase }}
            className="glass-drawer fixed inset-0 z-[80] flex flex-col overflow-hidden text-cream lg:hidden"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 top-10 h-80 w-80 rounded-full bg-botanical/45 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-16 h-80 w-80 rounded-full bg-sage/10 blur-2xl"
            />
            <div className="relative flex h-[72px] shrink-0 items-center justify-between px-5 sm:px-8">
              <Link to="/" aria-label="Verdant home">
                <Brand light compact />
              </Link>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close navigation menu"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-cream/25 transition-colors duration-300 hover:border-cream hover:bg-cream hover:text-forest"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            </div>

            <div className="no-scrollbar relative flex flex-1 flex-col justify-between overflow-y-auto px-5 pb-7 pt-2 sm:px-8">
              <div>
                <nav aria-label="Mobile" className="flex flex-col">
                  {links.map((link, index) => (
                    <motion.div
                      key={link.to}
                      initial={reduce ? false : { y: 24, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ duration: 0.55, delay: 0.1 + index * 0.04, ease: botanicalEase }}
                    >
                      <NavLink
                        to={link.to}
                        end={link.end}
                        className={({ isActive }) =>
                          cn(
                            "group flex items-baseline justify-between border-b border-cream/12 py-2.5 transition-colors duration-300",
                            isActive ? "text-sage" : "text-cream hover:text-sage"
                          )
                        }
                      >
                        {({ isActive }) => (
                          <>
                            <span className="font-serif text-[clamp(1.65rem,7vw,2.6rem)] leading-none">
                              {link.label}
                            </span>
                            <span className={cn("text-[9px] font-medium tracking-[0.24em]", isActive ? "text-sage/75" : "text-cream/35")}>
                              {isActive ? "Here" : `0${index + 1}`}
                            </span>
                          </>
                        )}
                      </NavLink>
                    </motion.div>
                  ))}
                </nav>

                <div className="mt-4 flex flex-wrap gap-2">
                  {drawerExtraLinks.map((extra) => (
                    <Link
                      key={extra.to}
                      to={extra.to}
                      onClick={() => setOpen(false)}
                      className="rounded-full border border-cream/20 px-3 py-1.5 text-[9.5px] uppercase tracking-[0.14em] text-cream/75 transition-colors hover:border-sage hover:text-sage"
                    >
                      {extra.label}
                    </Link>
                  ))}
                </div>
              </div>

              <motion.div
                initial={reduce ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.42, ease: botanicalEase }}
                className="mt-6"
              >
                <CtaButton to="/products" variant="cream" onClick={() => setOpen(false)} className="w-full sm:w-auto">
                  Explore plants
                </CtaButton>
                <div className="mt-4 flex items-end justify-between gap-4">
                  <p className="max-w-[24ch] font-serif text-lg italic leading-snug text-cream/55">
                    Living things, thoughtfully placed.
                  </p>
                  <LeafMark className="h-9 w-9 text-sage/50" />
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
