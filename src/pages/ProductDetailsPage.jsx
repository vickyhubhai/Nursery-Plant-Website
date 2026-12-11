import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CtaButton, TextLink } from "@/components/Button";
import { ArrowLeft, ArrowUpRight, DropIcon, HomeIcon, LeafIcon, SunIcon } from "@/components/Icons";
import { JsonLd } from "@/components/JsonLd";
import { MaskedLines, Reveal, SectionTag } from "@/components/Motion";
import { PageMeta } from "@/components/PageMeta";
import { PlantCard } from "@/components/PlantCard";
import { SmartImage } from "@/components/SmartImage";
import { fetchProductBySlug, fetchProducts } from "@/services/api";

const careIcons = {
  Light: SunIcon,
  Water: DropIcon,
  Humidity: DropIcon,
  Temperature: SunIcon,
  Size: HomeIcon,
  Temperament: LeafIcon,
};

export default function ProductDetailsPage() {
  const { id } = useParams();
  const [plant, setPlant] = useState(null);
  const [allPlants, setAllPlants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState("");
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setNotFound(false);
    setError("");

    Promise.all([
      fetchProductBySlug(id, { signal: controller.signal }),
      fetchProducts({ signal: controller.signal }).catch(() => ({ plants: [] })),
    ])
      .then(([loadedPlant, collection]) => {
        if (!loadedPlant) {
          setNotFound(true);
          return;
        }
        setPlant(loadedPlant);
        setAllPlants(collection?.plants || []);
        document.title = `${loadedPlant.name} — Verdant Luxury Botanical Atelier`;
      })
      .catch((err) => {
        if (err?.name === "AbortError") return;
        if (err?.status === 404) {
          setNotFound(true);
          document.title = "Plant not found — Verdant Luxury Botanical Atelier";
        } else {
          setError(err?.message || "Unable to load this plant right now.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [id, retryToken]);

  if (loading) {
    return (
      <section aria-busy="true" aria-label="Loading plant details" className="bg-ivory pb-20 pt-[124px]">
        <div className="container-edge grid gap-9 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <div className="aspect-[4/5] w-full animate-pulse rounded-tl-[90px] bg-sage-soft/60 sm:rounded-tl-[130px] motion-reduce:animate-none" />
          </div>
          <div className="space-y-5 lg:col-span-6 lg:pt-4">
            <div className="h-4 w-32 animate-pulse rounded bg-forest/10 motion-reduce:animate-none" />
            <div className="h-12 w-3/4 animate-pulse rounded bg-forest/10 motion-reduce:animate-none" />
            <div className="h-5 w-1/3 animate-pulse rounded bg-forest/8 motion-reduce:animate-none" />
            <div className="h-24 w-full animate-pulse rounded bg-forest/8 motion-reduce:animate-none" />
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="flex min-h-[80svh] items-center bg-ivory pt-[100px]">
        <div role="alert" className="container-edge text-center">
          <LeafIcon className="mx-auto h-10 w-10 text-earth/50" />
          <p className="eyebrow mt-5 text-[9px] text-forest/40">Studio connection</p>
          <h1 className="mx-auto mt-3 max-w-[18ch] font-serif text-[clamp(2.2rem,4.5vw,3.4rem)] leading-[1.05] text-forest">
            Unable to load this plant.
          </h1>
          <p className="mx-auto mt-4 max-w-[44ch] text-[13px] leading-relaxed text-forest/55">{error}</p>
          <div className="mt-7 flex flex-wrap justify-center gap-4">
            <button
              type="button"
              onClick={() => setRetryToken((count) => count + 1)}
              className="rounded-full bg-forest px-6 py-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-cream transition-colors hover:bg-botanical"
            >
              Try again
            </button>
            <TextLink to="/products" className="self-center">
              Back to the collection
            </TextLink>
          </div>
        </div>
      </section>
    );
  }

  if (notFound || !plant) {
    return (
      <section className="flex min-h-[80svh] items-center bg-ivory pt-[100px]">
        <div className="container-edge text-center">
          <LeafIcon className="mx-auto h-10 w-10 text-botanical/45" />
          <p className="eyebrow mt-5 text-[9px] text-forest/40">Plant not found</p>
          <h1 className="mx-auto mt-3 max-w-[16ch] font-serif text-[clamp(2.4rem,5vw,4rem)] leading-[1.02] text-forest">
            This one has wandered off the shelf.
          </h1>
          <p className="mx-auto mt-4 max-w-[40ch] text-[13px] leading-relaxed text-forest/55">
            The plant you were looking for is not in the collection. Browse the full atelier, or ask
            the studio to help you find the right one.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-4">
            <CtaButton to="/products">Back to the collection</CtaButton>
            <TextLink to="/contact" className="self-center">
              Ask the studio
            </TextLink>
          </div>
        </div>
      </section>
    );
  }

  const foundIndex = allPlants.findIndex((item) => item.slug === plant.slug);
  const displayNumber = foundIndex >= 0 ? foundIndex + 1 : plant.id || 1;
  const related = allPlants
    .filter((item) => item.slug !== plant.slug)
    .sort((a, b) => Number(b.category === plant.category) - Number(a.category === plant.category))
    .slice(0, 3);

  const care = [
    { label: "Light", value: plant.light },
    { label: "Water", value: plant.water },
    { label: "Humidity", value: plant.humidity },
    { label: "Temperature", value: plant.temperature },
    { label: "Size", value: plant.size },
    { label: "Temperament", value: plant.difficulty },
  ];

  return (
    <>
      <PageMeta
        title={plant.metaTitle || `${plant.name} — Verdant Botanical Atelier`}
        description={plant.metaDescription || plant.blurb}
        path={`/products/${plant.slug}`}
        image={plant.image}
      />
      <JsonLd
        id={`plant-${plant.slug}`}
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: "https://nursery-plant.netlify.app/" },
            { "@type": "ListItem", position: 2, name: "Plants", item: "https://nursery-plant.netlify.app/products" },
            { "@type": "ListItem", position: 3, name: plant.name, item: `https://nursery-plant.netlify.app/products/${plant.slug}` },
          ],
        }}
      />
      <section aria-labelledby="plant-detail-heading" className="relative overflow-hidden bg-ivory pb-16 pt-[104px] sm:pt-[120px] lg:pb-20 lg:pt-[132px]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-28 h-[380px] w-[380px] rounded-full bg-sage/15 blur-3xl"
        />
        <div className="container-edge relative z-10">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-2 text-[9px] font-medium uppercase tracking-[0.16em] text-forest/40">
              <li><Link to="/" className="transition-colors hover:text-forest">Home</Link></li>
              <li aria-hidden="true" className="text-forest/25">/</li>
              <li><Link to="/products" className="transition-colors hover:text-forest">Products</Link></li>
              <li aria-hidden="true" className="text-forest/25">/</li>
              <li aria-current="page" className="text-forest/70">{plant.name}</li>
            </ol>
          </nav>

          <div className="mt-7 grid gap-9 lg:grid-cols-12 lg:gap-12">
            <Reveal className="lg:col-span-6">
              <div className="relative">
                <div className="relative overflow-hidden rounded-tl-[90px] bg-sage-soft sm:rounded-tl-[130px]">
                  <SmartImage
                    src={plant.image}
                    alt={plant.alt}
                    priority
                    className="aspect-[4/5] w-full"
                    sizes="(min-width: 1024px) 48vw, 92vw"
                  />
                  <span className="absolute left-4 top-4 rounded-full border border-cream/35 bg-forest/25 px-3 py-1.5 text-[8px] font-semibold uppercase tracking-[0.14em] text-cream backdrop-blur-md">
                    {plant.categoryLabel} · {plant.difficulty}
                  </span>
                </div>
                <div className="absolute -bottom-5 right-4 flex items-center gap-2 rounded-full border border-forest/10 bg-ivory px-4 py-2.5 shadow-[0_18px_40px_-24px_rgba(36,35,33,0.6)]">
                  <LeafIcon className="h-4 w-4 text-botanical" />
                  <span className="text-[8px] font-semibold uppercase tracking-[0.14em] text-forest/55">
                    No. {String(displayNumber).padStart(2, "0")} in the collection
                  </span>
                </div>
              </div>
              <p className="mt-9 text-[9px] uppercase tracking-[0.12em] text-forest/30">{plant.credit}</p>
            </Reveal>

            <div className="lg:col-span-6 lg:pt-2">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/45 transition-colors hover:text-botanical"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to the collection
              </Link>
              <MaskedLines
                as="h1"
                id="plant-detail-heading"
                className="serif-display mt-4 text-[clamp(2.6rem,5.4vw,4.6rem)] text-forest"
                lines={[plant.name]}
              />
              <p className="mt-2 font-serif text-base italic text-forest/45">{plant.latin}</p>
              <p className="body-copy mt-5 max-w-[480px]">{plant.blurb}</p>

              <div className="mt-6 space-y-4">
                {(plant.longDescription || []).map((paragraph) => (
                  <p key={paragraph.slice(0, 24)} className="text-[12.5px] leading-[1.85] text-forest/60">
                    {paragraph}
                  </p>
                ))}
              </div>

              <dl className="mt-7 grid grid-cols-1 gap-px overflow-hidden rounded-sm bg-forest/10 sm:grid-cols-2">
                {care.map(({ label, value }) => {
                  const Icon = careIcons[label] ?? LeafIcon;
                  return (
                    <div key={label} className="flex items-center justify-between gap-4 bg-ivory px-4 py-3">
                      <dt className="flex items-center gap-2 text-[8.5px] font-semibold uppercase tracking-[0.14em] text-forest/45">
                        <Icon className="h-4 w-4 text-botanical" />
                        {label}
                      </dt>
                      <dd className="text-right text-[11px] font-medium text-forest">{value}</dd>
                    </div>
                  );
                })}
              </dl>

              <div className="mt-5 border-l-2 border-sage bg-sage/15 px-4 py-4">
                <p className="text-[8.5px] font-semibold uppercase tracking-[0.16em] text-botanical">
                  A note on care
                </p>
                <p className="mt-1.5 text-[12px] italic leading-relaxed text-forest/65">{plant.careNote}</p>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {(plant.tags || []).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-forest/15 px-3 py-1.5 text-[8px] font-semibold uppercase tracking-[0.12em] text-forest/50"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="mt-7 flex flex-col gap-3 border-t border-forest/12 pt-6 sm:flex-row sm:items-center sm:justify-between">
                <CtaButton to={`/contact?plant=${plant.slug}`}>Enquire about this plant</CtaButton>
                <p className="max-w-[30ch] text-[9px] leading-relaxed text-forest/38">
                  Availability, pricing and delivery are confirmed in conversation. This site does
                  not take payments.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section aria-labelledby="related-heading" className="border-t border-forest/12 bg-cream py-16 sm:py-20">
          <div className="container-edge">
            <div className="flex flex-wrap items-end justify-between gap-5">
              <div>
                <SectionTag index="—" className="mb-4">
                  Continue exploring
                </SectionTag>
                <h2 id="related-heading" className="serif-display text-[clamp(2rem,4vw,3.2rem)] text-forest">
                  Plants in <span className="italic-accent text-botanical">good company.</span>
                </h2>
              </div>
              <TextLink to="/products" className="self-center">
                All plants <ArrowUpRight className="h-3 w-3" />
              </TextLink>
            </div>

            <div className="mt-8 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-6">
              {related.map((item, i) => (
                <Reveal key={item.slug} delay={i * 0.05}>
                  <PlantCard plant={item} index={i} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
