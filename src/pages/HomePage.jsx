import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CtaButton, TextLink } from "@/components/Button";
import { CinematicVideo } from "@/components/CinematicVideo";
import { CtaBanner } from "@/components/CtaBanner";
import { FaqAccordion } from "@/components/FaqAccordion";
import { GalleryGrid } from "@/components/Gallery";
import { Hero } from "@/components/Hero";
import { ArrowUpRight, featureIcon, LeafIcon, QuoteMark } from "@/components/Icons";
import { Marquee } from "@/components/Marquee";
import { MaskedLines, Reveal, SectionTag } from "@/components/Motion";
import { PageMeta } from "@/components/PageMeta";
import { PlantCard } from "@/components/PlantCard";
import { SmartImage } from "@/components/SmartImage";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import {
  botanicalCollections,
  faqs as fallbackFaqs,
  features,
  plantCareGuides,
} from "@/data/content";
import {
  fetchFaqs,
  fetchGallery,
  fetchProducts,
  fetchServices,
  fetchTestimonials,
} from "@/services/api";

/**
 * Module Owner: Vicky
 * Complete editorial homepage integrating Laxman's About, Why Choose Us,
 * Featured Plants, Services, and Footer modules.
 */
export default function HomePage() {
  const { settings } = useSiteSettings();
  const [featured, setFeatured] = useState([]);
  const [totalPlantsCount, setTotalPlantsCount] = useState(0);
  const [plantsLoading, setPlantsLoading] = useState(true);
  const [plantsError, setPlantsError] = useState("");

  const [previewServices, setPreviewServices] = useState([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [servicesError, setServicesError] = useState("");

  const [previewPhotos, setPreviewPhotos] = useState([]);
  const [galleryLoading, setGalleryLoading] = useState(true);
  const [galleryError, setGalleryError] = useState("");

  const [previewFaqs, setPreviewFaqs] = useState(fallbackFaqs.slice(0, 4));
  const [testimonials, setTestimonials] = useState([]);

  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    setPlantsLoading(true);
    setPlantsError("");
    fetchProducts({ featured: true, limit: 4, signal: controller.signal })
      .then(({ plants, meta }) => {
        setFeatured(plants);
        setTotalPlantsCount(meta?.total ?? plants.length);
      })
      .catch((err) => {
        if (err?.name === "AbortError") return;
        setPlantsError(err?.message || "Unable to load featured plants.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setPlantsLoading(false);
      });

    setServicesLoading(true);
    setServicesError("");
    fetchServices({ limit: 3, signal: controller.signal })
      .then(({ services }) => setPreviewServices(services))
      .catch((err) => {
        if (err?.name === "AbortError") return;
        setServicesError(err?.message || "Unable to load services.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setServicesLoading(false);
      });

    setGalleryLoading(true);
    setGalleryError("");
    fetchGallery({ limit: 6, signal: controller.signal })
      .then(({ photos }) => setPreviewPhotos(photos))
      .catch((err) => {
        if (err?.name === "AbortError") return;
        setGalleryError(err?.message || "Unable to load gallery photographs.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setGalleryLoading(false);
      });

    fetchFaqs({ signal: controller.signal })
      .then((list) => {
        if (Array.isArray(list) && list.length > 0) setPreviewFaqs(list.slice(0, 4));
      })
      .catch(() => {});

    fetchTestimonials({ signal: controller.signal })
      .then((list) => {
        if (Array.isArray(list)) setTestimonials(list.slice(0, 3));
      })
      .catch(() => {});

    return () => controller.abort();
  }, [retryToken]);

  return (
    <>
      <PageMeta
        title={settings.seo_default_title || "Verdant — Botanical Nursery & Atelier"}
        description={
          settings.seo_default_description ||
          "Discover thoughtfully curated houseplants, botanical styling services, and honest plant care guidance from Verdant."
        }
        path="/"
      />

      <Hero />
      <Marquee />

      {/* Featured Botanical Collections */}
      <section aria-labelledby="home-collections-heading" className="bg-ivory py-16 sm:py-20">
        <div className="container-edge">
          <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
            <div>
              <SectionTag index="00" className="mb-3">
                Curated collections
              </SectionTag>
              <MaskedLines
                as="h2"
                id="home-collections-heading"
                className="serif-display text-[clamp(2rem,4vw,3.1rem)] text-forest"
                lines={[<>Spaces, <span className="italic-accent text-botanical">considered.</span></>]}
              />
            </div>
            <div className="flex flex-wrap items-center gap-5">
              <TextLink to="/categories">Browse categories</TextLink>
              <TextLink to="/collections">All collections</TextLink>
            </div>
          </div>

          <div className="row g-4">
            {botanicalCollections.map((col, index) => (
              <div key={col.slug} className="col-12 col-sm-6 col-lg-3">
                <Reveal delay={index * 0.05} className="h-100">
                  <Link
                    to="/collections"
                    className="group flex h-100 flex-col overflow-hidden rounded-sm border border-forest/12 bg-cream transition-colors hover:border-botanical/45"
                  >
                    <SmartImage
                      src={col.image}
                      alt={col.alt}
                      className="aspect-[4/3] w-full"
                      imgClassName="transition-transform duration-1000 group-hover:scale-[1.04]"
                    />
                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <span className="font-serif text-[10px] italic tracking-[0.16em] text-botanical">
                          {col.number}
                        </span>
                        <h3 className="mt-1 font-serif text-xl text-forest group-hover:text-botanical">
                          {col.title}
                        </h3>
                        <p className="mt-1.5 text-[11.5px] leading-relaxed text-forest/60">
                          {col.subtitle}
                        </p>
                      </div>
                      <span className="mt-3 inline-flex items-center gap-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-botanical">
                        Explore Collection <ArrowUpRight className="h-3 w-3" />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CinematicVideo />

      {/* About preview (Laxman) */}
      <section aria-labelledby="home-about-heading" className="relative overflow-hidden bg-cream py-20 sm:py-24 lg:py-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-32 top-24 h-[380px] w-[380px] rounded-full border border-forest/[0.055]"
        />
        <div className="container-edge relative z-10 grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-14">
          <div className="relative lg:col-span-6">
            <Reveal className="relative sm:pl-5">
              <div className="overflow-hidden rounded-tl-[110px] shadow-[0_30px_70px_-50px_rgba(16,42,34,0.7)]">
                <SmartImage
                  src="/images/about-palm.webp"
                  alt="Sunlit palm fronds reaching toward the glass roof of a botanical greenhouse"
                  className="aspect-[4/5] w-full"
                  imgClassName="transition-transform duration-[1600ms] ease-out hover:scale-[1.04]"
                />
              </div>
              <Reveal
                delay={0.15}
                className="absolute -bottom-8 right-0 w-[42%] min-w-[140px] border-[5px] border-cream shadow-[0_24px_50px_-30px_rgba(16,42,34,0.65)] sm:-right-2"
              >
                <SmartImage
                  src="/images/jade-plant.webp"
                  alt="A glossy jade plant in a terracotta pot on a wooden table"
                  className="aspect-[3/4] w-full"
                />
              </Reveal>
              <div className="glass-surface absolute left-0 top-8 flex h-16 w-16 items-center justify-center rounded-full">
                <LeafIcon className="h-6 w-6 text-botanical" />
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-6 lg:pl-6">
            <SectionTag index="01" className="mb-5">
              About Verdant
            </SectionTag>
            <MaskedLines
              as="h2"
              id="home-about-heading"
              className="serif-display section-display text-forest"
              lines={[
                <>Rooted in Nature.</>,
                <>
                  Designed for <span className="italic-accent text-botanical">Living.</span>
                </>,
              ]}
            />
            <Reveal delay={0.15} className="mt-6 max-w-[480px] space-y-4">
              <p className="body-copy">
                {settings.about_story ||
                  "We see plants as more than decoration. They are living sculpture — quiet presences that soften a room, slow the pace, and remind us to care for something beyond ourselves."}
              </p>
              <p className="body-copy">
                Verdant is a botanical lifestyle atelier built on a simple belief: a beautiful
                space should feel alive. Every plant is chosen for form, resilience and the way it
                will settle into the rhythm of your everyday.
              </p>
            </Reveal>
            <Reveal delay={0.22} className="mt-6 flex flex-wrap items-center gap-6">
              <TextLink to="/about">Discover our story</TextLink>
              <span className="hidden h-px w-10 bg-forest/15 sm:block" aria-hidden="true" />
              <span className="font-serif text-[15px] italic text-forest/45">
                Grown with patience, placed with care.
              </span>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Why highlights (Laxman) */}
      <section aria-labelledby="home-why-heading" className="relative overflow-hidden bg-forest py-20 text-cream sm:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 -top-24 h-[420px] w-[420px] rounded-full border border-cream/[0.06]"
        />
        <div className="container-edge relative z-10">
          <div className="grid gap-7 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <SectionTag index="02" light className="mb-5">
                Why Choose Us
              </SectionTag>
              <MaskedLines
                as="h2"
                id="home-why-heading"
                className="serif-display section-display max-w-[620px] text-cream"
                lines={[
                  <>A different kind</>,
                  <>
                    of plant <span className="italic-accent text-sage">studio.</span>
                  </>,
                ]}
              />
            </div>
            <Reveal delay={0.12} className="lg:col-span-4 lg:pb-2">
              <p className="body-copy body-copy-light max-w-[340px]">
                Not here to fill a shelf — here to find the plant that belongs in your light, your
                room and your routine.
              </p>
              <TextLink to="/why-choose-us" light className="mt-4">
                More about our approach
              </TextLink>
            </Reveal>
          </div>

          <div className="mt-10 grid gap-px overflow-hidden rounded-sm bg-cream/14 sm:mt-12 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, index) => {
              const Icon = featureIcon(feature.icon);
              return (
                <Reveal key={feature.number} delay={0.06 * index} y={18} className="group relative bg-forest">
                  <div className="flex h-full min-h-[214px] flex-col justify-between p-6 transition-colors duration-700 group-hover:bg-cream sm:min-h-[240px]">
                    <div className="flex items-start justify-between">
                      <span className="font-serif text-[10px] italic tracking-[0.15em] text-sage/65 transition-colors group-hover:text-botanical/60">
                        {feature.number}
                      </span>
                      <Icon className="h-6 w-6 text-sage transition-colors duration-500 group-hover:text-botanical" />
                    </div>
                    <div className="mt-10">
                      <h3 className="font-serif text-[1.4rem] leading-tight text-cream transition-colors duration-500 group-hover:text-forest">
                        {feature.title}
                      </h3>
                      <p className="mt-2 text-[11.5px] leading-relaxed text-cream/55 transition-colors duration-500 group-hover:text-forest/60">
                        {feature.copy}
                      </p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>

          <Reveal className="mt-8 flex justify-end">
            <CtaButton to="/why-choose-us" variant="outline-light">
              Discover what makes us different
            </CtaButton>
          </Reveal>
        </div>
      </section>

      {/* Featured plants (Laxman) */}
      <section aria-labelledby="home-plants-heading" className="relative overflow-hidden bg-ivory py-20 sm:py-24">
        <div className="container-edge relative z-10">
          <div className="grid gap-7 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <SectionTag index="03" className="mb-5">
                Featured plants
              </SectionTag>
              <MaskedLines
                as="h2"
                id="home-plants-heading"
                className="serif-display section-display text-forest"
                lines={[
                  <>Living things,</>,
                  <>
                    chosen with <span className="italic-accent text-botanical">care.</span>
                  </>,
                ]}
              />
            </div>
            <Reveal delay={0.12} className="lg:col-span-4 lg:pb-2">
              <p className="body-copy max-w-[330px]">
                A small selection from the atelier — each with its own temperament, light and
                rhythm. Four we return to again and again.
              </p>
            </Reveal>
          </div>

          {plantsLoading ? (
            <div aria-busy="true" className="mt-9 grid gap-x-5 gap-y-10 sm:mt-11 sm:grid-cols-2 lg:grid-cols-4 lg:gap-x-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="space-y-3">
                  <div className="aspect-[4/5] w-full animate-pulse rounded-[3px] bg-sage-soft/55 motion-reduce:animate-none" />
                  <div className="h-5 w-2/3 animate-pulse rounded bg-forest/10 motion-reduce:animate-none" />
                </div>
              ))}
            </div>
          ) : plantsError ? (
            <div role="alert" className="mt-9 border-t border-forest/15 py-12 text-center">
              <p className="font-serif text-xl italic text-forest/70">{plantsError}</p>
              <button
                type="button"
                onClick={() => setRetryToken((c) => c + 1)}
                className="mt-4 rounded-full border border-forest/20 px-4 py-2 text-[9px] font-semibold uppercase tracking-[0.14em] text-forest"
              >
                Try again
              </button>
            </div>
          ) : featured.length === 0 ? (
            <div className="mt-9 border-t border-forest/15 py-12 text-center">
              <p className="font-serif text-xl italic text-forest/60">No featured plants are currently listed.</p>
            </div>
          ) : (
            <div className="mt-9 grid gap-x-5 gap-y-10 sm:mt-11 sm:grid-cols-2 lg:grid-cols-4 lg:gap-x-6">
              {featured.map((plant, index) => (
                <Reveal key={plant.slug} delay={index * 0.06} y={20}>
                  <PlantCard plant={plant} index={index} />
                </Reveal>
              ))}
            </div>
          )}

          <Reveal className="mt-10 flex flex-wrap items-center justify-between gap-5 border-t border-forest/12 pt-6">
            <p className="font-serif text-[15px] italic text-forest/45">
              {totalPlantsCount} featured plants · More arriving with the seasons
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <TextLink to="/featured-plants">View all featured</TextLink>
              <CtaButton to="/products">Explore all collections</CtaButton>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Services preview (Laxman) */}
      <section aria-labelledby="home-services-heading" className="relative overflow-hidden bg-cream py-20 sm:py-24">
        <div className="container-edge relative z-10 grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <SectionTag index="04" className="mb-5">
              Botanical services
            </SectionTag>
            <MaskedLines
              as="h2"
              id="home-services-heading"
              className="serif-display section-display text-forest"
              lines={[
                <>More than</>,
                <>
                  a <span className="italic-accent text-botanical">nursery.</span>
                </>,
              ]}
            />
            <Reveal delay={0.14} className="mt-5">
              <p className="body-copy max-w-[340px]">
                From a difficult corner to an entire working space, we bring the same considered eye
                and practical care. Begin with a conversation.
              </p>
            </Reveal>
            <Reveal delay={0.2} className="mt-6">
              <CtaButton to="/services" variant="outline">
                Explore our services
              </CtaButton>
            </Reveal>
            <Reveal delay={0.24} className="mt-8 hidden overflow-hidden rounded-tl-[60px] lg:block">
              <SmartImage
                src="/images/service-consult.webp"
                alt="A bright modern room layered with large monstera and philodendron plants"
                className="aspect-[4/3] w-full"
                sizes="38vw"
              />
            </Reveal>
          </div>

          <div className="lg:col-span-7">
            <div className="border-t border-forest/15">
              {servicesLoading ? (
                <div aria-busy="true" className="space-y-4 py-6">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="h-20 animate-pulse bg-forest/8 motion-reduce:animate-none" />
                  ))}
                </div>
              ) : servicesError ? (
                <div role="alert" className="py-10 text-center">
                  <p className="font-serif text-xl italic text-forest/70">{servicesError}</p>
                  <button
                    type="button"
                    onClick={() => setRetryToken((c) => c + 1)}
                    className="mt-4 rounded-full border border-forest/20 px-4 py-2 text-[9px] font-semibold uppercase tracking-[0.14em] text-forest"
                  >
                    Try again
                  </button>
                </div>
              ) : previewServices.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="font-serif text-xl italic text-forest/60">No services listed yet.</p>
                </div>
              ) : (
                previewServices.map((service, index) => (
                  <Reveal key={service.number} delay={index * 0.07} y={16}>
                    <Link
                      to="/services"
                      className="group flex items-start gap-4 border-b border-forest/15 px-2 py-6 transition-colors duration-500 hover:bg-ivory/60 sm:gap-6 sm:px-4"
                    >
                      <span className="mt-1 w-6 shrink-0 font-serif text-[11px] italic text-botanical/70">
                        {service.number}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-serif text-[1.45rem] leading-tight text-forest/80 transition-colors group-hover:text-forest sm:text-[1.7rem]">
                          {service.title}
                        </span>
                        <span className="mt-1.5 block text-[9px] font-medium uppercase tracking-[0.14em] text-forest/38">
                          {service.strapline}
                        </span>
                        <span className="mt-2.5 block max-w-[46ch] text-[11.5px] leading-relaxed text-forest/50 sm:hidden">
                          {service.description}
                        </span>
                      </span>
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-forest/20 text-forest/50 transition-all duration-500 group-hover:border-forest group-hover:bg-forest group-hover:text-cream">
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </Link>
                  </Reveal>
                ))
              )}
            </div>
            <Reveal delay={0.1} className="mt-5 flex flex-wrap items-center justify-between gap-4 px-2 sm:px-4">
              <p className="max-w-[36ch] text-[10.5px] leading-relaxed text-forest/45">
                Not sure where to begin? That is a fine place to start.
              </p>
              <TextLink to="/contact">Talk to the studio</TextLink>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Gallery preview (Vicky) */}
      <section aria-labelledby="home-gallery-heading" className="relative overflow-hidden bg-forest py-20 text-cream sm:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            background:
              "radial-gradient(55% 60% at 5% 0%, rgba(185,154,101,0.12) 0%, transparent 65%), radial-gradient(45% 55% at 95% 100%, rgba(49,92,67,0.45) 0%, transparent 70%)",
          }}
        />
        <div className="container-edge relative z-10">
          <div className="grid gap-7 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <SectionTag index="05" light className="mb-5">
                Selected frames
              </SectionTag>
              <MaskedLines
                as="h2"
                id="home-gallery-heading"
                className="serif-display section-display text-cream"
                lines={[
                  <>A world,</>,
                  <>
                    in <span className="italic-accent text-sage">green.</span>
                  </>,
                ]}
              />
            </div>
            <Reveal delay={0.12} className="lg:col-span-4 lg:pb-2">
              <p className="body-copy body-copy-light max-w-[330px]">
                Leaves, light and the people who tend them — a small field guide to the places and
                living forms that shape the Verdant point of view.
              </p>
            </Reveal>
          </div>

          <div className="mt-9 sm:mt-11">
            {galleryLoading ? (
              <div aria-busy="true" className="columns-1 gap-4 sm:columns-2 lg:columns-3">
                {["aspect-[4/3]", "aspect-[4/5]", "aspect-[4/3]"].map((r, i) => (
                  <div key={i} className={`mb-4 w-full animate-pulse rounded-[2px] bg-cream/10 motion-reduce:animate-none ${r}`} />
                ))}
              </div>
            ) : galleryError ? (
              <div role="alert" className="border-t border-cream/15 py-12 text-center">
                <p className="font-serif text-xl italic text-cream/75">{galleryError}</p>
                <button
                  type="button"
                  onClick={() => setRetryToken((c) => c + 1)}
                  className="mt-4 rounded-full border border-cream/25 px-4 py-2 text-[9px] font-semibold uppercase tracking-[0.14em] text-cream"
                >
                  Try again
                </button>
              </div>
            ) : (
              <GalleryGrid photos={previewPhotos} />
            )}
          </div>

          <Reveal className="mt-8 flex flex-wrap items-center justify-between gap-5 border-t border-cream/12 pt-5">
            <p className="text-[9px] uppercase tracking-[0.16em] text-cream/35">Photography via Pexels</p>
            <CtaButton to="/gallery" variant="outline-light">
              Explore gallery
            </CtaButton>
          </Reveal>
        </div>
      </section>

      {/* Plant Care & Botanical Journal Preview */}
      <section aria-labelledby="home-care-heading" className="bg-ivory py-20 sm:py-24">
        <div className="container-edge">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <SectionTag index="06" className="mb-4">
                Plant care &amp; journal
              </SectionTag>
              <MaskedLines
                as="h2"
                id="home-care-heading"
                className="serif-display section-display text-forest"
                lines={[<>Practical care, <span className="italic-accent text-botanical">clearly told.</span></>]}
              />
            </div>
            <div className="flex flex-wrap gap-5">
              <TextLink to="/plant-care">Read plant care guides</TextLink>
              <TextLink to="/journal">Open botanical journal</TextLink>
            </div>
          </div>

          <div className="row g-4">
            {plantCareGuides.slice(0, 3).map((guide, i) => (
              <div key={guide.id} className="col-12 col-md-4">
                <Reveal delay={i * 0.06} className="h-100">
                  <Link
                    to={`/plant-care#${guide.id}`}
                    className="group flex h-100 flex-col justify-between rounded-sm border border-forest/12 bg-cream p-6 transition-colors hover:border-botanical"
                  >
                    <div>
                      <span className="font-serif text-xs italic text-botanical">{guide.number}</span>
                      <h3 className="mt-3 font-serif text-2xl text-forest group-hover:text-botanical">
                        {guide.title}
                      </h3>
                      <p className="mt-2 text-[12.5px] leading-relaxed text-forest/62">
                        {guide.summary}
                      </p>
                    </div>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-botanical">
                      Learn More <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                </Reveal>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Preview (strictly genuine — renders approved DB testimonials or honest invitation) */}
      <section aria-labelledby="home-testimonials-heading" className="border-t border-forest/12 bg-cream py-16 sm:py-20">
        <div className="container-edge">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <SectionTag index="07" className="mb-3">
                Community voices
              </SectionTag>
              <h2 id="home-testimonials-heading" className="serif-display text-[clamp(2rem,4vw,3rem)] text-forest">
                Notes from <span className="italic-accent text-botanical">real homes.</span>
              </h2>
            </div>
            <TextLink to="/testimonials">Share your experience</TextLink>
          </div>

          {testimonials.length > 0 ? (
            <div className="row g-4">
              {testimonials.map((t, i) => (
                <div key={t.id || i} className="col-12 col-md-4">
                  <Reveal delay={i * 0.05} className="h-100">
                    <blockquote className="flex h-100 flex-col justify-between rounded-sm border border-forest/12 bg-ivory p-6">
                      <div>
                        <QuoteMark className="h-4 w-5 text-botanical/45" />
                        <p className="mt-3 font-serif text-lg leading-relaxed text-forest">
                          “{t.quote}”
                        </p>
                      </div>
                      <footer className="mt-5 border-t border-forest/10 pt-3 text-[10px] uppercase tracking-[0.13em] text-forest/55">
                        <strong className="font-semibold text-forest">{t.authorName}</strong> · {t.roleOrContext}
                      </footer>
                    </blockquote>
                  </Reveal>
                </div>
              ))}
            </div>
          ) : (
            <div className="glass-surface flex flex-col items-start justify-between gap-4 rounded-sm p-6 sm:flex-row sm:items-center sm:p-8">
              <div className="max-w-[56ch]">
                <p className="font-serif text-2xl text-forest">
                  Genuine visitor notes are published as the studio receives them.
                </p>
                <p className="mt-2 text-[12px] leading-relaxed text-forest/62">
                  We never fabricate reviews or ratings. If Verdant has helped you choose or care for a plant, we would love to hear from you.
                </p>
              </div>
              <CtaButton to="/testimonials" variant="outline">
                Leave a Visitor Note
              </CtaButton>
            </div>
          )}
        </div>
      </section>

      {/* FAQ Preview (Vicky) */}
      <section aria-labelledby="home-faq-heading" className="border-t border-forest/12 bg-ivory py-20 sm:py-24">
        <div className="container-edge grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <SectionTag index="08" className="mb-4">
              Common questions
            </SectionTag>
            <MaskedLines
              as="h2"
              id="home-faq-heading"
              className="serif-display text-[clamp(2rem,4vw,3.1rem)] text-forest"
              lines={[<>Before you <span className="italic-accent text-botanical">choose.</span></>]}
            />
            <p className="body-copy mt-4 max-w-[34ch]">
              Clear answers to the questions visitors ask most often about light, watering, and studio consultations.
            </p>
            <div className="mt-6">
              <CtaButton to="/faqs" variant="outline">
                View All FAQs
              </CtaButton>
            </div>
          </div>

          <div className="lg:col-span-8">
            <FaqAccordion items={previewFaqs} defaultOpen={0} idPrefix="home-faq" />
          </div>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
