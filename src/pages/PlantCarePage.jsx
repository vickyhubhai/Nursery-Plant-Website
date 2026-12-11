import { useState } from "react";
import { CtaButton, TextLink } from "@/components/Button";
import { CheckIcon, DropIcon, LeafIcon, SunIcon } from "@/components/Icons";
import { MaskedLines, Reveal, SectionTag } from "@/components/Motion";
import { PageIntro } from "@/components/PageIntro";
import { PageMeta } from "@/components/PageMeta";
import { SmartImage } from "@/components/SmartImage";
import { plantCareGuides } from "@/data/content";
import { cn } from "@/utils/cn";

const lightMatcher = [
  {
    id: "low",
    label: "Shaded / North-facing corner",
    advice: "Focus on resilient foliage plants that tolerate lower daylight and infrequent watering.",
    suggestions: [
      { name: "Snake Plant", slug: "snake-plant" },
      { name: "ZZ Plant", slug: "zz-plant" },
      { name: "Golden Pothos", slug: "pothos" },
    ],
  },
  {
    id: "indirect",
    label: "Bright, filtered room light",
    advice: "Ideal for most tropical houseplants — bright sky view without harsh midday sun on leaves.",
    suggestions: [
      { name: "Monstera Deliciosa", slug: "monstera-deliciosa" },
      { name: "Peace Lily", slug: "peace-lily" },
      { name: "Fiddle Leaf Fig", slug: "fiddle-leaf-fig" },
      { name: "Rubber Plant", slug: "rubber-plant" },
    ],
  },
  {
    id: "direct",
    label: "Sunny windowsill / Balcony edge",
    advice: "Best suited to sun-loving succulents and tall tropicals accustomed to direct warmth.",
    suggestions: [
      { name: "Aloe Vera", slug: "aloe-vera" },
      { name: "Jade Plant", slug: "jade-plant" },
      { name: "Bird of Paradise", slug: "bird-of-paradise" },
    ],
  },
];

