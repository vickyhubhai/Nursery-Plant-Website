import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { CtaButton, TextLink } from "./Button";
import { featureIcon, LeafIcon } from "./Icons";
import { MaskedLines, Reveal, SectionTag, botanicalEase } from "./Motion";

/**
 * "Why Choose Us" — scroll-driven card deck.
 *
 * Scrolling down collapses the four feature cards into a compact, gently
 * overlapping stack (scale / lift / rotation / fade, staggered per card);
 * scrolling back up expands them to their full layout. Motion is driven
 * purely by scroll position (no pinning, no scroll lock): progress follows
 * the section through the viewport, is spring-smoothed, and reverses
 * naturally when the user scrolls up. Once the section leaves the viewport
 * the page scrolls normally.
 */

function useMediaQuery(query) {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = (event) => setMatches(event.matches);
    onChange(mql);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [query]);
  return matches;
}

/** Subtle botanical line-circled outline drawn in on entrance. */
function DrawnCircle({ className }) {
  return (
    <svg viewBox="0 0 160 160" className={className} aria-hidden="true" fill="none">
      <circle cx="80" cy="80" r="74" stroke="currentColor" strokeWidth="1" strokeDasharray="4 7" opacity="0.55" />
      <motion.circle
        cx="80"
        cy="80"
        r="74"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0 }}
        whileInView={{ pathLength: 0.22, opacity: 1 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 2, ease: "easeInOut", delay: 0.25 }}
        style={{ rotate: -90, transformOrigin: "center" }}
      />
    </svg>
  );
}

function ScrollFeatureCard({ feature, index, progress, reduce, isMobile }) {
  const Icon = featureIcon(feature.icon);

  // Staggered collapse windows: later cards start (and finish) slightly later.
  const start = 0.28 + index * 0.05;
  const end = 0.58 + index * 0.05;

  // Desktop: a shallow diagonal cascade. Mobile: a gentle upward overlap so
  // the cards read as a stacked deck without covering preceding copy.
  const yEnd = isMobile ? -index * 6 : index * 9 - 12;
  const scaleEnd = 0.93 - index * 0.02;
  const rotateEnd = (index - 1.5) * 1.1;

  const scale = useTransform(progress, [start, end], [1, scaleEnd]);
  const y = useTransform(progress, [start, end], [0, yEnd]);
  const rotate = useTransform(progress, [start, end], [0, rotateEnd]);
  const opacity = useTransform(progress, [start, end], [1, 0.94 - index * 0.02]);
  const copyOpacity = useTransform(progress, [start, end], [1, 0.78]);
  const iconY = useTransform(progress, [start, end], [0, -6]);

  return (
    <Reveal delay={0.06 * index} y={18} className="h-full">
      <motion.article
        style={
          reduce
            ? undefined
            : { scale, y, rotate, opacity, zIndex: index + 1, willChange: "transform" }
        }
        className="group relative h-full"
      >
        <div className="card-sheen flex h-full min-h-[214px] flex-col justify-between rounded-[4px] border border-cream/12 bg-[#17352a] p-6 shadow-[0_28px_50px_-32px_rgba(0,0,0,0.75)] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1.5 group-hover:border-cream group-hover:bg-cream group-hover:shadow-[0_36px_60px_-32px_rgba(0,0,0,0.55)] sm:min-h-[240px]">
          <div className="flex items-start justify-between">
            <span className="font-serif text-[10px] italic tracking-[0.15em] text-sage/65 transition-colors duration-500 group-hover:text-botanical/60">
              {feature.number}
            </span>
            <motion.span style={reduce ? undefined : { y: iconY }} className="inline-flex">
              <Icon className="leaf-sway h-6 w-6 text-sage transition-colors duration-500 group-hover:text-botanical" />
            </motion.span>
          </div>
          <div className="mt-10">
            <h3 className="font-serif text-[1.4rem] leading-tight text-cream transition-colors duration-500 group-hover:text-forest">
              {feature.title}
            </h3>
            <motion.p
              style={reduce ? undefined : { opacity: copyOpacity }}
              className="mt-2 text-[11.5px] leading-relaxed text-cream/55 transition-colors duration-500 group-hover:text-forest/60"
            >
              {feature.copy}
            </motion.p>
          </div>
        </div>
      </motion.article>
    </Reveal>
  );
}

export function WhyChooseUsSection({ features }) {
  const sectionRef = useRef(null);
  const reduce = useReducedMotion();
  const isMobile = useMediaQuery("(max-width: 639px)");

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  // Spring-smooths the raw scroll progress so both directions ease like a
  // spring without jitter; scroll up reverses the same mapping exactly.
  const progress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 24,
    mass: 0.6,
    restDelta: 0.001,
  });

  const decoY = useTransform(progress, [0, 1], [36, -36]);
  const circleRotate = useTransform(progress, [0, 1], [0, 110]);
  const badgeY = useTransform(progress, [0, 1], [18, -22]);
  const headingDrift = useTransform(progress, [0, 1], [10, -10]);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="home-why-heading"
      className="relative overflow-hidden bg-forest py-20 text-cream sm:py-24"
    >
      {/* Soft ambient wash so the section does not read as a flat block. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          background:
            "radial-gradient(50% 55% at 95% 0%, rgba(185,154,101,0.12) 0%, transparent 65%), radial-gradient(45% 50% at 0% 100%, rgba(49,92,67,0.5) 0%, transparent 70%)",
        }}
      />
      <motion.div
        aria-hidden="true"
        style={reduce ? undefined : { y: decoY }}
        className="pointer-events-none absolute -right-32 -top-24 h-[420px] w-[420px] rounded-full border border-cream/[0.06]"
      />
      <motion.div
        aria-hidden="true"
        style={reduce ? undefined : { rotate: circleRotate }}
        className="pointer-events-none absolute -left-40 bottom-[-120px] h-[360px] w-[360px] rounded-full border border-dashed border-cream/[0.09]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cream/25 to-transparent"
      />

      {/* Floating botanical badge + drawn outline (desktop only). */}
      <motion.div
        aria-hidden="true"
        style={reduce ? undefined : { y: badgeY }}
        className="pointer-events-none absolute right-[7%] top-14 z-0 hidden xl:block"
      >
        <motion.span
          animate={reduce ? undefined : { y: [0, -9, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
          className="glass-dark flex h-16 w-16 items-center justify-center rounded-full"
        >
          <LeafIcon className="leaf-sway h-6 w-6 text-sage" />
        </motion.span>
        <DrawnCircle className="absolute -right-14 -top-12 h-44 w-44 text-cream/25" />
      </motion.div>

      <div className="container-edge relative z-10">
        <motion.div style={reduce ? undefined : { y: headingDrift }} className="grid gap-7 lg:grid-cols-12 lg:items-end">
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
            <motion.span
              aria-hidden="true"
              initial={reduce ? false : { scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 1.1, delay: 0.35, ease: botanicalEase }}
              className="mt-6 block h-px w-24 origin-left bg-gradient-to-r from-sage/70 to-transparent"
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
        </motion.div>

        <div className="mt-10 grid gap-4 sm:mt-12 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {features.map((feature, index) => (
            <ScrollFeatureCard
              key={feature.number}
              feature={feature}
              index={index}
              progress={progress}
              reduce={reduce}
              isMobile={isMobile}
            />
          ))}
        </div>

        <Reveal className="mt-8 flex justify-end">
          <CtaButton to="/why-choose-us" variant="outline-light">
            Discover what makes us different
          </CtaButton>
        </Reveal>
      </div>
    </section>
  );
}
