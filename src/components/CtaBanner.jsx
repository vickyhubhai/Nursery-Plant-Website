import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import { CtaButton, TextLink } from "./Button";
import { LeafIcon } from "./Icons";
import { Reveal } from "./Motion";
import { SmartImage } from "./SmartImage";

/**
 * Module Owner: Vicky
 * Full-width parallax CTA banner.
 */
export function CtaBanner() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { settings } = useSiteSettings();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);
  const ctaHeadline = settings.cta_headline || "Let Nature Become Part of Your Story.";
  const ctaSubtext =
    settings.cta_subtext ||
    "Explore our botanical collections and discover the beauty of bringing plants into your spaces.";

  return (
    <section ref={ref} aria-labelledby="cta-heading" className="relative bg-cream">
      <div className="relative isolate overflow-hidden bg-forest text-cream">
        <motion.div
          style={reduce ? undefined : { y }}
          className="absolute inset-x-0 -top-[8%] -z-10 h-[116%] w-full"
          aria-hidden="true"
        >
          <SmartImage
            src="/images/cta-canopy.webp"
            alt=""
            className="h-full w-full"
            imgClassName="scale-[1.02]"
            sizes="100vw"
          />
        </motion.div>
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(20,19,18,0.92)_0%,rgba(36,35,33,0.78)_45%,rgba(36,35,33,0.38)_100%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-t from-forest via-transparent to-forest/35"
        />

        <div className="container-edge relative py-20 sm:py-24 lg:py-32">
          <div className="absolute inset-x-[var(--edge)] inset-y-6 hidden border border-cream/14 lg:block" aria-hidden="true" />

          <div className="glass-panel relative mx-auto flex max-w-3xl flex-col items-center px-5 py-10 text-center sm:px-10 sm:py-12 lg:px-12">
            <Reveal y={14} className="flex items-center gap-3">
              <span className="h-px w-8 bg-sage/60" aria-hidden="true" />
              <span className="eyebrow text-cream/60">An invitation</span>
              <span className="h-px w-8 bg-sage/60" aria-hidden="true" />
            </Reveal>

            <Reveal delay={0.1} y={18} className="mt-7">
              <span className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full border border-cream/20 text-sage">
                <LeafIcon className="h-5 w-5" />
              </span>
              <h2
                id="cta-heading"
                className="serif-display max-w-[14ch] text-[clamp(2.7rem,6vw,5.4rem)] leading-[0.94] text-cream"
              >
                {ctaHeadline}
              </h2>
            </Reveal>

            <Reveal delay={0.2} className="mt-5 max-w-[400px]">
              <p className="text-[13.5px] leading-relaxed text-cream/75">
                {ctaSubtext}
              </p>
            </Reveal>

            <Reveal delay={0.28} className="mt-8 flex flex-wrap items-center justify-center gap-x-7 gap-y-4">
              <CtaButton to="/contact" variant="cream">
                Get In Touch
              </CtaButton>
              <TextLink to="/products" light>
                Explore the collection
              </TextLink>
            </Reveal>

            <Reveal delay={0.35} className="mt-12 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[8.5px] uppercase tracking-[0.18em] text-cream/35">
              <span>Plants</span>
              <span aria-hidden="true" className="h-1 w-1 rounded-full bg-sage/60" />
              <span>Care</span>
              <span aria-hidden="true" className="h-1 w-1 rounded-full bg-sage/60" />
              <span>Spaces</span>
            </Reveal>
          </div>
        </div>

        <div className="absolute bottom-5 left-6 hidden text-[8px] uppercase tracking-[0.2em] text-cream/30 lg:block">
          Verdant · botanical atelier
        </div>
        <div className="absolute bottom-5 right-6 hidden text-[8px] uppercase tracking-[0.2em] text-cream/30 lg:block">
          Grow something lasting
        </div>
      </div>
      {/* Warm stone transition strip: keeps the dark CTA from visually
          merging into the charcoal footer below it. */}
      <div
        aria-hidden="true"
        className="h-2.5 bg-[linear-gradient(90deg,var(--color-beige),var(--color-taupe-soft),var(--color-beige))]"
      />
    </section>
  );
}
