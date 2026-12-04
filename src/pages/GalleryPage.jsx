import { useMemo, useState } from "react";
import { CtaButton, TextLink } from "@/components/Button";
import { GalleryGrid } from "@/components/Gallery";
import { LeafIcon } from "@/components/Icons";
import { PageIntro } from "@/components/PageIntro";
import { Reveal, SectionTag } from "@/components/Motion";
import { galleryCategories, galleryPhotos } from "@/data/content";
import { cn } from "@/utils/cn";

export default function GalleryPage() {
  const [category, setCategory] = useState("all");

  const photos = useMemo(
    () => (category === "all" ? galleryPhotos : galleryPhotos.filter((photo) => photo.category === category)),
    [category]
  );

  return (
    <>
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
                {galleryCategories.map((item) => {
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
              <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-cream/35">
                {String(photos.length).padStart(2, "0")} {photos.length === 1 ? "photograph" : "photographs"}
              </span>
            </div>
          </Reveal>

          <div className="mt-7 sm:mt-8">
            <GalleryGrid photos={photos} />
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
