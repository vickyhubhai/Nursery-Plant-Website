import { useEffect, useState } from "react";
import { CtaButton, TextLink } from "@/components/Button";
import { LeafIcon } from "@/components/Icons";
import { Reveal, SectionTag } from "@/components/Motion";
import { PageIntro } from "@/components/PageIntro";
import { PageMeta } from "@/components/PageMeta";
import { PlantCard } from "@/components/PlantCard";
import { plants as fallbackPlants } from "@/data/content";
import { fetchProducts } from "@/services/api";

export default function FeaturedPlantsPage() {
  const [plants, setPlants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    fetchProducts({ featured: true, signal: controller.signal })
      .then(({ plants: list }) => setPlants(list))
      .catch(() => setPlants(fallbackPlants.filter((p) => p.featured)))
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  return (
    <>
      <PageMeta
        title="Featured Plants — Verdant Botanical Atelier"
        description="Meet Verdant's featured botanical specimens — selected for character, resilience, and sculptural form."
        path="/featured-plants"
      />

      <PageIntro
        eyebrow="Studio highlights"
        index="03"
        crumbs={[{ label: "Home", to: "/" }, { label: "Featured Plants" }]}
        title={[<>Signature</>, <><span className="italic-accent text-botanical">specimens.</span></>]}
        description="The plants our studio returns to again and again — chosen for how gracefully they settle into everyday homes and workspaces."
        meta={["Curated selection", "Detailed care notes", "Enquiry based"]}
        image="/images/monstera.webp"
        imageAlt="Featured Monstera Deliciosa plant in warm interior light"
        caption="Selected for form and resilience"
      />

      <section className="bg-ivory py-16 sm:py-20">
        <div className="container-edge">
          <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
            <SectionTag index="—">Currently featured</SectionTag>
            <TextLink to="/products">Browse complete catalog</TextLink>
          </div>

          {loading ? (
            <div className="row g-4" aria-busy="true">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="col-12 col-sm-6 col-lg-4">
                  <div className="aspect-[4/5] w-full animate-pulse rounded bg-sage-soft/55" />
                </div>
              ))}
            </div>
          ) : plants.length === 0 ? (
            <div className="py-12 text-center">
              <LeafIcon className="mx-auto h-7 w-7 text-botanical/50" />
              <p className="mt-3 font-serif text-xl italic text-forest/65">No featured plants listed right now.</p>
            </div>
          ) : (
            <div className="row g-4 g-lg-5">
              {plants.map((plant, idx) => (
                <div key={plant.slug} className="col-12 col-sm-6 col-lg-4">
                  <Reveal delay={(idx % 3) * 0.05}>
                    <PlantCard plant={plant} index={idx} priority={idx < 3} />
                  </Reveal>
                </div>
              ))}
            </div>
          )}

          <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-forest/12 pt-8">
            <p className="max-w-[52ch] text-[11px] text-forest/55">
              Looking for a specific size or light profile? Send us a note and we will recommend suitable plants from our nursery.
            </p>
            <CtaButton to="/contact">Enquire About a Plant</CtaButton>
          </div>
        </div>
      </section>
    </>
  );
}
