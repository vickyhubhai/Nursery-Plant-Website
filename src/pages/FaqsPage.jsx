import { useEffect, useMemo, useState } from "react";
import { CtaButton, TextLink } from "@/components/Button";
import { FaqAccordion } from "@/components/FaqAccordion";
import { CloseIcon, LeafIcon } from "@/components/Icons";
import { JsonLd } from "@/components/JsonLd";
import { PageIntro } from "@/components/PageIntro";
import { PageMeta } from "@/components/PageMeta";
import { Reveal, SectionTag } from "@/components/Motion";
import { faqCategories, faqs as fallbackFaqs } from "@/data/content";
import { fetchFaqs } from "@/services/api";
import { cn } from "@/utils/cn";

const categoryLabels = {
  beginners: "Beginner plants",
  "water-light": "Water & light",
  care: "Everyday care",
  studio: "The studio",
};

export default function FaqsPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [faqs, setFaqs] = useState(fallbackFaqs);

  useEffect(() => {
    const controller = new AbortController();
    fetchFaqs({ signal: controller.signal })
      .then((list) => {
        if (Array.isArray(list) && list.length > 0) setFaqs(list);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return faqs.filter((faq) => {
      const matchesCategory = category === "all" || faq.category === category;
      if (!matchesCategory) return false;
      if (!term) return true;
      return `${faq.question} ${faq.answer}`.toLowerCase().includes(term);
    });
  }, [query, category, faqs]);

  const grouped = category === "all" && query === "";

  // Schema mirrors only the questions currently rendered, so the structured data
  // never claims content that isn't visible on the page.
  const faqSchema = useMemo(
    () => ({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: filtered.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    }),
    [filtered]
  );

  return (
    <>
      <PageMeta
        title="Frequently Asked Questions — Verdant Botanical Atelier"
        description="Honest answers about indoor plant light, watering schedules, repotting, beginner plants, and Verdant studio consultations."
        path="/faqs"
      />
      <JsonLd id="faq-page" data={filtered.length > 0 ? faqSchema : null} />
      <PageIntro
        eyebrow="Good questions"
        index="06"
        crumbs={[{ label: "Home", to: "/" }, { label: "FAQs" }]}
        title={[
          <>Questions,</>,
          <>
            <span className="italic-accent text-botanical">answered.</span>
          </>,
        ]}
        description="A few honest answers about light, water and the quieter work of keeping plants well. Search by care need, or ask us directly if your question is not here."
        meta={["Beginner friendly", "Searchable", "No jargon"]}
      />

      <section aria-label="Frequently asked questions" className="bg-ivory pb-16 pt-12 sm:pb-20 sm:pt-16">
        <div className="container-edge grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <Reveal>
                <label htmlFor="faq-search" className="eyebrow mb-2 block text-[8px] text-forest/45">
                  Search the answers
                </label>
                <div className="relative">
                  <input
                    id="faq-search"
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="e.g. watering, low light…"
                    className="glass-field h-12 w-full border-b border-forest/20 bg-transparent pr-10 text-[12.5px] text-forest outline-none transition-colors placeholder:text-[11px] placeholder:text-forest/30 focus:border-botanical"
                  />
                  {query ? (
                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      aria-label="Clear FAQ search"
                      className="absolute right-0 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-forest/45 transition-colors hover:bg-sage/25 hover:text-forest"
                    >
                      <CloseIcon className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    <LeafIcon className="absolute right-1 top-1/2 h-4 w-4 -translate-y-1/2 text-forest/25" />
                  )}
                </div>
              </Reveal>

              <Reveal delay={0.06} className="mt-5 flex flex-wrap gap-1.5 lg:flex-col lg:items-start">
                {faqCategories.map((item) => {
                  const active = category === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setCategory(item.id)}
                      aria-pressed={active}
                      className={cn(
                        "rounded-full px-3.5 py-2 text-left text-[9px] font-semibold uppercase tracking-[0.12em] transition-colors duration-300 lg:rounded-none lg:border-b lg:border-forest/12 lg:px-2",
                        active ? "bg-forest text-cream lg:bg-transparent lg:text-forest" : "text-forest/50 hover:text-forest"
                      )}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </Reveal>

              <Reveal delay={0.12} className="mt-7 border-t border-forest/12 pt-5">
                <p className="font-serif text-lg italic text-forest/70">Still curious?</p>
                <p className="mt-1 max-w-[27ch] text-[11px] leading-relaxed text-forest/45">
                  Ask the studio directly — plant questions are always welcome.
                </p>
                <TextLink to="/contact" className="mt-4">
                  Ask the studio
                </TextLink>
              </Reveal>
            </div>
          </div>

          <div className="lg:col-span-8">
            <div className="mb-4 flex items-center justify-between gap-4">
              <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/40">
                {String(filtered.length).padStart(2, "0")} {filtered.length === 1 ? "answer" : "answers"}
                {query && <span className="normal-case tracking-normal"> for “{query}”</span>}
              </p>
              {(query || category !== "all") && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setCategory("all");
                  }}
                  className="text-[9px] font-semibold uppercase tracking-[0.12em] text-botanical underline underline-offset-4"
                >
                  Clear search
                </button>
              )}
            </div>

            {filtered.length === 0 ? (
              <Reveal className="border-y border-forest/15 py-16 text-center">
                <LeafIcon className="mx-auto h-8 w-8 text-botanical/40" />
                <p className="mt-4 font-serif text-2xl italic text-forest/60">
                  We have not answered that one yet.
                </p>
                <p className="mt-2 text-[11px] text-forest/40">
                  Try a different phrase, or write to the studio and we will answer properly.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setCategory("all");
                  }}
                  className="mt-5 rounded-full border border-forest/20 px-5 py-2.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-forest transition-colors hover:border-forest hover:bg-forest hover:text-cream"
                >
                  Show all questions
                </button>
              </Reveal>
            ) : grouped ? (
              <div className="space-y-9">
                {faqCategories
                  .filter((item) => item.id !== "all")
                  .map((group, groupIndex) => {
                    const items = faqs.filter((faq) => faq.category === group.id);
                    if (!items.length) return null;
                    return (
                      <Reveal key={group.id} delay={groupIndex * 0.04}>
                        <SectionTag index={`0${groupIndex + 1}`} className="mb-3 text-[8px]">
                          {categoryLabels[group.id]}
                        </SectionTag>
                        <FaqAccordion
                          items={items}
                          defaultOpen={groupIndex === 0 ? 0 : null}
                          idPrefix={group.id}
                        />
                      </Reveal>
                    );
                  })}
              </div>
            ) : (
              <FaqAccordion items={filtered} defaultOpen={0} idPrefix="search" />
            )}
          </div>
        </div>
      </section>

      <section className="border-t border-forest/12 bg-cream py-14">
        <div className="container-edge flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-serif text-[clamp(1.8rem,3.4vw,2.5rem)] leading-tight text-forest">
              A question we have not <span className="italic-accent text-botanical">answered?</span>
            </h2>
            <p className="mt-2 max-w-[44ch] text-[11.5px] leading-relaxed text-forest/50">
              Write to the studio with your room, your light and your plant. We will answer as
              plainly as we can.
            </p>
          </div>
          <CtaButton to="/contact">Contact the studio</CtaButton>
        </div>
      </section>
    </>
  );
}
