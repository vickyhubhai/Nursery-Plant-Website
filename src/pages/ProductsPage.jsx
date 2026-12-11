import { useEffect, useState } from "react";
import { CtaButton, TextLink } from "@/components/Button";
import { CloseIcon, DropIcon, LeafIcon, SunIcon } from "@/components/Icons";
import { PageIntro } from "@/components/PageIntro";
import { PageMeta } from "@/components/PageMeta";
import { PlantCard } from "@/components/PlantCard";
import { Reveal, SectionTag } from "@/components/Motion";
import { plantCategories as defaultCategories } from "@/data/content";
import { fetchProducts } from "@/services/api";
import { cn } from "@/utils/cn";

const sortOptions = [
  { id: "curated", label: "Curated order" },
  { id: "az", label: "Name, A–Z" },
  { id: "easy", label: "Easiest care first" },
  { id: "light", label: "Low light first" },
];

export default function ProductsPage() {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("curated");

  const [plants, setPlants] = useState([]);
  const [categories, setCategories] = useState(defaultCategories);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(query);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");

    fetchProducts({
      search: debouncedQuery,
      category,
      sort,
      signal: controller.signal,
    })
      .then(({ plants: nextPlants, meta }) => {
        setPlants(nextPlants);
        if (Array.isArray(meta?.categories) && meta.categories.length > 0) {
          setCategories(meta.categories);
        }
      })
      .catch((err) => {
        if (err?.name === "AbortError") return;
        setError(err?.message || "Unable to load the plant collection right now.");
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [debouncedQuery, category, sort, retryToken]);

  const activeCategory = categories.find((item) => item.id === category);

  const reset = () => {
    setQuery("");
    setDebouncedQuery("");
    setCategory("all");
    setSort("curated");
  };

  return (
    <>
      <PageMeta
        title="Plant Catalog — Verdant Botanical Atelier"
        description="Explore Verdant's informational plant catalog with light, watering, and care profiles for indoor tropicals, foliage, flowering plants, and succulents."
        path="/products"
      />
      <PageIntro
        eyebrow="The collection"
        index="02"
        crumbs={[{ label: "Home", to: "/" }, { label: "Products" }]}
        title={[
          <>Living things,</>,
          <>
            chosen with <span className="italic-accent text-botanical">care.</span>
          </>,
        ]}
        description="Considered plants for real rooms. Explore their temperament, preferred light and care rhythm — then open a plant to read its full story."
        meta={["No prices published", "Care notes included", "Advice by conversation"]}
        image="/images/gallery-vines.webp"
        imageAlt="A collection of healthy potted plants in terracotta and stone pots on a nursery shelf"
        caption="The collection, gathered in one place"
      />

      <section aria-label="Plant catalogue" className="bg-ivory pb-20 sm:pb-24">
        <div className="container-edge">
          <Reveal className="border-y border-forest/12 py-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative w-full lg:max-w-[360px]">
                <label htmlFor="plant-search" className="sr-only">
                  Search the plant collection
                </label>
                <input
                  id="plant-search"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search by name, care need or character…"
                  className="glass-field h-11 w-full border-b border-forest/20 bg-transparent pr-9 text-[12.5px] text-forest outline-none transition-colors placeholder:text-[11px] placeholder:text-forest/30 focus:border-botanical"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear plant search"
                    className="absolute right-0 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-forest/45 transition-colors hover:bg-sage/25 hover:text-forest"
                  >
                    <CloseIcon className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <LeafIcon className="absolute right-1 top-1/2 h-4 w-4 -translate-y-1/2 text-forest/25" />
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
                <div>
                  <label htmlFor="plant-sort" className="sr-only">
                    Sort plants
                  </label>
                  <select
                    id="plant-sort"
                    value={sort}
                    onChange={(event) => setSort(event.target.value)}
                    className="glass-field h-9 border-b border-forest/20 bg-transparent px-3 pr-4 text-[9px] font-semibold uppercase tracking-[0.12em] text-forest/65 outline-none transition-colors focus:border-botanical"
                  >
                    {sortOptions.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/35" aria-live="polite">
                  {loading
                    ? "Loading…"
                    : `${String(plants.length).padStart(2, "0")} ${plants.length === 1 ? "plant" : "plants"}`}
                </span>
              </div>
            </div>

            <div className="no-scrollbar -mx-1 mt-4 flex items-center gap-1.5 overflow-x-auto px-1 pb-1">
              {categories.map((item) => {
                const active = category === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCategory(item.id)}
                    aria-pressed={active}
                    className={cn(
                      "glass-chip shrink-0 rounded-full border px-3.5 py-2 text-[9px] font-semibold uppercase tracking-[0.12em] transition-all duration-400",
                      active
                        ? "border-forest bg-forest text-cream"
                        : "border-forest/15 text-forest/55 hover:border-forest/40 hover:text-forest"
                    )}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
            {activeCategory && category !== "all" && (
              <p className="mt-2 text-[10px] italic text-forest/45">{activeCategory.description}</p>
            )}
          </Reveal>

          {loading ? (
            <div
              aria-busy="true"
              aria-label="Loading plant collection"
              className="mt-8 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-6 lg:gap-y-12"
            >
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="space-y-4">
                  <div className="aspect-[4/5] w-full animate-pulse rounded-[3px] bg-sage-soft/60 motion-reduce:animate-none" />
                  <div className="h-5 w-2/3 animate-pulse rounded bg-forest/10 motion-reduce:animate-none" />
                  <div className="h-4 w-5/6 animate-pulse rounded bg-forest/8 motion-reduce:animate-none" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div role="alert" className="mt-10 border-t border-forest/15 py-16 text-center">
              <LeafIcon className="mx-auto h-8 w-8 text-earth/50" />
              <p className="mt-4 font-serif text-2xl italic text-forest/70">
                The studio collection could not be reached.
              </p>
              <p className="mt-2 text-[11px] text-forest/50">{error}</p>
              <button
                type="button"
                onClick={() => setRetryToken((count) => count + 1)}
                className="mt-5 rounded-full border border-forest/20 px-5 py-2.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-forest transition-colors hover:border-forest hover:bg-forest hover:text-cream"
              >
                Try again
              </button>
            </div>
          ) : plants.length > 0 ? (
            <div className="mt-8 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-6 lg:gap-y-12">
              {plants.map((plant, index) => (
                <Reveal key={plant.slug} delay={(index % 3) * 0.05} y={18}>
                  <PlantCard plant={plant} index={index} priority={index < 3} />
                </Reveal>
              ))}
            </div>
          ) : (
            <Reveal className="mt-10 border-t border-forest/15 py-16 text-center">
              <LeafIcon className="mx-auto h-8 w-8 text-botanical/40" />
              <p className="mt-4 font-serif text-2xl italic text-forest/60">
                Nothing in the collection matches that yet.
              </p>
              <p className="mt-2 text-[11px] text-forest/40">
                Try a broader care need, or clear your filters to see the full collection.
              </p>
              <button
                type="button"
                onClick={reset}
                className="mt-5 rounded-full border border-forest/20 px-5 py-2.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-forest transition-colors hover:border-forest hover:bg-forest hover:text-cream"
              >
                Clear filters
              </button>
            </Reveal>
          )}

          <Reveal className="mt-12 flex flex-col gap-5 border-t border-forest/12 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-[62ch] text-[10.5px] leading-relaxed text-forest/42">
              This is a curated introduction, not a shop. We do not publish prices, stock or
              delivery promises here — each plant is discussed individually so the choice suits your
              space. Care requirements are general guidance, not a guarantee.
            </p>
            <CtaButton to="/contact">Ask about the collection</CtaButton>
          </Reveal>
        </div>
      </section>

      <section className="border-t border-forest/12 bg-cream py-12 sm:py-14">
        <div className="container-edge flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-x-7 gap-y-3">
            {[
              { Icon: SunIcon, label: "Light notes on every plant" },
              { Icon: DropIcon, label: "Honest watering guidance" },
              { Icon: LeafIcon, label: "Grown for resilience" },
            ].map(({ Icon, label }) => (
              <span key={label} className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.1em] text-forest/50">
                <Icon className="h-4 w-4 text-botanical/70" />
                {label}
              </span>
            ))}
          </div>
          <SectionTag index="—" className="text-[8px]">
            Not sure which plant? Ask us
          </SectionTag>
          <TextLink to="/contact" className="shrink-0">
            Talk to the studio
          </TextLink>
        </div>
      </section>
    </>
  );
}
