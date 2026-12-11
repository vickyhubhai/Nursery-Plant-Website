import { useEffect, useState } from "react";
import { CtaButton } from "@/components/Button";
import { CheckIcon, LeafIcon, QuoteMark } from "@/components/Icons";
import { MaskedLines, Reveal, SectionTag } from "@/components/Motion";
import { PageIntro } from "@/components/PageIntro";
import { PageMeta } from "@/components/PageMeta";
import { fetchTestimonials, submitTestimonial } from "@/services/api";

/**
 * Displays strictly verified/approved testimonials from PostgreSQL.
 * Never invents fake reviews; provides a moderated submission form for real visitors.
 */
export default function TestimonialsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const [authorName, setAuthorName] = useState("");
  const [roleOrContext, setRoleOrContext] = useState("");
  const [plantName, setPlantName] = useState("");
  const [quote, setQuote] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState("");
  const [feedbackErr, setFeedbackErr] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetchTestimonials({ signal: controller.signal })
      .then((list) => setItems(list))
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedbackMsg("");
    setFeedbackErr("");
    if (authorName.trim().length < 2 || quote.trim().length < 15) {
      setFeedbackErr("Please enter your name and at least 15 characters about your experience.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await submitTestimonial({
        authorName: authorName.trim(),
        roleOrContext: roleOrContext.trim() || "Studio Visitor",
        plantName: plantName.trim(),
        quote: quote.trim(),
        website: honeypot,
      });
      setFeedbackMsg(res?.message || "Thank you — your note has been submitted for studio review.");
      setAuthorName("");
      setRoleOrContext("");
      setPlantName("");
      setQuote("");
    } catch (err) {
      setFeedbackErr(err?.message || "Unable to submit your note right now.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageMeta
        title="Visitor Notes & Testimonials — Verdant Botanical Atelier"
        description="Read verified notes from Verdant visitors and share your own experience with our plants and care guidance."
        path="/testimonials"
      />

      <PageIntro
        eyebrow="Community voices"
        index="08"
        crumbs={[{ label: "Home", to: "/" }, { label: "Testimonials" }]}
        title={[<>Honest notes,</>, <><span className="italic-accent text-botanical">never invented.</span></>]}
        description="We publish only genuine notes shared by real visitors and studio clients after moderation — never fabricated ratings or anonymous praise."
        meta={["Verified submissions", "Studio moderated", "No fake ratings"]}
        image="/images/about-nursery.webp"
        imageAlt="Visitor among potted greenery in the Verdant nursery"
        caption="Notes from real living spaces"
      />

      <section className="bg-ivory py-16 sm:py-20">
        <div className="container-edge">
          <div className="row g-5">
            <div className="col-12 col-lg-7">
              <SectionTag index="01" className="mb-4">
                Published notes
              </SectionTag>
              <MaskedLines
                as="h2"
                className="serif-display text-[clamp(2rem,3.8vw,3rem)] text-forest"
                lines={[<>Words from <span className="italic-accent text-botanical">our visitors.</span></>]}
              />

              {loading ? (
                <div className="mt-8 space-y-4">
                  <div className="h-32 animate-pulse rounded bg-sage-soft/55" />
                  <div className="h-32 animate-pulse rounded bg-sage-soft/55" />
                </div>
              ) : items.length === 0 ? (
                <Reveal className="mt-8 rounded-sm border border-forest/12 bg-cream p-8">
                  <LeafIcon className="h-7 w-7 text-botanical" />
                  <h3 className="mt-4 font-serif text-2xl text-forest">
                    No visitor testimonials published yet.
                  </h3>
                  <p className="mt-2 max-w-[46ch] text-[12.5px] leading-relaxed text-forest/65">
                    Rather than inventing placeholder reviews, this space stays open for real feedback from people who visit Verdant or care for our plants. Use the form beside this note to share your experience.
                  </p>
                </Reveal>
              ) : (
                <div className="mt-8 space-y-5">
                  {items.map((item, idx) => (
                    <Reveal key={item.id || idx} delay={idx * 0.05}>
                      <blockquote className="rounded-sm border border-forest/12 bg-cream p-6">
                        <QuoteMark className="h-5 w-6 text-botanical/40" />
                        <p className="mt-3 font-serif text-xl leading-relaxed text-forest">
                          “{item.quote}”
                        </p>
                        <footer className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-forest/10 pt-3 text-[10px] uppercase tracking-[0.14em] text-forest/55">
                          <span className="font-semibold text-forest">{item.authorName}</span>
                          <span>
                            {item.roleOrContext}
                            {item.plantName ? ` · ${item.plantName}` : ""}
                          </span>
                        </footer>
                      </blockquote>
                    </Reveal>
                  ))}
                </div>
              )}
            </div>

            <div className="col-12 col-lg-5">
              <div className="glass-surface rounded-sm p-6 sm:p-7">
                <SectionTag index="02" className="mb-3">
                  Share your experience
                </SectionTag>
                <h2 className="font-serif text-2xl text-forest">Leave a genuine note</h2>
                <p className="mt-2 text-[12px] leading-relaxed text-forest/60">
                  Every note is reviewed by our studio team in the Admin Dashboard before appearing publicly.
                </p>

                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  <div className="hidden" aria-hidden="true">
                    <input type="text" tabIndex={-1} value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
                  </div>
                  <div>
                    <label htmlFor="testi-name" className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/55">
                      Your Name *
                    </label>
                    <input
                      id="testi-name"
                      type="text"
                      value={authorName}
                      onChange={(e) => setAuthorName(e.target.value)}
                      placeholder="Your name"
                      className="h-10 w-full border-b border-forest/20 bg-transparent text-[13px] text-forest outline-none focus:border-botanical"
                    />
                  </div>
                  <div>
                    <label htmlFor="testi-role" className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/55">
                      Space or Role (optional)
                    </label>
                    <input
                      id="testi-role"
                      type="text"
                      value={roleOrContext}
                      onChange={(e) => setRoleOrContext(e.target.value)}
                      placeholder="e.g. Home Plant Keeper, Studio Architect"
                      className="h-10 w-full border-b border-forest/20 bg-transparent text-[13px] text-forest outline-none focus:border-botanical"
                    />
                  </div>
                  <div>
                    <label htmlFor="testi-plant" className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/55">
                      Plant or Service (optional)
                    </label>
                    <input
                      id="testi-plant"
                      type="text"
                      value={plantName}
                      onChange={(e) => setPlantName(e.target.value)}
                      placeholder="e.g. Monstera Deliciosa"
                      className="h-10 w-full border-b border-forest/20 bg-transparent text-[13px] text-forest outline-none focus:border-botanical"
                    />
                  </div>
                  <div>
                    <label htmlFor="testi-quote" className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/55">
                      Your Note *
                    </label>
                    <textarea
                      id="testi-quote"
                      rows={4}
                      maxLength={600}
                      value={quote}
                      onChange={(e) => setQuote(e.target.value)}
                      placeholder="Share how our guidance or plants worked in your space…"
                      className="w-full resize-none border-b border-forest/20 bg-transparent py-2 text-[13px] text-forest outline-none focus:border-botanical"
                    />
                  </div>

                  {feedbackErr && (
                    <p role="alert" className="text-[11px] text-earth">{feedbackErr}</p>
                  )}
                  {feedbackMsg && (
                    <p role="status" className="flex items-center gap-1.5 text-[11px] text-botanical">
                      <CheckIcon className="h-3.5 w-3.5 shrink-0" />
                      {feedbackMsg}
                    </p>
                  )}

                  <CtaButton type="submit" disabled={submitting} className="w-full">
                    {submitting ? "Submitting…" : "Submit Note for Review"}
                  </CtaButton>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
