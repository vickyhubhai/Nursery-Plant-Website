import { useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import { CtaButton } from "./Button";
import { LeafIcon } from "./Icons";
import { botanicalEase, Reveal } from "./Motion";

const ENV_VIDEO_SRC = (import.meta.env.VITE_HOME_VIDEO_URL || "").trim();
const POSTER = "/images/gallery-greenhouse.webp";

export function CinematicVideo() {
  const reduce = useReducedMotion();
  const { settings } = useSiteSettings();
  const sectionRef = useRef(null);
  const inView = useInView(sectionRef, { once: true, margin: "300px 0px" });
  const [videoFailed, setVideoFailed] = useState(false);

  const videoSrc = (settings.home_video_url || ENV_VIDEO_SRC || "").trim();
  const heading = settings.home_video_heading || "Slow light. Deep green.";
  const subheading = settings.home_video_subheading || "A living calm.";
  const showVideo = Boolean(videoSrc) && !videoFailed && inView && !reduce;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="cinematic-heading"
      className="relative overflow-hidden bg-forest"
    >
      <div className="absolute inset-0">
        {showVideo ? (
          <video
            className="h-full w-full object-cover"
            src={videoSrc}
            poster={POSTER}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            onError={() => setVideoFailed(true)}
            aria-hidden="true"
          />
        ) : (
          <motion.img
            src={POSTER}
            alt="Tropical plants under the glass roof of a botanical greenhouse"
            className="h-full w-full object-cover"
            loading="lazy"
            decoding="async"
            initial={reduce ? false : { scale: 1.04 }}
            whileInView={reduce ? undefined : { scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.8, ease: botanicalEase }}
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-forest via-forest/55 to-forest/25"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(185,154,101,0.18),transparent_60%)]"
        />
      </div>

      <div className="container-edge relative z-10 flex min-h-[62svh] flex-col justify-between gap-12 py-16 sm:py-20 lg:min-h-[70svh]">
        <Reveal y={14} className="flex items-center gap-3 text-cream/70">
          <LeafIcon className="h-4 w-4" />
          <span className="eyebrow text-[8.5px]">Inside the glasshouse</span>
        </Reveal>

        <div className="max-w-[62ch]">
          <motion.h2
            id="cinematic-heading"
            initial={reduce ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.9, ease: botanicalEase }}
            className="serif-display text-[clamp(2.4rem,5.4vw,4.6rem)] text-cream"
          >
            {heading}
            <br />
            <span className="italic-accent text-sage">{subheading}</span>
          </motion.h2>
          <Reveal delay={0.1}>
            <p className="body-copy-light mt-5 max-w-[46ch] text-[13px] leading-relaxed">
              The studio is part greenhouse, part workshop — a place where plants are chosen for
              temperament as much as for looks, and where care is learned by watching them grow.
            </p>
          </Reveal>
          <Reveal delay={0.18} className="mt-7 flex flex-wrap items-center gap-4">
            <CtaButton to="/about" variant="cream">
              Our story
            </CtaButton>
            <CtaButton to="/products" variant="outline-light">
              Explore plants
            </CtaButton>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
