import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/utils/cn";
import { LeafIcon } from "./Icons";
import { MaskedLines, Reveal, botanicalEase } from "./Motion";
import { SmartImage } from "./SmartImage";

/**
 * Shared masthead for every inner page. The oversized heading set and
 * cinematic image band keep the whole site in one editorial language.
 */
export function PageIntro({
  eyebrow,
  index,
  title,
  description,
  image,
  imageAlt = "",
  crumbs,
  meta,
  caption,
  dark = false,
}) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "9%"]);

  return (
    <section
      ref={ref}
      className={cn(
        "relative overflow-hidden pt-[104px] sm:pt-[120px] lg:pt-[138px]",
        dark ? "bg-forest text-cream" : "bg-ivory text-forest"
      )}
    >
      {dark && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            background:
              "radial-gradient(60% 70% at 92% 0%, rgba(197,164,119,0.14) 0%, transparent 65%), radial-gradient(45% 45% at 0% 100%, rgba(150,124,92,0.5) 0%, transparent 70%)",
          }}
        />
      )}
      <div className="container-edge relative z-10">
        <nav aria-label="Breadcrumb">
          <ol className={cn("flex flex-wrap items-center gap-2 text-[9px] font-medium uppercase tracking-[0.16em]", dark ? "text-cream/40" : "text-forest/40")}>
            {crumbs.map((crumb, i) => (
              <li key={crumb.label} className="flex items-center gap-2">
                {crumb.to ? (
                  <Link to={crumb.to} className={cn("transition-colors", dark ? "hover:text-cream" : "hover:text-forest")}>
                    {crumb.label}
                  </Link>
                ) : (
                  <span aria-current="page" className={dark ? "text-cream/75" : "text-forest/70"}>
                    {crumb.label}
                  </span>
                )}
                {i < crumbs.length - 1 && (
                  <span aria-hidden="true" className={dark ? "text-cream/20" : "text-forest/25"}>
                    /
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
      </div>

      <div className="container-edge relative z-10 grid gap-7 pb-9 pt-6 sm:pb-12 sm:pt-9 lg:grid-cols-12 lg:items-end lg:gap-10 lg:pb-14 lg:pt-10">
        <div className="lg:col-span-8">
          <Reveal y={10} className={cn("eyebrow mb-5 flex items-center gap-3", dark ? "text-cream/55" : "text-forest/55")}>
            <span className={dark ? "text-sage" : "text-botanical/70"}>{index}</span>
            <span aria-hidden="true" className={cn("h-px w-7", dark ? "bg-cream/25" : "bg-forest/20")} />
            <span>{eyebrow}</span>
          </Reveal>
          <MaskedLines
            as="h1"
            className={cn(
              "serif-display text-[clamp(2.65rem,6.4vw,5.6rem)] leading-[0.96]",
              dark ? "text-cream" : "text-forest"
            )}
            lines={title}
            delay={0}
          />
        </div>
        <Reveal delay={0.14} className="lg:col-span-4 lg:pb-1">
          <p className={cn("body-copy max-w-[360px]", dark && "body-copy-light")}>{description}</p>
          {meta && (
            <ul className={cn("mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[8.5px] font-semibold uppercase tracking-[0.14em]", dark ? "text-cream/40" : "text-forest/40")}>
              {meta.map((item) => (
                <li key={item} className="flex items-center gap-1.5 whitespace-nowrap">
                  <span aria-hidden="true" className={cn("h-[3px] w-[3px] shrink-0 rounded-full", dark ? "bg-champagne/80" : "bg-champagne-deep/70")} />
                  {item}
                </li>
              ))}
            </ul>
          )}
        </Reveal>
      </div>

      {image && (
        <div className="container-edge relative z-10 pb-12 sm:pb-14 lg:pb-16">
          <motion.div
            className="relative w-full overflow-hidden rounded-tl-[70px] sm:rounded-tl-[120px]"
            initial={reduce ? false : { clipPath: "inset(14% 0% 0% 0%)", opacity: 0 }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
            transition={{ duration: 1.15, ease: botanicalEase, delay: 0.1 }}
          >
            <motion.div style={reduce ? undefined : { y: imageY }} className="h-[clamp(220px,38vw,460px)] w-full">
              <SmartImage
                src={image}
                alt={imageAlt}
                priority
                className="h-full w-full"
                imgClassName="h-[112%] w-full object-cover"
                sizes="100vw"
              />
            </motion.div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest/55 via-transparent to-transparent"
            />
            <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4 sm:bottom-5 sm:left-6 sm:right-6">
              <span className="flex items-center gap-2 text-[8px] font-medium uppercase tracking-[0.18em] text-cream/65">
                <LeafIcon className="h-3.5 w-3.5 text-sage" />
                {caption ?? "Verdant botanical atelier"}
              </span>
              <span className="hidden text-[8px] uppercase tracking-[0.2em] text-cream/40 sm:block">
                Living things, thoughtfully placed
              </span>
            </div>
          </motion.div>
        </div>
      )}

      {!image && <div className={cn("container-edge pb-10 sm:pb-12", dark ? "border-cream/12" : "")} />}
    </section>
  );
}
