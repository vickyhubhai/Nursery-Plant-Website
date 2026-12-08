import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { useRef } from "react";
import { BotanicalOrb } from "./BotanicalOrb";
import { CtaButton, TextLink } from "./Button";
import { ArrowDown, DropIcon, LeafIcon, SunIcon } from "./Icons";
import { botanicalEase } from "./Motion";
import { SmartImage } from "./SmartImage";

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.085, delayChildren: 0.12 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.95, ease: botanicalEase },
  },
};

const line = {
  hidden: { y: "112%", rotate: 1.5 },
  visible: {
    y: 0,
    rotate: 0,
    transition: { duration: 1.2, ease: botanicalEase },
  },
};

function RotatingSeal() {
  return (
    <div className="relative flex h-[78px] w-[78px] items-center justify-center rounded-full border border-forest/10 bg-cream shadow-[0_18px_40px_-22px_rgba(36,35,33,0.5)] sm:h-24 sm:w-24 lg:h-[104px] lg:w-[104px]">
      <svg viewBox="0 0 120 120" className="spin-slow absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <path
            id="seal-circle"
            d="M60,60 m-43,0 a43,43 0 1,1 86,0 a43,43 0 1,1 -86,0"
            fill="none"
          />
        </defs>
        <text className="fill-forest/55 font-sans text-[8px] font-semibold uppercase tracking-[0.22em]">
          <textPath href="#seal-circle" startOffset="0">
            Curated with care · Living things · Curated with care ·
          </textPath>
        </text>
      </svg>
      <LeafIcon className="h-6 w-6 text-botanical" />
    </div>
  );
}

