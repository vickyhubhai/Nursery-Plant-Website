import { CtaButton, TextLink } from "@/components/Button";
import { CheckIcon, featureIcon, LeafIcon } from "@/components/Icons";
import { MaskedLines, Reveal, SectionTag } from "@/components/Motion";
import { PageIntro } from "@/components/PageIntro";
import { PageMeta } from "@/components/PageMeta";
import { SmartImage } from "@/components/SmartImage";
import { features } from "@/data/content";

const commitments = [
  {
    title: "Plant health over plant volume",
    copy: "A smaller, healthier collection is worth more than a crowded shelf. We would rather offer nine plants we can speak about honestly than ninety we cannot.",
  },
  {
    title: "Selection that respects the room",
    copy: "A plant that fights its conditions is not a beautiful object — it is a slow disappointment. We match the plant to the light you have.",
  },
  {
    title: "Support after the doorstep",
    copy: "The first weeks matter. Seasonal changes matter. We stay available for the questions that only appear once a plant is home.",
  },
  {
    title: "No invented promises",
    copy: "No unverified awards, made-up delivery windows or fictional stock counts. What we can genuinely offer, we explain clearly.",
  },
];

const maintenance = [
  { label: "Root health", copy: "Free-draining mixes and pots that let roots breathe." },
  { label: "Leaf health", copy: "Clean foliage, careful inspection and early pest awareness." },
  { label: "Seasonal rhythm", copy: "Less water in winter, more attention in the growing months." },
];

