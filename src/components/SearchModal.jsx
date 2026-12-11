import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { plantCareGuides, plants as fallbackPlants, services as fallbackServices } from "@/data/content";
import { fetchBlogPosts, fetchFaqs, fetchProducts, fetchServices } from "@/services/api";
import { ArrowUpRight, CloseIcon, LeafIcon, SearchIcon } from "./Icons";
import { botanicalEase } from "./Motion";

/**
 * Global search overlay for catalog plants, plant care guides, services, FAQs, and journal articles.
 */
export function SearchModal({ open, onClose }) {
  const reduce = useReducedMotion();
  const inputRef = useRef(null);
  const [query, setQuery] = useState("");
  const [plants, setPlants] = useState(fallbackPlants);
  const [services, setServices] = useState(fallbackServices);
  const [faqs, setFaqs] = useState([]);
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timer = window.setTimeout(() => inputRef.current?.focus(), 60);

    const controller = new AbortController();
    Promise.all([
      fetchProducts({ signal: controller.signal }).catch(() => ({ plants: fallbackPlants })),
      fetchServices({ signal: controller.signal }).catch(() => ({ services: fallbackServices })),
      fetchFaqs({ signal: controller.signal }).catch(() => []),
      fetchBlogPosts({ signal: controller.signal }).catch(() => []),
    ]).then(([pRes, sRes, fRes, bRes]) => {
      if (pRes?.plants?.length) setPlants(pRes.plants);
      if (sRes?.services?.length) setServices(sRes.services);
      if (Array.isArray(fRes)) setFaqs(fRes);
      if (Array.isArray(bRes)) setPosts(bRes);
    });

    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const results = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) {
      return {
        plants: plants.slice(0, 4),
        care: plantCareGuides.slice(0, 3),
        posts: posts.slice(0, 2),
        services: services.slice(0, 2),
        faqs: [],
      };
    }
    return {
      plants: plants
        .filter((p) => `${p.name} ${p.latin} ${p.blurb} ${p.categoryLabel}`.toLowerCase().includes(term))
        .slice(0, 5),
      care: plantCareGuides
        .filter((g) => `${g.title} ${g.summary}`.toLowerCase().includes(term))
        .slice(0, 3),
      posts: posts
        .filter((b) => `${b.title} ${b.excerpt} ${b.category}`.toLowerCase().includes(term))
        .slice(0, 3),
      services: services
        .filter((s) => `${s.title} ${s.strapline} ${s.description}`.toLowerCase().includes(term))
        .slice(0, 3),
      faqs: faqs
        .filter((f) => `${f.question} ${f.answer}`.toLowerCase().includes(term))
        .slice(0, 3),
    };
  }, [query, plants, services, faqs, posts]);

  const totalCount =
    results.plants.length +
    results.care.length +
    results.posts.length +
    results.services.length +
    results.faqs.length;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Search Verdant"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="fixed inset-0 z-[110] flex items-start justify-center bg-forest/70 px-4 pt-16 backdrop-blur-md sm:pt-24"
        >
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 18, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? undefined : { opacity: 0, y: 12 }}
            transition={{ duration: 0.4, ease: botanicalEase }}
            className="glass-surface w-full max-w-3xl overflow-hidden rounded-sm bg-ivory/95 text-forest"
          >
            <div className="flex items-center gap-3 border-b border-forest/12 px-5 py-4">
              <SearchIcon className="h-4 w-4 shrink-0 text-botanical" />
              <label htmlFor="global-search-input" className="sr-only">
                Search plants, care guides, services, and journal
              </label>
              <input
                ref={inputRef}
                id="global-search-input"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search plants, light needs, care guides, or articles…"
                className="h-9 flex-1 bg-transparent text-[14px] text-forest outline-none placeholder:text-forest/35"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-forest/15 text-forest/65 transition-colors hover:bg-forest hover:text-cream"
              >
                <CloseIcon className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="max-h-[68vh] overflow-y-auto p-5 sm:p-6">
              {totalCount === 0 ? (
                <div className="py-10 text-center">
                  <LeafIcon className="mx-auto h-7 w-7 text-botanical/45" />
                  <p className="mt-3 font-serif text-xl italic text-forest/65">
                    No botanical notes matched “{query}”.
                  </p>
                  <Link
                    to="/contact"
                    onClick={onClose}
                    className="mt-3 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-botanical underline underline-offset-4"
                  >
                    Ask the studio directly <ArrowUpRight className="h-3 w-3" />
                  </Link>
                </div>
              ) : (
                <div className="space-y-6">
                  {results.plants.length > 0 && (
                    <div>
                      <p className="eyebrow mb-2.5 text-[8px] text-forest/45">
                        {query ? "Matching plants" : "Featured plants"}
                      </p>
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        {results.plants.map((plant) => (
                          <Link
                            key={plant.slug}
                            to={`/products/${plant.slug}`}
                            onClick={onClose}
                            className="group flex items-center gap-3 rounded-sm border border-forest/10 bg-cream/70 p-2.5 transition-colors hover:border-botanical/40 hover:bg-cream"
                          >
                            <img
                              src={plant.image}
                              alt={plant.name}
                              className="h-12 w-12 shrink-0 rounded-sm object-cover"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate font-serif text-lg leading-tight text-forest group-hover:text-botanical">
                                {plant.name}
                              </p>
                              <p className="truncate text-[10px] italic text-forest/50">
                                {plant.latin} · {plant.light}
                              </p>
                            </div>
                            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-forest/35 group-hover:text-botanical" />
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {results.care.length > 0 && (
                    <div>
                      <p className="eyebrow mb-2 text-[8px] text-forest/45">Plant care guides</p>
                      <div className="grid gap-2 sm:grid-cols-3">
                        {results.care.map((guide) => (
                          <Link
                            key={guide.id}
                            to={`/plant-care#${guide.id}`}
                            onClick={onClose}
                            className="rounded-sm border border-forest/10 bg-cream/60 p-3 transition-colors hover:border-botanical/40"
                          >
                            <p className="font-serif text-base text-forest">{guide.title}</p>
                            <p className="mt-1 line-clamp-2 text-[10.5px] text-forest/55">{guide.summary}</p>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {results.posts.length > 0 && (
                    <div>
                      <p className="eyebrow mb-2 text-[8px] text-forest/45">Botanical journal</p>
                      <div className="space-y-1.5">
                        {results.posts.map((post) => (
                          <Link
                            key={post.slug}
                            to={`/journal/${post.slug}`}
                            onClick={onClose}
                            className="flex items-center justify-between gap-3 border-b border-forest/10 py-2 text-[12px] text-forest/80 hover:text-botanical"
                          >
                            <span className="font-serif text-base">{post.title}</span>
                            <span className="text-[9px] uppercase tracking-[0.14em] text-forest/40">{post.category}</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {results.services.length > 0 && (
                    <div>
                      <p className="eyebrow mb-2 text-[8px] text-forest/45">Nursery services</p>
                      <div className="flex flex-wrap gap-2">
                        {results.services.map((s) => (
                          <Link
                            key={s.number}
                            to="/services"
                            onClick={onClose}
                            className="rounded-full border border-forest/15 px-3 py-1.5 text-[10px] font-medium text-forest/75 hover:border-botanical hover:text-botanical"
                          >
                            {s.title}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {results.faqs.length > 0 && (
                    <div>
                      <p className="eyebrow mb-2 text-[8px] text-forest/45">FAQs</p>
                      <div className="space-y-1.5">
                        {results.faqs.map((faq) => (
                          <Link
                            key={faq.question}
                            to="/faqs"
                            onClick={onClose}
                            className="block border-b border-forest/10 py-1.5 text-[12px] text-forest/75 hover:text-botanical"
                          >
                            {faq.question}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
