import { CtaButton, TextLink } from "@/components/Button";
import { ArrowUpRight, featureIcon, LeafIcon, QuoteMark } from "@/components/Icons";
import { MaskedLines, Reveal, SectionTag } from "@/components/Motion";
import { PageIntro } from "@/components/PageIntro";
import { PageMeta } from "@/components/PageMeta";
import { SmartImage } from "@/components/SmartImage";
import { features } from "@/data/content";

const timeline = [
  {
    number: "01",
    title: "A feeling, not a warehouse",
    copy: "Verdant began with a reaction against the anonymous plant shop — shelves of leaves with no story, no light notes, no care. We wanted the opposite: fewer plants, known individually.",
  },
  {
    number: "02",
    title: "A studio, slowly built",
    copy: "The collection grew through conversations. Which plants tolerate a north-facing flat? Which will live happily beside a radiator? Each answer shaped what we chose to grow and recommend.",
  },
  {
    number: "03",
    title: "A living point of view",
    copy: "Today the atelier is an introduction to a considered way of living with plants — selected for character, supported with honest guidance, and placed where they can genuinely thrive.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageMeta
        title="About Verdant — Rooted in Nature, Designed for Living"
        description="Learn Verdant's story, botanical philosophy, and approach to selecting resilient houseplants for everyday interiors."
        path="/about"
        image="/images/about-nursery.webp"
      />
      <PageIntro
        eyebrow="Our story"
        index="01"
        crumbs={[{ label: "Home", to: "/" }, { label: "About" }]}
        title={[
          <>Rooted in nature.</>,
          <>
            Designed for <span className="italic-accent text-botanical">living.</span>
          </>,
        ]}
        description="A botanical lifestyle atelier for considered interiors. We choose plants for character, care for them from the root, and place them to belong."
        meta={["Considered selection", "Honest care", "Living design"]}
        image="/images/about-nursery.webp"
        imageAlt="A plant lover exploring rows of potted greenery inside a light-filled nursery"
        caption="In the nursery, among the living"
      />

      <section aria-labelledby="about-story" className="relative overflow-hidden bg-cream py-16 sm:py-20 lg:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-6 top-8 hidden font-serif text-[10rem] leading-none text-forest/[0.04] lg:block"
        >
          flora
        </div>
        <div className="container-edge relative z-10 grid gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <SectionTag index="—" className="mb-5">
              Who we are
            </SectionTag>
            <MaskedLines
              as="h2"
              id="about-story"
              className="serif-display section-display max-w-[620px] text-forest"
              lines={[
                <>Plants as a</>,
                <>
                  way of <span className="italic-accent text-botanical">paying attention.</span>
                </>,
              ]}
            />
            <div className="mt-6 grid gap-5 sm:grid-cols-2 sm:gap-8">
              <Reveal className="space-y-4">
                <p className="body-copy">
                  We see plants as more than decoration. They are living sculpture — quiet presences
                  that soften a room, slow the pace, and remind us to care for something beyond
                  ourselves.
                </p>
                <p className="body-copy">
                  A beautiful space should feel alive. Every plant we select is considered for its
                  form, its resilience, and the way it will settle into the rhythm of your everyday.
                </p>
              </Reveal>
              <Reveal delay={0.1} className="space-y-4">
                <p className="body-copy">
                  We are not interested in a catalogue. We are interested in the right plant, in the
                  right light, with a care routine you will actually keep.
                </p>
                <p className="body-copy">
                  That is why the studio stays in conversation after a plant leaves the nursery — a
                  living thing deserves a relationship, not a transaction.
                </p>
              </Reveal>
            </div>

            <Reveal delay={0.16} className="mt-8 border-y border-forest/12 py-7">
              <QuoteMark className="mb-3 h-5 w-7 text-botanical/45" />
              <blockquote className="max-w-[470px] font-serif text-[1.7rem] leading-[1.22] text-forest sm:text-[2rem]">
                “A home with plants is a home that{" "}
                <span className="italic text-botanical">breathes</span>.”
              </blockquote>
              <p className="mt-3 eyebrow text-[8px] text-forest/35">The Verdant philosophy</p>
            </Reveal>
          </div>

          <div className="relative lg:col-span-5">
            <Reveal delay={0.08} className="relative">
              <div className="overflow-hidden rounded-tl-[90px]">
                <SmartImage
                  src="/images/about-palm.webp"
                  alt="Sunlit palm fronds reaching up inside an indoor botanical greenhouse"
                  className="aspect-[4/5] w-full"
                  priority
                  sizes="(min-width: 1024px) 40vw, 92vw"
                />
              </div>
              <div className="absolute -bottom-8 -left-3 w-[46%] border-[6px] border-cream bg-sage shadow-[0_24px_50px_-30px_rgba(36,35,33,0.65)] sm:-left-5">
                <SmartImage
                  src="/images/service-care.webp"
                  alt="Hands repotting a healthy houseplant on a work table"
                  className="aspect-square w-full"
                />
              </div>
              <div className="absolute -right-2 top-6 flex h-14 w-14 items-center justify-center rounded-full border border-forest/10 bg-ivory shadow-md">
                <LeafIcon className="h-5 w-5 text-botanical" />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section aria-labelledby="about-mission" className="relative overflow-hidden bg-forest py-16 text-cream sm:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-28 -top-20 h-[380px] w-[380px] rounded-full border border-cream/[0.06]"
        />
        <div className="container-edge relative z-10">
          <SectionTag index="—" light className="mb-6">
            Mission & vision
          </SectionTag>
          <div className="grid gap-7 lg:grid-cols-2 lg:gap-10">
            {[
              {
                label: "Our mission",
                title: "Make good plant care feel possible.",
                copy: "To bring genuinely healthy, characterful plants into everyday spaces — and to make their care understandable, so that people and plants can grow together.",
              },
              {
                label: "Our vision",
                title: "Rooms that feel more alive.",
                copy: "A quieter, greener idea of luxury: spaces that breathe, homes that change with the seasons, and a relationship with nature that lasts longer than a trend.",
              },
            ].map((item, index) => (
              <Reveal key={item.label} delay={index * 0.1} className="relative border-t border-cream/18 pt-6">
                <span className="eyebrow text-[8px] text-sage/70">{item.label}</span>
                <h2 className="mt-3 max-w-[420px] font-serif text-[1.9rem] leading-[1.1] text-cream sm:text-[2.3rem]">
                  {item.title}
                </h2>
                <p className="mt-4 max-w-[400px] text-[12.5px] leading-relaxed text-cream/55">{item.copy}</p>
                <span className="absolute right-0 top-4 font-serif text-4xl italic text-cream/12">
                  0{index + 1}
                </span>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="about-approach" className="relative overflow-hidden bg-ivory py-16 sm:py-20">
        <div className="container-edge relative z-10">
          <div className="grid gap-7 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <SectionTag index="—" className="mb-5">
                Our approach
              </SectionTag>
              <MaskedLines
                as="h2"
                id="about-approach"
                className="serif-display text-[clamp(2.2rem,4.6vw,3.8rem)] text-forest"
                lines={[
                  <>Four things we</>,
                  <>
                    refuse to <span className="italic-accent text-botanical">compromise.</span>
                  </>,
                ]}
              />
            </div>
            <Reveal delay={0.1} className="lg:col-span-5 lg:pb-2">
              <p className="body-copy max-w-[340px]">
                The principles are simple. Following them is the work: patience in selection,
                honesty in advice, and a long view of what a plant needs.
              </p>
            </Reveal>
          </div>

          <div className="mt-9 grid gap-5 sm:grid-cols-2 sm:gap-6">
            {features.map((feature, index) => {
              const Icon = featureIcon(feature.icon);
              return (
                <Reveal
                  key={feature.number}
                  delay={index * 0.06}
                  className="group border border-forest/12 bg-ivory p-6 transition-colors duration-500 hover:bg-cream sm:p-7"
                >
                  <div className="flex items-start justify-between gap-4">
                    <span className="font-serif text-[10px] italic tracking-[0.15em] text-botanical/70">
                      {feature.number}
                    </span>
                    <span className="flex h-11 w-11 items-center justify-center rounded-full border border-forest/12 text-botanical transition-all duration-500 group-hover:border-botanical/40 group-hover:bg-sage/20">
                      <Icon className="h-5 w-5" />
                    </span>
                  </div>
                  <h3 className="mt-8 font-serif text-[1.6rem] leading-tight text-forest">{feature.title}</h3>
                  <p className="mt-2.5 max-w-[42ch] text-[12px] leading-relaxed text-forest/55">
                    {feature.copy}
                  </p>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section aria-labelledby="about-journey" className="relative overflow-hidden bg-cream py-16 sm:py-20">
        <div className="container-edge relative z-10 grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <SectionTag index="—" className="mb-5">
              The journey
            </SectionTag>
            <MaskedLines
              as="h2"
              id="about-journey"
              className="serif-display section-display text-forest"
              lines={[
                <>Grown, not</>,
                <>
                  <span className="italic-accent text-botanical">assembled.</span>
                </>,
              ]}
            />
            <Reveal delay={0.14} className="mt-5">
              <p className="body-copy max-w-[320px]">
                No founding dates to memorise, no invented milestones — just the way a considered
                plant studio actually comes together.
              </p>
            </Reveal>
            <Reveal delay={0.2} className="mt-7 flex flex-wrap gap-4">
              <CtaButton to="/products">Explore the plants</CtaButton>
              <TextLink to="/services" className="self-center">
                How we can help
              </TextLink>
            </Reveal>
          </div>

          <div className="lg:col-span-7">
            <div className="border-t border-forest/15">
              {timeline.map((item, index) => (
                <Reveal key={item.number} delay={index * 0.08} className="group border-b border-forest/15">
                  <div className="flex gap-4 px-2 py-6 sm:gap-6 sm:px-4">
                    <span className="mt-1 w-6 shrink-0 font-serif text-[11px] italic text-botanical/70">
                      {item.number}
                    </span>
                    <div>
                      <h3 className="font-serif text-[1.4rem] leading-tight text-forest">{item.title}</h3>
                      <p className="mt-2 max-w-[56ch] text-[12px] leading-relaxed text-forest/55">
                        {item.copy}
                      </p>
                    </div>
                    <ArrowUpRight className="ml-auto mt-1 h-4 w-4 shrink-0 text-forest/25 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </div>
                </Reveal>
              ))}
            </div>
            <Reveal delay={0.1} className="mt-6 flex justify-end">
              <TextLink to="/contact">Begin a conversation</TextLink>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
