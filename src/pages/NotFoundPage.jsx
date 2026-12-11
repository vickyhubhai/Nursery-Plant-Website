import { useReducedMotion, motion } from "framer-motion";
import { Link } from "react-router-dom";
import { CtaButton, TextLink } from "@/components/Button";
import { LeafMark } from "@/components/Brand";
import { LeafIcon } from "@/components/Icons";
import { botanicalEase } from "@/components/Motion";
import { PageMeta } from "@/components/PageMeta";

const routes = [
  { label: "The collection", to: "/products" },
  { label: "About the atelier", to: "/about" },
  { label: "Services", to: "/services" },
  { label: "Gallery", to: "/gallery" },
];

export default function NotFoundPage() {
  const reduce = useReducedMotion();

  return (
    <>
      <PageMeta title="Page Not Found — Verdant Botanical Atelier" path="/404" noIndex />
      <section className="relative flex min-h-[92svh] items-center overflow-hidden bg-forest pb-16 pt-[120px] text-cream">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          background:
            "radial-gradient(55% 60% at 80% 10%, rgba(197,164,119,0.16) 0%, transparent 65%), radial-gradient(45% 45% at 5% 100%, rgba(150,124,92,0.55) 0%, transparent 70%)",
        }}
      />
      <div className="container-edge relative z-10 grid gap-10 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7">
          <motion.p
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: botanicalEase }}
            className="eyebrow flex items-center gap-3 text-cream/45"
          >
            <span className="text-sage">404</span>
            <span aria-hidden="true" className="h-px w-7 bg-cream/25" />
            Off the garden path
          </motion.p>
          <h1 className="serif-display mt-5 text-[clamp(3rem,8vw,6.5rem)] leading-[0.92] text-cream">
            Nothing grows
            <br />
            <span className="italic-accent text-sage">here.</span>
          </h1>
          <p className="mt-5 max-w-[42ch] text-[13px] leading-relaxed text-cream/55">
            The page you were looking for has not been planted. Let us guide you back to something
            living instead.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-6">
            <CtaButton to="/" variant="cream">
              Return home
            </CtaButton>
            <TextLink to="/products" light>
              Explore the plants
            </TextLink>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="relative mx-auto flex aspect-square w-full max-w-[360px] items-center justify-center rounded-full border border-cream/12">
            <span className="absolute inset-8 rounded-full border border-cream/[0.07]" />
            <span className="absolute inset-16 rounded-full border border-cream/[0.05]" />
            <LeafMark className="leaf-sway h-24 w-24 text-sage/60" />
            <span className="absolute bottom-6 text-[7.5px] uppercase tracking-[0.24em] text-cream/30">
              Living form · 04
            </span>
          </div>

          <nav aria-label="Helpful pages" className="mt-8">
            <p className="eyebrow mb-3 text-[8px] text-cream/35">Find your way</p>
            <ul className="border-t border-cream/12">
              {routes.map((route, index) => (
                <li key={route.to}>
                  <Link
                    to={route.to}
                    className="group flex items-center justify-between gap-4 border-b border-cream/12 py-3 text-cream/70 transition-colors hover:text-cream"
                  >
                    <span className="flex items-center gap-2.5">
                      <LeafIcon className="h-3.5 w-3.5 text-sage/60" />
                      <span className="font-serif text-lg">{route.label}</span>
                    </span>
                    <span className="text-[8px] tracking-[0.2em] text-cream/30">0{index + 1}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </section>
    </>
  );
}