export default function WhyChooseUsPage() {
  return (
    <>
      <PageMeta
        title="Why Choose Verdant — Quality & Honest Plant Care"
        description="Discover Verdant's commitments to root health, honest placement advice, and ongoing support."
        path="/why-choose-us"
        image="/images/service-arrange.webp"
      />
      <PageIntro
        eyebrow="Why Verdant"
        index="04"
        crumbs={[{ label: "Home", to: "/" }, { label: "Why choose us" }]}
        title={[
          <>A different kind</>,
          <>
            of plant <span className="italic-accent text-botanical">studio.</span>
          </>,
        ]}
        description="We are not here to fill a shelf. We are here to find the plant that belongs in your light, your room and your routine — and to help it thrive long after it arrives."
        meta={["Considered selection", "Honest guidance", "Long-term care"]}
        image="/images/service-arrange.webp"
        imageAlt="Indoor plants arranged with character along a warmly lit shelf"
        caption="Living texture, thoughtfully placed"
      />

      <section aria-labelledby="why-standards" className="bg-cream py-16 sm:py-20">
        <div className="container-edge">
          <div className="grid gap-7 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <SectionTag index="—" className="mb-4">
                Our standards
              </SectionTag>
              <MaskedLines
                as="h2"
                id="why-standards"
                className="serif-display section-display max-w-[650px] text-forest"
                lines={[
                  <>Four things we</>,
                  <>
                    take <span className="italic-accent text-botanical">seriously.</span>
                  </>,
                ]}
              />
            </div>
            <Reveal delay={0.1} className="lg:col-span-4 lg:pb-2">
              <p className="body-copy max-w-[330px]">
                Quality is not a badge on a page. It shows up in the root ball, the advice and the
                follow-up question we are always happy to answer.
              </p>
            </Reveal>
          </div>

          <div className="mt-10 grid gap-5 sm:mt-12 sm:grid-cols-2 sm:gap-6">
            {features.map((feature, index) => {
              const Icon = featureIcon(feature.icon);
              return (
                <Reveal key={feature.number} delay={index * 0.06} y={20}>
                  <article className="group relative h-full overflow-hidden border border-forest/12 bg-ivory p-6 transition-colors duration-500 hover:border-forest/25 sm:p-8">
                    <div className="flex items-start justify-between">
                      <span className="font-serif text-[11px] italic tracking-[0.15em] text-botanical/70">
                        {feature.number}
                      </span>
                      <span className="flex h-12 w-12 items-center justify-center rounded-full border border-forest/12 text-botanical transition-all duration-500 group-hover:border-botanical/40 group-hover:bg-sage/20">
                        <Icon className="h-[22px] w-[22px]" />
                      </span>
                    </div>
                    <h3 className="mt-9 font-serif text-[1.65rem] leading-tight text-forest">{feature.title}</h3>
                    <p className="mt-3 max-w-[44ch] text-[12.5px] leading-relaxed text-forest/55">
                      {feature.copy}
                    </p>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section aria-labelledby="why-commitments" className="relative overflow-hidden bg-forest py-16 text-cream sm:py-20">
        <div className="container-edge grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <SectionTag index="—" light className="mb-4">
              Our commitments
            </SectionTag>
            <MaskedLines
              as="h2"
              id="why-commitments"
              className="serif-display text-[clamp(2.2rem,4.4vw,3.5rem)] text-cream"
              lines={[
                <>What we will</>,
                <>
                  always <span className="italic-accent text-sage">be honest about.</span>
                </>,
              ]}
            />
            <Reveal delay={0.14} className="mt-5">
              <p className="body-copy body-copy-light max-w-[330px]">
                Plants are living things. We can advise, select and prepare — but we will not promise
                perfection or pretend that every plant suits every room.
              </p>
            </Reveal>
            <Reveal delay={0.2} className="mt-7 hidden overflow-hidden rounded-sm lg:block">
              <SmartImage
                src="/images/leaf-detail.webp"
                alt="Close detail of a monstera leaf showing splits, veins and texture"
                className="aspect-[4/3] w-full"
                sizes="38vw"
              />
            </Reveal>
          </div>

          <div className="lg:col-span-7">
            <div className="border-t border-cream/15">
              {commitments.map((item, index) => (
                <Reveal key={item.title} delay={index * 0.05} className="border-b border-cream/15 py-5">
                  <div className="flex items-start gap-4">
                    <span className="mt-1 font-serif text-[10px] italic tracking-[0.14em] text-sage/60">
                      0{index + 1}
                    </span>
                    <div>
                      <h3 className="font-serif text-[1.35rem] leading-tight text-cream">{item.title}</h3>
                      <p className="mt-1.5 max-w-[52ch] text-[11.5px] leading-relaxed text-cream/50">
                        {item.copy}
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-5">
              <CtaButton to="/products" variant="cream">
                See the collection
              </CtaButton>
              <TextLink to="/contact" light>
                Ask us anything
              </TextLink>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="why-health" className="bg-ivory py-16 sm:py-20">
        <div className="container-edge grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6">
            <SectionTag index="—" className="mb-4">
              Plant health
            </SectionTag>
            <MaskedLines
              as="h2"
              id="why-health"
              className="serif-display text-[clamp(2.1rem,4.2vw,3.3rem)] text-forest"
              lines={[
                <>A healthy plant</>,
                <>
                  is a <span className="italic-accent text-botanical">patient beginning.</span>
                </>,
              ]}
            />
            <div className="mt-5 space-y-4">
              <p className="body-copy max-w-[480px]">
                Most plant problems begin below the soil line, long before a leaf shows a symptom.
                Our approach starts with the root, the pot and the mix — then the light, then the
                watering rhythm.
              </p>
              <p className="body-copy max-w-[480px]">
                We inspect foliage, avoid forcing plants into season, and would rather hold a plant
                back than send it home before it is ready.
              </p>
            </div>
            <div className="mt-7 overflow-hidden rounded-tl-[70px] sm:rounded-tl-[100px]">
              <SmartImage
                src="/images/service-care.webp"
                alt="Hands carefully repotting a healthy houseplant on a work table"
                className="aspect-[16/10] w-full"
                sizes="(min-width: 1024px) 48vw, 92vw"
              />
            </div>
          </div>

          <div className="lg:col-span-5 lg:col-start-8 lg:self-center">
            <div className="border-t border-forest/15">
              {maintenance.map((item, index) => (
                <Reveal key={item.label} delay={index * 0.06} className="border-b border-forest/15 py-5">
                  <div className="flex items-center gap-2">
                    <LeafIcon className="h-4 w-4 text-botanical" />
                    <h3 className="text-[10px] font-semibold uppercase tracking-[0.14em] text-forest">
                      {item.label}
                    </h3>
                    <span className="ml-auto font-serif text-[10px] italic text-forest/30">0{index + 1}</span>
                  </div>
                  <p className="mt-2 pl-6 text-[11.5px] leading-relaxed text-forest/50">{item.copy}</p>
                </Reveal>
              ))}
            </div>
            <div className="mt-7 bg-cream p-5">
              <p className="flex items-start gap-2 text-[11px] leading-relaxed text-forest/60">
                <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-botanical" />
                Every plant in the collection comes with its own care note — light, water, humidity
                and temperament.
              </p>
              <TextLink to="/products" className="mt-3">
                Meet the plants
              </TextLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
