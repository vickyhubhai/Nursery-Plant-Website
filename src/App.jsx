import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { LoadingScreen } from "./components/LoadingScreen";
import { PageTransition } from "./components/PageTransition";
import { SiteSettingsProvider } from "./context/SiteSettingsContext";
import { AppRoutes } from "./routes/AppRoutes";

function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.3 });
  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[55] h-[2px] origin-left bg-botanical/80"
    />
  );
}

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

  return null;
}

export default function App() {
  const reduce = useReducedMotion();
  const [loading, setLoading] = useState(false);
  const location = useLocation();
  const isDedicatedAdmin = location.pathname === "/admin";

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isAdminOrDb = location.pathname.startsWith("/admin") || location.pathname === "/db";
    let alreadyShown = false;
    try {
      alreadyShown = window.sessionStorage.getItem("verdant_intro_shown") === "1";
    } catch {
      alreadyShown = false;
    }
    if (!prefersReduced && !isAdminOrDb && !alreadyShown) {
      setLoading(true);
    }
  }, []); // Run once on initial app mount only

  const finishLoading = useCallback(() => {
    try {
      window.sessionStorage.setItem("verdant_intro_shown", "1");
    } catch {
      // Ignore storage errors
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (loading) root.style.overflow = "hidden";
    else root.style.overflow = "";
    return () => {
      root.style.overflow = "";
    };
  }, [loading]);

  return (
    <SiteSettingsProvider>
      <div className="relative min-h-screen bg-ivory">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-forest focus:px-5 focus:py-3 focus:text-[11px] focus:font-semibold focus:uppercase focus:tracking-[0.16em] focus:text-cream"
        >
          Skip to content
        </a>

        <AnimatePresence>{loading && <LoadingScreen onComplete={finishLoading} />}</AnimatePresence>

        <div className="grain" aria-hidden="true" />
        {!isDedicatedAdmin && <ScrollProgress />}
        <RouteManager />
        {!isDedicatedAdmin && <Header />}

        <main id="main">
          <AnimatePresence mode="wait" initial={false}>
            <PageTransition key={location.pathname}>
              <AppRoutes />
            </PageTransition>
          </AnimatePresence>
        </main>

        {!isDedicatedAdmin && <Footer />}

        {reduce && <span className="sr-only">Reduced motion is enabled across this site.</span>}
      </div>
    </SiteSettingsProvider>
  );
}