export function Hero({ introReady = true }) {
  const reduce = useReducedMotion();
  const heroRef = useRef(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 55, damping: 18, mass: 0.6 });
  const springY = useSpring(mouseY, { stiffness: 55, damping: 18, mass: 0.6 });
  const photoX = useTransform(springX, [-1, 1], [10, -10]);
  const photoY = useTransform(springY, [-1, 1], [9, -9]);
  const cardX = useTransform(springX, [-1, 1], [-14, 14]);
  const cardY = useTransform(springY, [-1, 1], [-10, 10]);
  const orbX = useTransform(springX, [-1, 1], [-7, 7]);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const photoScrollY = useTransform(scrollYProgress, [0, 1], [0, 54]);
  const textScrollY = useTransform(scrollYProgress, [0, 1], [0, -34]);

  const handlePointer = (event) => {
    if (reduce || event.pointerType !== "mouse" || window.innerWidth < 1024) return;
    mouseX.set((event.clientX / window.innerWidth - 0.5) * 2);
    mouseY.set((event.clientY / window.innerHeight - 0.5) * 2);
  };

  return (
    <section
      ref={heroRef}
      id="home"
      data-section
      onPointerMove={handlePointer}
      onPointerLeave={() => {
        mouseX.set(0);
        mouseY.set(0);
      }}
      className="relative flex min-h-[100svh] items-center overflow-hidden bg-ivory pb-8 pt-[96px] sm:pb-10 lg:pb-12 lg:pt-[112px]"
      aria-labelledby="hero-heading"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_65%_at_72%_35%,rgba(197,164,119,0.2)_0%,transparent_62%),radial-gradient(55%_45%_at_5%_92%,rgba(232,223,210,0.55)_0%,transparent_72%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-24 h-[34rem] w-[34rem] rounded-full border border-forest/[0.055]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 top-48 h-[23rem] w-[23rem] rounded-full border border-forest/[0.045]"
      />

      <div className="container-edge relative z-10 grid w-full items-center gap-8 pb-4 sm:grid-cols-[0.96fr_1.04fr] sm:gap-3 sm:pb-6 lg:grid-cols-[1.03fr_0.97fr] lg:gap-6 lg:pb-8 xl:gap-10">
        <motion.div
          style={reduce ? undefined : { y: textScrollY }}
          variants={container}
          initial="hidden"
          animate={introReady ? "visible" : "hidden"}
          className="relative z-20 max-w-[690px] pt-1 sm:max-w-none sm:pt-0"
        >
          <motion.div variants={fadeUp} className="mb-7 flex items-center gap-3 sm:mb-8">
            <span className="h-px w-9 bg-botanical/50" aria-hidden="true" />
            <span className="eyebrow text-[8.5px] text-forest/55 sm:text-[10px]">Luxury botanical atelier · Est. in nature</span>
          </motion.div>

          <h1 id="hero-heading" className="serif-display text-[clamp(3rem,8.2vw,7.75rem)] leading-[0.94] text-charcoal sm:text-[clamp(2.4rem,5.2vw,7.3rem)]">
            <span className="block overflow-hidden pb-[0.07em]">
              <motion.span variants={line} className="block">
                Nature, <span className="italic-accent text-botanical">reimagined</span>
              </motion.span>
            </span>
            <span className="block overflow-hidden pb-[0.09em]">
              <motion.span variants={line} className="block">
                for modern living.
              </motion.span>
            </span>
          </h1>

          <motion.p
            variants={fadeUp}
            className="body-copy mt-6 max-w-[385px] sm:mt-7 sm:text-[15px]"
          >
            Discover a world where natural beauty meets thoughtful design. Bring timeless
            botanical elegance into the spaces you call home.
          </motion.p>

          <motion.div variants={fadeUp} className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-4 sm:mt-8">
            <CtaButton to="/products">Explore collection</CtaButton>
            <TextLink to="/about">Discover our story</TextLink>
          </motion.div>

          <motion.div
            variants={fadeUp}
            className="mt-9 hidden items-center gap-4 text-[9px] font-medium uppercase tracking-[0.18em] text-forest/45 sm:flex lg:mt-12"
          >
            <span>Considered design</span>
            <span aria-hidden="true" className="h-1 w-1 rounded-full bg-sage" />
            <span>Honest care</span>
            <span aria-hidden="true" className="h-1 w-1 rounded-full bg-sage" />
            <span>Natural elegance</span>
          </motion.div>
        </motion.div>

        <motion.div
          initial={reduce ? false : { opacity: 0 }}
          animate={introReady ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.8, delay: 0.25 }}
          className="relative z-10 mx-auto h-[385px] w-full max-w-[390px] sm:mx-0 sm:h-[455px] sm:max-w-none lg:h-[570px] xl:h-[630px]"
        >
          <div
            aria-hidden="true"
            className="absolute right-0 top-[5%] h-[90%] w-[86%] rounded-t-[999px] rounded-b-[10px] bg-taupe/40 sm:w-[90%] lg:w-[79%]"
          />

          <motion.div
            style={reduce ? undefined : { y: photoScrollY }}
            className="absolute right-[3%] top-0 h-[89%] w-[80%] sm:h-[94%] sm:w-[86%] lg:w-[78%]"
          >
            <motion.div
              initial={reduce ? false : { clipPath: "inset(100% 0% 0% 0%)" }}
              animate={introReady ? { clipPath: "inset(0% 0% 0% 0%)" } : { clipPath: "inset(100% 0% 0% 0%)" }}
              transition={{ duration: 1.35, delay: 0.2, ease: botanicalEase }}
              className="arch h-full w-full overflow-hidden bg-sage-soft shadow-[0_35px_80px_-45px_rgba(36,35,33,0.55)]"
            >
              <motion.div style={reduce ? undefined : { x: photoX, y: photoY }} className="h-[104%] w-[104%] -translate-x-[2%] -translate-y-[2%]">
                <SmartImage
                  src="/images/hero-interior.webp"
                  alt="A light-filled luxury interior with lush tropical plants in textured ivory pots against taupe drapery"
                  priority
                  className="h-full w-full"
                  imgClassName="object-[50%_40%] transition-transform duration-[1800ms] ease-out hover:scale-[1.05]"
                />
              </motion.div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest/40 via-transparent to-ivory/15"
              />
            </motion.div>
          </motion.div>

          <motion.div
            initial={reduce ? false : { opacity: 0, scale: 0.8 }}
            animate={introReady ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.9, delay: 0.95, ease: botanicalEase }}
            className="absolute left-[1%] top-[2%] z-30 sm:left-[-2%]"
          >
            <RotatingSeal />
          </motion.div>

          <motion.div
            style={reduce ? undefined : { x: cardX, y: cardY }}
            initial={reduce ? false : { opacity: 0, y: 26 }}
            animate={introReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 26 }}
            transition={{ duration: 1, delay: 1.05, ease: botanicalEase }}
            className="absolute bottom-[5%] right-0 z-30 w-[178px] border border-forest/10 bg-ivory/93 p-3.5 shadow-[0_24px_60px_-30px_rgba(36,35,33,0.55)] backdrop-blur-md sm:bottom-[6%] sm:w-[190px] sm:p-4 lg:w-[238px] lg:p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="eyebrow text-[8px] text-forest/45">Signature no. 01</span>
                <p className="mt-1.5 font-serif text-[1.45rem] leading-none text-forest sm:text-[1.65rem]">
                  Monstera
                </p>
                <p className="mt-1 font-serif text-[11px] italic text-forest/50">The statement maker</p>
              </div>
              <LeafIcon className="mt-1 h-4 w-4 shrink-0 text-botanical" />
            </div>
            <div className="mt-4 flex items-center gap-4 border-t border-forest/10 pt-3">
              <span className="flex items-center gap-1.5 text-[8px] font-semibold uppercase tracking-[0.1em] text-forest/60">
                <SunIcon className="h-3.5 w-3.5 text-botanical" /> Indirect
              </span>
              <span className="flex items-center gap-1.5 text-[8px] font-semibold uppercase tracking-[0.1em] text-forest/60">
                <DropIcon className="h-3.5 w-3.5 text-botanical" /> Weekly
              </span>
            </div>
          </motion.div>

          <motion.div
            style={reduce ? undefined : { x: orbX }}
            initial={reduce ? false : { opacity: 0, scale: 0.85 }}
            animate={introReady ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.85 }}
            transition={{ duration: 1, delay: 0.8, ease: botanicalEase }}
            className="absolute bottom-[9%] left-[1%] z-40 h-[108px] w-[108px] rounded-full border-[5px] border-ivory shadow-[0_25px_55px_-24px_rgba(36,35,33,0.55)] sm:h-[138px] sm:w-[138px] lg:bottom-[6%] lg:h-[162px] lg:w-[162px] xl:h-[178px] xl:w-[178px]"
          >
            <BotanicalOrb />
          </motion.div>
        </motion.div>
      </div>

      <div className="absolute bottom-7 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2.5 lg:flex">
        <span className="eyebrow text-[8px] text-forest/38">Scroll to grow</span>
        <span className="relative h-10 w-px overflow-hidden bg-forest/15">
          <motion.span
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-4 bg-botanical/70"
            animate={reduce ? undefined : { y: ["-100%", "260%"] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut", repeatDelay: 0.4 }}
          />
        </span>
      </div>
      <ArrowDown className="absolute bottom-7 right-6 hidden h-4 w-4 text-forest/25 lg:block" />
    </section>
  );
}