export default function PlantCarePage() {
  const [selectedLight, setSelectedLight] = useState("indirect");
  const activeMatch = lightMatcher.find((m) => m.id === selectedLight) || lightMatcher[1];

  return (
    <>
      <PageMeta
        title="Plant Care Guides — Verdant Botanical Atelier"
        description="Honest, practical indoor plant care guides covering watering rhythm, sunlight, soil drainage, humidity, repotting, and troubleshooting."
        path="/plant-care"
      />

      <PageIntro
        eyebrow="Practical horticulture"
        index="06"
        crumbs={[{ label: "Home", to: "/" }, { label: "Plant Care" }]}
        title={[<>Honest care,</>, <><span className="italic-accent text-botanical">clearly explained.</span></>]}
        description="Good plant care is mostly observation: reading the light in your room, checking soil below the surface, and giving roots room to breathe."
        meta={["Watering", "Light & soil", "Repotting & seasonal care"]}
        image="/images/service-care.webp"
        imageAlt="Hands tending a potted houseplant with fresh potting mix"
        caption="Caring from the root upward"
      />

      {/* Interactive Light Matcher */}
      <section aria-labelledby="light-matcher-heading" className="bg-forest py-16 text-cream sm:py-20">
        <div className="container-edge">
          <div className="row g-4 align-items-center">
            <div className="col-12 col-lg-5">
              <SectionTag index="01" light className="mb-4">
                Room Light Guide
              </SectionTag>
              <MaskedLines
                as="h2"
                id="light-matcher-heading"
                className="serif-display text-[clamp(2rem,4vw,3.1rem)] text-cream"
                lines={[<>Start with the <span className="italic-accent text-sage">light you have.</span></>]}
              />
              <p className="body-copy-light mt-4 max-w-[40ch] text-[13px] leading-relaxed">
                Select the daylight profile that best matches your space to see which species settle in most naturally.
              </p>
            </div>

            <div className="col-12 col-lg-7">
              <div className="glass-dark rounded-sm p-5 sm:p-7">
                <div className="flex flex-wrap gap-2">
                  {lightMatcher.map((item) => {
                    const active = item.id === selectedLight;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedLight(item.id)}
                        aria-pressed={active}
                        className={cn(
                          "rounded-full border px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.13em] transition-colors",
                          active
                            ? "border-cream bg-cream text-forest"
                            : "border-cream/25 text-cream/75 hover:border-sage hover:text-cream"
                        )}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-6 border-t border-cream/15 pt-5">
                  <p className="flex items-start gap-2.5 text-[13px] leading-relaxed text-cream/85">
                    <SunIcon className="mt-0.5 h-4 w-4 shrink-0 text-sage" />
                    <span>{activeMatch.advice}</span>
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2.5">
                    {activeMatch.suggestions.map((s) => (
                      <TextLink key={s.slug} to={`/products/${s.slug}`} light className="rounded-full border border-cream/20 px-3.5 py-2 text-[10px]">
                        {s.name}
                      </TextLink>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Six Core Care Pillars */}
      <section aria-labelledby="care-pillars-heading" className="bg-ivory py-16 sm:py-20">
        <div className="container-edge">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <SectionTag index="02" className="mb-3">
                Core principles
              </SectionTag>
              <MaskedLines
                as="h2"
                id="care-pillars-heading"
                className="serif-display section-display text-forest"
                lines={[<>Six habits for <span className="italic-accent text-botanical">lasting health.</span></>]}
              />
            </div>
            <TextLink to="/journal">Read Botanical Journal</TextLink>
          </div>

          <div className="row g-4">
            {plantCareGuides.map((guide, index) => (
              <div key={guide.id} id={guide.id} className="col-12 col-md-6 col-lg-4">
                <Reveal delay={(index % 3) * 0.05} className="h-100">
                  <article className="flex h-100 flex-col justify-between rounded-sm border border-forest/12 bg-cream p-6">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-serif text-xs italic tracking-[0.16em] text-botanical">
                          {guide.number}
                        </span>
                        {guide.id === "watering" ? (
                          <DropIcon className="h-5 w-5 text-botanical" />
                        ) : guide.id === "sunlight" ? (
                          <SunIcon className="h-5 w-5 text-botanical" />
                        ) : (
                          <LeafIcon className="h-5 w-5 text-botanical" />
                        )}
                      </div>
                      <h3 className="mt-4 font-serif text-2xl text-forest">{guide.title}</h3>
                      <p className="mt-2 text-[12.5px] font-medium leading-relaxed text-forest/75">
                        {guide.summary}
                      </p>
                      <ul className="mt-4 space-y-2.5 border-t border-forest/10 pt-4">
                        {guide.guidance.map((tip) => (
                          <li key={tip} className="flex items-start gap-2 text-[12px] leading-relaxed text-forest/65">
                            <CheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-botanical" />
                            <span>{tip}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </article>
                </Reveal>
              </div>
            ))}
          </div>

          <div className="mt-14 row g-4 align-items-center rounded-sm border border-forest/12 bg-cream p-5 sm:p-8">
            <div className="col-12 col-md-5">
              <SmartImage
                src="/images/gallery-gardener.webp"
                alt="Gardener caring for potted plants inside a sunlit glasshouse"
                className="aspect-[4/3] w-full rounded-sm"
              />
            </div>
            <div className="col-12 col-md-7">
              <SectionTag index="—" className="mb-3">
                Personal Guidance
              </SectionTag>
              <h2 className="font-serif text-[clamp(1.7rem,3vw,2.5rem)] leading-tight text-forest">
                Need advice for a specific leaf or room?
              </h2>
              <p className="body-copy mt-3 max-w-[50ch]">
                Tell us which plant you are tending, how far it sits from a window, and how often you water — our studio team will reply with tailored guidance.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-4">
                <CtaButton to="/contact">Ask the Studio</CtaButton>
                <TextLink to="/faqs">Browse Care FAQs</TextLink>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
