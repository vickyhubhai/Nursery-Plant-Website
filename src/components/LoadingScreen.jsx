import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { LeafMark } from "./Brand";
import { botanicalEase } from "./Motion";

export function LoadingScreen({ onComplete }) {
  const [progress, setProgress] = useState(0);
  const [finishing, setFinishing] = useState(false);
  const reduce = useReducedMotion();
  const completed = useRef(false);

  useEffect(() => {
    if (reduce) {
      onComplete();
      return;
    }

    let cancelled = false;
    const started = performance.now();
    let assetsReady = false;

    const fontsReady = (document.fonts?.ready ?? Promise.resolve()).catch(() => undefined);
    const windowReady =
      document.readyState === "complete"
        ? Promise.resolve()
        : new Promise((resolve) => {
            window.addEventListener("load", () => resolve(), { once: true });
            window.setTimeout(resolve, 2000);
          });

    Promise.all([fontsReady, windowReady]).then(() => {
      assetsReady = true;
    });

    const interval = window.setInterval(() => {
      if (cancelled) return;
      const elapsed = performance.now() - started;
      const ceiling = assetsReady || elapsed > 2100 ? 100 : 88;
      setProgress((current) => {
        if (current >= ceiling) return current;
        const step = assetsReady ? 7 : current > 65 ? 1.1 : 2.8;
        return Math.min(100, Math.max(current, current + step));
      });
    }, reduce ? 400 : 70);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [onComplete, reduce]);

  useEffect(() => {
    if (progress < 100 || completed.current) return;
    completed.current = true;
    setFinishing(true);
    const timeout = window.setTimeout(onComplete, 520);
    return () => window.clearTimeout(timeout);
  }, [progress, onComplete]);

  return (
    <motion.div
      role="status"
      aria-live="polite"
      aria-label="Loading the Verdant botanical experience"
      className="fixed inset-0 z-[120] flex flex-col overflow-hidden bg-forest text-cream"
      exit={{ y: "-100%" }}
      transition={{ duration: 0.95, ease: botanicalEase }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-50"
        style={{
          background:
            "radial-gradient(70% 55% at 50% 42%, rgba(197,164,119,0.16) 0%, transparent 65%), radial-gradient(40% 40% at 85% 90%, rgba(150,124,92,0.5) 0%, transparent 70%)",
        }}
      />
      <div className="relative flex items-start justify-between px-6 pt-7 sm:px-10 sm:pt-9">
        <span className="eyebrow text-cream/45">Verdant — luxury botanical atelier</span>
        <span className="eyebrow hidden text-cream/45 sm:block">Nature, thoughtfully</span>
      </div>

      <div className="relative flex flex-1 flex-col items-center justify-center px-6">
        <motion.div
          initial={false}
          animate={finishing ? { opacity: 0, y: -12 } : { opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: botanicalEase }}
          className="flex flex-col items-center"
        >
          <div className="relative mb-7 flex h-24 w-24 items-center justify-center">
            <span className="absolute inset-0 rounded-full border border-cream/12" />
            <motion.span
              className="absolute inset-0 rounded-full border border-transparent border-t-sage/70"
              animate={{ rotate: 360 }}
              transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
            />
            <motion.div
              initial={{ scale: 0.82, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 1.1, ease: botanicalEase }}
            >
              <LeafMark className="h-14 w-14 text-cream" />
            </motion.div>
          </div>
          <span className="font-serif text-[2.5rem] leading-none tracking-[0.02em] text-cream sm:text-5xl">
            Verdant
          </span>
          <span className="mt-3 text-[9px] font-medium uppercase tracking-[0.34em] text-cream/50">
            Botanical atelier
          </span>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: finishing ? 0 : 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-12 font-serif text-lg italic text-cream/65 sm:text-xl"
        >
          Something beautiful is growing.
        </motion.p>
      </div>

      <div className="relative px-6 pb-8 sm:px-10 sm:pb-10">
        <div className="mx-auto flex w-full max-w-md items-center gap-4">
          <span className="text-[10px] font-medium tabular-nums tracking-[0.2em] text-cream/50">
            {String(Math.round(progress)).padStart(2, "0")}%
          </span>
          <div className="h-px flex-1 overflow-hidden bg-cream/15">
            <motion.div
              className="h-full bg-sage"
              initial={{ width: "0%" }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.25, ease: "linear" }}
            />
          </div>
          <span className="eyebrow text-[8px] text-cream/35">Nature, thoughtfully</span>
        </div>
      </div>
    </motion.div>
  );
}
