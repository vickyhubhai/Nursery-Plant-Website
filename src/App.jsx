import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { LoadingScreen } from "./components/LoadingScreen";
import { PageTransition } from "./components/PageTransition";
import { plants } from "./data/content";
import { AppRoutes } from "./routes/AppRoutes";

const titles = {
  "/": "Verdant — Luxury Botanical Atelier | Nature, Reimagined for Modern Living",
  "/about": "Our Story — Verdant Luxury Botanical Atelier",
  "/products": "The Plant Collection — Verdant Luxury Botanical Atelier",
  "/services": "Services — Verdant Luxury Botanical Atelier",
  "/why-choose-us": "Why Verdant — Luxury Botanical Atelier",
  "/gallery": "The Gallery — Verdant Luxury Botanical Atelier",
  "/faqs": "Frequently Asked Questions — Verdant Luxury Botanical Atelier",
  "/contact": "Contact the Studio — Verdant Luxury Botanical Atelier",
  "/db": "Database & File Storage — Verdant Luxury Botanical Atelier",
  "/admin/login": "Admin Login — Verdant Luxury Botanical Atelier",
  "/admin": "Studio Dashboard — Verdant Luxury Botanical Atelier",
};

function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.3 });
  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[55] h-[2px] origin-left bg-botanical/70"
    />
  );
}

/**
 * Scroll and document-title management for client-side navigation.
 * A full reload is never needed; the browser's own scroll restoration
 * is disabled so a new page always begins at the top.
 */
function RouteManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
  }, []);

  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.replace("#", ""));
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  useEffect(() => {
    let title = titles[pathname];
    if (!title && pathname.startsWith("/products/")) {
      const slug = pathname.replace("/products/", "");
      const plant = plants.find((item) => item.slug === slug);
      title = plant
        ? `${plant.name} — Verdant Luxury Botanical Atelier`
        : "Plant not found — Verdant Luxury Botanical Atelier";
    }
    document.title = title ?? "Verdant — Luxury Botanical Atelier";
  }, [pathname]);

  return null;
}

export default function App() {
  const reduce = useReducedMotion();
  const [loading, setLoading] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!prefersReduced) setLoading(true);
  }, []);

  const finishLoading = useCallback(() => setLoading(false), []);

  useEffect(() => {
    const root = document.documentElement;
    if (loading) root.style.overflow = "hidden";
    else root.style.overflow = "";
    return () => {
      root.style.overflow = "";
    };
  }, [loading]);

  return (
    <div className="relative min-h-screen bg-ivory">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-forest focus:px-5 focus:py-3 focus:text-[11px] focus:font-semibold focus:uppercase focus:tracking-[0.16em] focus:text-cream"
      >
        Skip to content
      </a>

      <AnimatePresence>{loading && <LoadingScreen onComplete={finishLoading} />}</AnimatePresence>

      <div className="grain" aria-hidden="true" />
      <ScrollProgress />
      <RouteManager />
      <Header />

      <main id="main">
        <AnimatePresence mode="wait" initial={false}>
          <PageTransition key={location.pathname}>
            <AppRoutes />
          </PageTransition>
        </AnimatePresence>
      </main>

      <Footer />

      {reduce && <span className="sr-only">Reduced motion is enabled across this site.</span>}
    </div>
  );
}
