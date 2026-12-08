import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Link, NavLink, useLocation } from "react-router-dom";
import { cn } from "@/utils/cn";
import { Brand, LeafMark } from "./Brand";
import { CtaButton } from "./Button";
import { CloseIcon, MenuIcon } from "./Icons";
import { botanicalEase } from "./Motion";

const links = [
  { to: "/", label: "Home", end: true },
  { to: "/about", label: "About" },
  { to: "/products", label: "Products" },
  { to: "/services", label: "Services" },
  { to: "/why-choose-us", label: "Why Choose Us" },
  { to: "/gallery", label: "Gallery" },
  { to: "/faqs", label: "FAQs" },
  { to: "/contact", label: "Contact" },
];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const location = useLocation();
  const toggleRef = useRef(null);
  const closeRef = useRef(null);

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

  return (
    <>
      <motion.header
        initial={reduce ? false : { y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.9, delay: 0.15, ease: botanicalEase }}
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,border-color,backdrop-filter] duration-700",
          scrolled || open
            ? "border-b border-forest/10 bg-ivory/92 shadow-[0_18px_50px_-40px_rgba(36,35,33,0.8)] backdrop-blur-xl"
            : "border-b border-transparent bg-ivory/70 backdrop-blur-sm"
        )}
      >
        <div className="container-edge flex h-[72px] items-center justify-between gap-4 lg:h-[82px]">
          <Link
            to="/"
            className="rounded-sm py-1"
            aria-label="Verdant botanical atelier — home"
          >
            <Brand compact={scrolled} />
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-5 lg:flex xl:gap-6">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  cn(
                    "nav-link whitespace-nowrap text-[9px] font-semibold uppercase tracking-[0.12em] transition-colors duration-300 xl:text-[9.5px] xl:tracking-[0.14em]",
                    isActive ? "text-forest is-active" : "text-forest/60 hover:text-forest"
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <CtaButton
              to="/products"
              className="hidden shrink-0 sm:inline-flex"
              variant="forest"
              ariaLabel="Explore the plant collection"
            >
              Explore
            </CtaButton>
            <button
              ref={toggleRef}
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="mobile-navigation"
              aria-label="Open navigation menu"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-forest/20 text-forest transition-colors duration-300 hover:border-forest hover:bg-forest hover:text-cream lg:hidden"
            >
              <MenuIcon className="h-[18px] w-[18px]" />
            </button>
          </div>
        </div>
      </motion.header>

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
            className="fixed inset-0 z-[80] flex flex-col overflow-hidden bg-forest text-cream lg:hidden"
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

            <div className="relative flex flex-1 flex-col justify-between overflow-y-auto px-5 pb-7 pt-2 sm:px-8">
              <nav aria-label="Mobile" className="flex flex-col">
                {links.map((link, index) => (
                  <motion.div
                    key={link.to}
                    initial={reduce ? false : { y: 28, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.6, delay: 0.12 + index * 0.045, ease: botanicalEase }}
                  >
                    <NavLink
                      to={link.to}
                      end={link.end}
                      className={({ isActive }) =>
                        cn(
                          "group flex items-baseline justify-between border-b border-cream/12 py-3 transition-colors duration-300",
                          isActive ? "text-sage" : "text-cream hover:text-sage"
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <span className="font-serif text-[clamp(1.75rem,7.6vw,2.9rem)] leading-none">
                            {link.label}
                          </span>
                          <span className={cn("text-[9px] font-medium tracking-[0.24em]", isActive ? "text-sage/70" : "text-cream/35")}>
                            {isActive ? "Here" : `0${index + 1}`}
                          </span>
                        </>
                      )}
                    </NavLink>
                  </motion.div>
                ))}
              </nav>

              <motion.div
                initial={reduce ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.45, ease: botanicalEase }}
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
