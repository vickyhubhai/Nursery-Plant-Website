import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CtaButton, TextLink } from "@/components/Button";
import { ArrowUpRight } from "@/components/Icons";
import { MaskedLines, Reveal, SectionTag } from "@/components/Motion";
import { PageIntro } from "@/components/PageIntro";
import { PageMeta } from "@/components/PageMeta";
import { SmartImage } from "@/components/SmartImage";
import { botanicalCollections, plants as fallbackPlants } from "@/data/content";
import { fetchProducts } from "@/services/api";

export default function CollectionsPage() {
  const [plants, setPlants] = useState(fallbackPlants);

  useEffect(() => {
    const controller = new AbortController();
    fetchProducts({ signal: controller.signal })
      .then(({ plants: list }) => {
        if (list.length > 0) setPlants(list);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  return (
    <>
      <PageMeta
        title="Botanical Collections — Verdant Botanical Atelier"
        description="Explore curated botanical collections tailored to room light, beginner confidence, architectural presence, and sunlit sills."
        path="/collections"
      />

      <PageIntro
        eyebrow="Curated groupings"
        index="02"
        crumbs={[{ label: "Home", to: "/" }, { label: "Collections" }]}
        title={[<>Botanical</>, <><span className="italic-accent text-botanical">collections.</span></>]}
        description="Groupings built around how people actually live with plants — from low-light flats to sunlit windowsills and statement living spaces."
        meta={["Curated by light", "Habit-matched", "Informational guide"]}
        image="/images/hero-interior.webp"
        imageAlt="Curated indoor botanical collection in warm natural light"
        caption="Collected by temperament and light"
      />

      <section className="bg-ivory py-16 sm:py-20">
        <div className="container-edge space-y-16">
          {botanicalCollections.map((col, idx) => {
            const matchedPlants = plants.filter((p) => col.plantSlugs.includes(p.slug));
            return (
              <Reveal key={col.slug} y={20}>
                <article className="row g-4 g-lg-5 align-items-center border-b border-forest/12 pb-14">
                  <div className={`col-12 col-lg-5 ${idx % 2 === 1 ? "order-lg-2" : ""}`}>
                    <div className="overflow-hidden rounded-tl-[80px] bg-sage-soft shadow-sm">
                      <SmartImage
                        src={col.image}
                        alt={col.alt}
                        className="aspect-[4/3] w-full"
                        imgClassName="transition-transform duration-1000 hover:scale-[1.04]"
                      />
                    </div>
                  </div>

                  <div className={`col-12 col-lg-7 ${idx % 2 === 1 ? "order-lg-1" : ""}`}>
                    <SectionTag index={col.number} className="mb-3">
                      {col.subtitle}
                    </SectionTag>
                    <MaskedLines
                      as="h2"
                      className="serif-display text-[clamp(2rem,4vw,3.1rem)] text-forest"
                      lines={[col.title]}
                    />
                    <p className="body-copy mt-4 max-w-[54ch]">{col.description}</p>

                    {matchedPlants.length > 0 && (
                      <div className="mt-6 flex flex-wrap gap-2.5">
                        {matchedPlants.map((plant) => (
                          <Link
                            key={plant.slug}
                            to={`/products/${plant.slug}`}
                            className="inline-flex items-center gap-2 rounded-full border border-forest/15 bg-cream px-3.5 py-2 text-[11px] font-medium text-forest transition-colors hover:border-botanical hover:text-botanical"
                          >
                            <span>{plant.name}</span>
                            <ArrowUpRight className="h-3 w-3 opacity-60" />
                          </Link>
                        ))}
                      </div>
                    )}

                    <div className="mt-7 flex flex-wrap items-center gap-5">
                      <CtaButton to="/products" variant="outline">
                        Explore Plants
                      </CtaButton>
                      <TextLink to="/contact">Request Collection Advice</TextLink>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>
    </>
  );
}
