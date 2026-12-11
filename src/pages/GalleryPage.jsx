import { useEffect, useState } from "react";
import { CtaButton, TextLink } from "@/components/Button";
import { GalleryGrid } from "@/components/Gallery";
import { LeafIcon } from "@/components/Icons";
import { PageIntro } from "@/components/PageIntro";
import { PageMeta } from "@/components/PageMeta";
import { Reveal, SectionTag } from "@/components/Motion";
import { galleryCategories as defaultCategories } from "@/data/content";
import { fetchGallery } from "@/services/api";
import { cn } from "@/utils/cn";

export default function GalleryPage() {
  const [category, setCategory] = useState("all");
  const [photos, setPhotos] = useState([]);
  const [categories, setCategories] = useState(defaultCategories);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");

    fetchGallery({ category, signal: controller.signal })
      .then(({ photos: nextPhotos, meta }) => {
        setPhotos(nextPhotos);
        if (Array.isArray(meta?.categories) && meta.categories.length > 0) {
          setCategories(meta.categories);
        }
      })
      .catch((err) => {
        if (err?.name === "AbortError") return;
        setError(err?.message || "Unable to load the gallery photographs right now.");
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [category, retryToken]);

  return (
    <>
      <PageMeta
        title="Botanical Gallery — Verdant Botanical Atelier"
        description="Explore genuine botanical photography of glasshouses, living interiors, leaves, and nursery tending."
        path="/gallery"
        image="/images/cta-canopy.webp"
      />
      <PageIntro
        eyebrow="The gallery"
        index="05"
        dark
        crumbs={[{ label: "Home", to: "/" }, { label: "Gallery" }]}
        title={[
          <>A world,</>,
          <>
            in <span className="italic-accent text-sage">green.</span>
          </>,
        ]}
        description="Leaves, light and the people who tend them. A visual field guide to the places and living forms that shape the Verdant point of view."
        meta={["Genuine photography", "Full-screen viewer", "Pexels credits"]}
        image="/images/cta-canopy.webp"
        imageAlt="A dense canopy of deep green leaves in soft natural light"
        caption="A field guide to green"
      />

      <section aria-label="Photography collection" className="bg-forest pb-16 text-cream sm:pb-20">
        <div className="container-edge">
          <Reveal className="border-y border-cream/15 py-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="no-scrollbar -mx-1 flex items-center gap-1.5 overflow-x-auto px-1">
                {categories.map((item) => {
                  const active = category === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setCategory(item.id)}
                      aria-pressed={active}
                      className={cn(
                        "shrink-0 rounded-full border px-3.5 py-2 text-[9px] font-semibold uppercase tracking-[0.12em] transition-all duration-400",
                        active
                          ? "border-cream bg-cream text-forest"
                          : "border-cream/20 text-cream/55 hover:border-cream/50 hover:text-cream"
                      )}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
              <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-cream/35" aria-live="polite">
                {loading
                  ? "Loading…"
                  : `${String(photos.length).padStart(2, "0")} ${photos.length === 1 ? "photograph" : "photographs"}`}
              </span>
            </div>
          </Reveal>

          <div className="mt-7 sm:mt-8">
            {loading ? (
              <div
                aria-busy="true"
                aria-label="Loading gallery photographs"
                className="columns-1 gap-4 sm:columns-2 lg:columns-3"
              >
                {["aspect-[4/3]", "aspect-[4/5]", "aspect-[4/3]", "aspect-[4/5]", "aspect-[4/3]", "aspect-[4/3]"].map(
                  (ratio, index) => (
                    <div
                      key={index}
                      className={cn(
                        "mb-4 w-full animate-pulse break-inside-avoid rounded-[2px] bg-cream/10 motion-reduce:animate-none",
                        ratio
                      )}
                    />
                  )
                )}
              </div>
            ) : error ? (
              <div role="alert" className="border-t border-cream/15 py-16 text-center">
                <LeafIcon className="mx-auto h-8 w-8 text-sage/55" />
                <p className="mt-4 font-serif text-2xl italic text-cream/75">
                  The gallery could not be reached.
                </p>
                <p className="mt-2 text-[11px] text-cream/50">{error}</p>
                <button
                  type="button"
                  onClick={() => setRetryToken((count) => count + 1)}
                  className="mt-5 rounded-full border border-cream/25 px-5 py-2.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-cream transition-colors hover:border-cream hover:bg-cream hover:text-forest"
                >
                  Try again
                </button>
              </div>
            ) : (
              <GalleryGrid photos={photos} />
            )}
          </div>

          <Reveal className="mt-10 flex flex-col gap-5 border-t border-cream/12 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-start gap-2 text-[10px] leading-relaxed text-cream/38">
              <LeafIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sage/60" />
              Genuine botanical photography from Pexels contributors. Individual photographer credits
              appear in the full-screen viewer.
            </p>
            <CtaButton to="/contact" variant="outline-light">
              Enquire about our spaces
            </CtaButton>
          </Reveal>
        </div>
      </section>

      <section className="border-t border-cream/10 bg-forest py-10">
        <div className="container-edge flex flex-wrap items-center justify-between gap-4">
          <SectionTag index="—" light className="text-[8px]">
            Looking for a particular plant or view?
          </SectionTag>
          <TextLink to="/products" light>
            Explore the living collection
          </TextLink>
        </div>
      </section>
    </>
  );
}
