import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, CloseIcon, PlusIcon } from "./Icons";
import { botanicalEase } from "./Motion";
import { SmartImage } from "./SmartImage";
import { cn } from "@/utils/cn";

const ratioClass = {
  portrait: "aspect-[4/5]",
  landscape: "aspect-[4/3]",
  square: "aspect-square",
};

/**
 * Masonry gallery with a keyboard accessible, full-screen lightbox.
 * The active filter is managed by the page, so this stays purely presentational.
 */
export function GalleryGrid({ photos, className }) {
  const [index, setIndex] = useState(null);
  const reduce = useReducedMotion();
  const closeRef = useRef(null);
  const dialogRef = useRef(null);
  const lastFocused = useRef(null);

  const open = (i) => {
    lastFocused.current = document.activeElement;
    setIndex(i);
  };
  const close = () => setIndex(null);
  const next = () => setIndex((current) => (current === null ? null : (current + 1) % photos.length));
  const previous = () =>
    setIndex((current) => (current === null ? null : (current - 1 + photos.length) % photos.length));

  useEffect(() => {
    if (index === null) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKey = (event) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowRight") next();
      if (event.key === "ArrowLeft") previous();
      if (event.key === "Tab" && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll("button");
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
      lastFocused.current?.focus();
    };
  }, [index, photos.length]);

  useEffect(() => {
    setIndex(null);
  }, [photos]);

  const photo = index === null ? null : photos[index];

  return (
    <>
      {photos.length === 0 ? (
        <div className="border-t border-forest/15 py-16 text-center">
          <p className="font-serif text-2xl italic text-forest/50">No photographs in this collection yet.</p>
          <p className="mt-2 text-[11px] uppercase tracking-[0.16em] text-forest/35">
            Please try another category
          </p>
        </div>
      ) : (
        <div className={cn("columns-1 gap-4 sm:columns-2 lg:columns-3", className)}>
          {photos.map((item, i) => (
            <motion.div
              key={`${item.src}-${item.caption}`}
              initial={reduce ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-30px" }}
              transition={{ duration: 0.65, delay: (i % 3) * 0.05, ease: botanicalEase }}
              className="mb-4 break-inside-avoid"
            >
              <button
                type="button"
                onClick={() => open(i)}
                aria-label={`View full image: ${item.caption}`}
                className="group relative block w-full overflow-hidden rounded-[2px] bg-botanical/30 text-left"
              >
                <SmartImage
                  src={item.src}
                  alt={item.alt}
                  className={cn("w-full", ratioClass[item.ratio])}
                  imgClassName="transition-transform duration-[1500ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.055]"
                  sizes="(min-width: 1024px) 31vw, (min-width: 640px) 47vw, 92vw"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-forest/85 via-forest/10 to-transparent opacity-65 transition-opacity duration-700 group-hover:opacity-90"
                />
                <span className="absolute right-3.5 top-3.5 flex h-9 w-9 translate-y-1 items-center justify-center rounded-full border border-cream/30 bg-cream/10 text-cream opacity-0 backdrop-blur-md transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                  <PlusIcon className="h-4 w-4" />
                </span>
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-4 sm:p-5">
                  <div>
                    <span className="eyebrow text-[7.5px] text-sage/80">{item.location}</span>
                    <p className="mt-1 font-serif text-[1.25rem] leading-tight text-cream sm:text-[1.4rem]">
                      {item.caption}
                    </p>
                  </div>
                  <span className="mb-1 shrink-0 text-[8px] font-medium tracking-[0.16em] text-cream/40">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
              </button>
            </motion.div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {photo && index !== null && (
          <motion.div
            className="fixed inset-0 z-[100] flex flex-col bg-[#141312]/96 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            role="dialog"
            aria-modal="true"
            aria-label={`Image viewer: ${photo.caption}`}
            ref={dialogRef}
            onClick={(event) => {
              if (event.target === event.currentTarget) close();
            }}
          >
            <div className="flex shrink-0 items-center justify-between px-5 py-5 text-cream sm:px-8">
              <span className="eyebrow text-[9px] text-cream/55">
                {String(index + 1).padStart(2, "0")} / {String(photos.length).padStart(2, "0")}
              </span>
              <button
                ref={closeRef}
                type="button"
                onClick={close}
                aria-label="Close image viewer"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-cream/40 bg-charcoal/40 text-cream backdrop-blur-md transition-colors duration-300 hover:bg-cream hover:text-charcoal"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            </div>

            <div className="flex min-h-0 flex-1 items-center justify-center px-3 sm:px-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={photo.src}
                  initial={reduce ? false : { opacity: 0, scale: 0.985 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduce ? undefined : { opacity: 0 }}
                  transition={{ duration: 0.4, ease: botanicalEase }}
                  className="w-full max-w-5xl"
                >
                  <SmartImage
                    src={photo.src}
                    alt={photo.alt}
                    priority
                    plain
                    className="mx-auto h-[54svh] w-full bg-transparent sm:h-[64svh]"
                    imgClassName="object-contain"
                  />
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="shrink-0 px-5 pb-6 pt-4 sm:px-8 sm:pb-8">
              <div className="mx-auto flex w-full max-w-5xl flex-wrap items-end justify-between gap-4 border-t border-cream/15 pt-4">
                <div>
                  <span className="eyebrow text-[8px] text-sage/70">{photo.location}</span>
                  <p className="mt-1 font-serif text-2xl leading-none text-cream sm:text-3xl">
                    {photo.caption}
                  </p>
                  <p className="mt-2 text-[9px] uppercase tracking-[0.12em] text-cream/35">
                    Photo: {photo.credit}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={previous}
                    aria-label="Previous image"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-cream/40 bg-charcoal/40 text-cream backdrop-blur-md transition-colors duration-300 hover:bg-cream hover:text-charcoal"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={next}
                    aria-label="Next image"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-cream/40 bg-charcoal/40 text-cream backdrop-blur-md transition-colors duration-300 hover:bg-cream hover:text-charcoal"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
