import { useEffect, useState } from "react";
import { CtaButton, TextLink } from "@/components/Button";
import { CheckIcon, LeafIcon } from "@/components/Icons";
import { MaskedLines, Reveal, SectionTag } from "@/components/Motion";
import { JsonLd } from "@/components/JsonLd";
import { PageIntro } from "@/components/PageIntro";
import { PageMeta } from "@/components/PageMeta";
import { SmartImage } from "@/components/SmartImage";
import { fetchServices } from "@/services/api";
import { cn } from "@/utils/cn";

const process = [
  {
    number: "01",
    title: "A conversation",
    copy: "Tell us about the room, the light, and how you actually live in it. We listen for the practical details first.",
  },
  {
    number: "02",
    title: "A considered proposal",
    copy: "We suggest plants, placement and a care rhythm that fits. Nothing added for the sake of volume.",
  },
  {
    number: "03",
    title: "Care that continues",
    copy: "You leave with clear guidance, and the studio stays available as the seasons and the space change.",
  },
];

export default function ServicesPage() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");

    fetchServices({ signal: controller.signal })
      .then(({ services: loaded }) => {
        setServices(loaded);
      })
      .catch((err) => {
        if (err?.name === "AbortError") return;
        setError(err?.message || "Unable to load studio services right now.");
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [retryToken]);

  return (
    <>
      <PageMeta
        title="Botanical Services — Verdant Botanical Atelier"
        description="Explore indoor plant consultation, plant care guidance, home & office greenery, plant styling, and gardening support from Verdant."
        path="/services"
        image="/images/gallery-greenhouse.webp"
      />
      <JsonLd
        id="services-schema"
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          serviceType: "Botanical Consultation & Plant Care Guidance",
          provider: { "@type": "Organization", name: "Verdant" },
        }}
      />
      <PageIntro
        eyebrow="Our services"
        index="03"
        crumbs={[{ label: "Home", to: "/" }, { label: "Services" }]}
        title={[
          <>More than</>,
          <>
            a <span className="italic-accent text-botanical">nursery.</span>
          </>,
        ]}
        description="From a single difficult corner to an entire working space, we bring the same considered eye and practical care. Begin with a conversation; grow from there."
        meta={["Personal guidance", "Considered placement", "Ongoing care"]}
        image="/images/gallery-greenhouse.webp"
        imageAlt="Tropical plants inside a sunlit botanical glasshouse"
        caption="A living palette, under glass"
      />

      <section aria-labelledby="services-list-heading" className="bg-cream py-16 sm:py-20">
        <div className="container-edge">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div>
              <SectionTag index="—" className="mb-4">
                What we offer
              </SectionTag>
              <MaskedLines
                as="h2"
                id="services-list-heading"
                className="serif-display text-[clamp(2.2rem,4.4vw,3.6rem)] text-forest"
                lines={[
                  <>Ways to bring</>,
                  <>
                    green <span className="italic-accent text-botanical">closer.</span>
                  </>,
                ]}
              />
            </div>
            <p className="max-w-[34ch] text-[11.5px] leading-relaxed text-forest/45">
              Every service begins with the same question: what does this space actually need? The
              answer shapes everything that follows.
            </p>
          </div>

          {loading ? (
            <div aria-busy="true" aria-label="Loading studio services" className="mt-10 space-y-12 sm:mt-14">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="grid items-center gap-7 lg:grid-cols-12 lg:gap-10">
                  <div className="aspect-[4/3] w-full animate-pulse rounded-tl-[70px] bg-sage-soft/55 lg:col-span-6 motion-reduce:animate-none" />
                  <div className="space-y-3 lg:col-span-6">
                    <div className="h-4 w-32 animate-pulse rounded bg-forest/10 motion-reduce:animate-none" />
                    <div className="h-9 w-2/3 animate-pulse rounded bg-forest/10 motion-reduce:animate-none" />
                    <div className="h-20 w-full animate-pulse rounded bg-forest/8 motion-reduce:animate-none" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div role="alert" className="mt-10 border-t border-forest/15 py-16 text-center">
              <LeafIcon className="mx-auto h-8 w-8 text-earth/55" />
              <p className="mt-4 font-serif text-2xl italic text-forest/70">
                Studio services could not be reached.
              </p>
              <p className="mt-2 text-[11.5px] text-forest/50">{error}</p>
              <button
                type="button"
                onClick={() => setRetryToken((count) => count + 1)}
                className="mt-5 rounded-full border border-forest/20 px-5 py-2.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-forest transition-colors hover:border-forest hover:bg-forest hover:text-cream"
              >
                Try again
              </button>
            </div>
          ) : services.length === 0 ? (
            <div className="mt-10 border-t border-forest/15 py-16 text-center">
              <LeafIcon className="mx-auto h-8 w-8 text-botanical/45" />
              <p className="mt-4 font-serif text-2xl italic text-forest/65">
                No studio services are published right now.
              </p>
              <p className="mt-2 text-[11.5px] text-forest/45">
                Please contact the studio directly to discuss consultations and plant care.
              </p>
            </div>
          ) : (
            <div className="mt-10 space-y-12 sm:mt-14 sm:space-y-16">
              {services.map((service, index) => (
                <Reveal key={service.number} y={22}>
                  <article className="grid items-center gap-7 lg:grid-cols-12 lg:gap-10">
                    <div className={cn("relative lg:col-span-6", index % 2 === 1 && "lg:order-2")}>
                      <div className="overflow-hidden rounded-tl-[70px] bg-sage-soft sm:rounded-tl-[100px]">
                        <SmartImage
                          src={service.image}
                          alt={service.alt}
                          className="aspect-[4/3] w-full sm:aspect-[16/11]"
                          imgClassName="transition-transform duration-[1500ms] ease-out hover:scale-[1.04]"
                          sizes="(min-width: 1024px) 48vw, 92vw"
                        />
                      </div>
                      <span className="absolute -bottom-3 right-4 flex h-12 w-12 items-center justify-center rounded-full border border-forest/10 bg-ivory font-serif text-[13px] italic text-botanical shadow-md">
                        {service.number}
                      </span>
                    </div>

                    <div className={cn("lg:col-span-6", index % 2 === 1 ? "lg:order-1 lg:pr-6" : "lg:pl-6")}>
                      <span className="eyebrow text-[8px] text-botanical/60">{service.strapline}</span>
                      <h3 className="mt-2 font-serif text-[1.8rem] leading-[1.08] text-forest sm:text-[2.3rem]">
                        {service.title}
                      </h3>
                      <p className="mt-3 max-w-[48ch] text-[12.5px] leading-relaxed text-forest/58">
                        {service.description}
                      </p>
                      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
                        {(service.points || []).map((point) => (
                          <li key={point} className="flex items-center gap-1.5 text-[10px] font-medium text-forest/60">
                            <CheckIcon className="h-3.5 w-3.5 text-botanical/70" />
                            {point}
                          </li>
                        ))}
                      </ul>
                      <TextLink to="/contact" className="mt-5">
                        Enquire about this service
                      </TextLink>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      <section aria-labelledby="services-process-heading" className="relative overflow-hidden bg-forest py-16 text-cream sm:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-0 h-[360px] w-[360px] rounded-full border border-cream/[0.06]"
        />
        <div className="container-edge relative z-10">
          <div className="grid gap-7 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <SectionTag index="—" light className="mb-4">
                How it works
              </SectionTag>
              <MaskedLines
                as="h2"
                id="services-process-heading"
                className="serif-display section-display text-cream"
                lines={[
                  <>Simple, in</>,
                  <>
                    <span className="italic-accent text-sage">three movements.</span>
                  </>,
                ]}
              />
            </div>
            <Reveal delay={0.1} className="lg:col-span-4 lg:pb-2">
              <p className="body-copy body-copy-light max-w-[330px]">
                No pressure, no packages invented on a page. We begin with your space and take it
                from there.
              </p>
            </Reveal>
          </div>

          <div className="mt-10 grid gap-px overflow-hidden bg-cream/14 sm:grid-cols-3">
            {process.map((step, index) => (
              <Reveal key={step.number} delay={index * 0.08} className="bg-forest p-6 sm:p-7">
                <span className="font-serif text-[11px] italic tracking-[0.15em] text-sage/70">{step.number}</span>
                <h3 className="mt-8 font-serif text-[1.5rem] leading-tight text-cream">{step.title}</h3>
                <p className="mt-2 text-[11.5px] leading-relaxed text-cream/50">{step.copy}</p>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-8 flex flex-wrap items-center justify-between gap-5">
            <p className="flex items-center gap-2 font-serif text-[15px] italic text-cream/50">
              <LeafIcon className="h-4 w-4 text-sage/60" />
              Every engagement begins by listening.
            </p>
            <CtaButton to="/contact" variant="cream">
              Start a conversation
            </CtaButton>
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="services-expect" className="bg-ivory py-14 sm:py-16">
        <div className="container-edge grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionTag index="—" className="mb-4">
              What to expect
            </SectionTag>
            <h2 id="services-expect" className="font-serif text-[clamp(1.8rem,3.4vw,2.6rem)] leading-[1.1] text-forest">
              Honest advice, <span className="italic-accent text-botanical">clearly given.</span>
            </h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-6 lg:col-start-7">
            {[
              "A conversation first — by email, in person or online.",
              "Plant suggestions matched to your real light and routine.",
              "Plain-language care notes, not jargon or rigid schedules.",
              "No invented prices, stock or delivery promises.",
            ].map((item, index) => (
              <Reveal key={item} delay={index * 0.06} className="flex items-start gap-2.5 border-t border-forest/12 pt-3">
                <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-botanical" />
                <p className="text-[11.5px] leading-relaxed text-forest/55">{item}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
