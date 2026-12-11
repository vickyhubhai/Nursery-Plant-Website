import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CtaButton, TextLink } from "@/components/Button";
import { ArrowUpRight, LeafIcon } from "@/components/Icons";
import { JsonLd } from "@/components/JsonLd";
import { MaskedLines, Reveal, SectionTag } from "@/components/Motion";
import { PageIntro } from "@/components/PageIntro";
import { PageMeta } from "@/components/PageMeta";
import { PlantCard } from "@/components/PlantCard";
import { SmartImage } from "@/components/SmartImage";
import { fetchCategories, fetchProducts } from "@/services/api";

export default function CategoriesPage() {
  const { slug } = useParams();
  const [categories, setCategories] = useState([]);
  const [plants, setPlants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    Promise.all([
      fetchCategories({ signal: controller.signal }),
      fetchProducts({
        category: slug || "all",
        signal: controller.signal,
      }),
    ])
      .then(([cats, prod]) => {
        setCategories(cats);
        setPlants(prod.plants || []);
      })
      .catch(() => {})
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [slug]);

  const activeCategory = slug
    ? categories.find((c) => c.slug === slug || c.id === slug)
    : null;

  return (
    <>
      <PageMeta
        title={
          activeCategory
            ? `${activeCategory.label} Plants — Verdant Botanical Atelier`
            : "Plant Categories — Verdant Botanical Atelier"
        }
        description={
          activeCategory?.description ||
          "Browse indoor plants organized by botanical category: tropical foliage, resilient foliage, flowering plants, and sunlit succulents."
        }
        path={slug ? `/categories/${slug}` : "/categories"}
      />
      <JsonLd
        id="categories-breadcrumb"
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: "https://nursery-plant.netlify.app/" },
            { "@type": "ListItem", position: 2, name: "Plant Categories", item: "https://nursery-plant.netlify.app/categories" },
          ],
        }}
      />

      <PageIntro
        eyebrow={activeCategory ? "Category" : "Plant categories"}
        index="02"
        crumbs={
          activeCategory
            ? [{ label: "Home", to: "/" }, { label: "Categories", to: "/categories" }, { label: activeCategory.label }]
            : [{ label: "Home", to: "/" }, { label: "Categories" }]
        }
        title={
          activeCategory
            ? [<>{activeCategory.label}</>, <><span className="italic-accent text-botanical">plants.</span></>]
            : [<>Grouped by</>, <><span className="italic-accent text-botanical">character.</span></>]
        }
        description={
          activeCategory?.description ||
          "Explore our plant catalog by botanical family and indoor temperament — from broad tropical leaves to compact sunlit succulents."
        }
        meta={["Informational catalog", "Care specs included", "Enquiry based"]}
        image={activeCategory?.image || "/images/gallery-vines.webp"}
        imageAlt={activeCategory ? `${activeCategory.label} plants at Verdant` : "Curated plant categories"}
        caption={activeCategory ? activeCategory.label : "Botanical categories"}
      />

      <section className="bg-cream py-16 sm:py-20">
        <div className="container-edge">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <SectionTag index="—" className="mb-3">
                Explore by family
              </SectionTag>
              <MaskedLines
                as="h2"
                className="serif-display text-[clamp(2rem,4vw,3.2rem)] text-forest"
                lines={[<>Choose a botanical <span className="italic-accent text-botanical">direction.</span></>]}
              />
            </div>
            {slug && <TextLink to="/categories">View all categories</TextLink>}
          </div>

          <div className="row g-4">
            {categories.map((cat, idx) => {
              const catSlug = cat.slug || cat.id;
              const isActive = slug === catSlug;
              return (
                <div key={catSlug} className="col-12 col-sm-6 col-lg-3">
                  <Reveal delay={idx * 0.05} className="h-100">
                    <Link
                      to={`/categories/${catSlug}`}
                      className={`group block h-100 overflow-hidden rounded-sm border transition-all duration-400 ${
                        isActive
                          ? "border-botanical bg-forest text-cream shadow-lg"
                          : "border-forest/12 bg-ivory text-forest hover:border-botanical/50"
                      }`}
                    >
                      <SmartImage
                        src={cat.image || "/images/monstera.webp"}
                        alt={cat.label}
                        className="aspect-[4/3] w-full"
                        imgClassName="transition-transform duration-700 group-hover:scale-[1.04]"
                      />
                      <div className="p-4">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-serif text-2xl leading-tight">{cat.label}</h3>
                          <ArrowUpRight className="h-4 w-4 shrink-0 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </div>
                        <p className={`mt-2 text-[11.5px] leading-relaxed ${isActive ? "text-cream/70" : "text-forest/60"}`}>
                          {cat.description}
                        </p>
                        {typeof cat.plantCount === "number" && (
                          <p className={`mt-3 text-[9px] font-semibold uppercase tracking-[0.15em] ${isActive ? "text-sage" : "text-botanical"}`}>
                            {cat.plantCount} {cat.plantCount === 1 ? "plant" : "plants"}
                          </p>
                        )}
                      </div>
                    </Link>
                  </Reveal>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-ivory py-16 sm:py-20">
        <div className="container-edge">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-serif text-[clamp(1.8rem,3.5vw,2.7rem)] text-forest">
              {activeCategory ? `${activeCategory.label} collection` : "All catalog plants"}
            </h2>
            <CtaButton to="/products" variant="outline">
              Open Full Catalog Filter
            </CtaButton>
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
            <div className="border-y border-forest/12 py-14 text-center">
              <LeafIcon className="mx-auto h-7 w-7 text-botanical/50" />
              <p className="mt-3 font-serif text-xl italic text-forest/65">
                No plants are currently listed in this category.
              </p>
            </div>
          ) : (
            <div className="row g-4 g-lg-5">
              {plants.map((plant, idx) => (
                <div key={plant.slug} className="col-12 col-sm-6 col-lg-4">
                  <Reveal delay={(idx % 3) * 0.05}>
                    <PlantCard plant={plant} index={idx} />
                  </Reveal>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
