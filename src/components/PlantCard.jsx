import { Link } from "react-router-dom";
import { ArrowUpRight, DropIcon, SunIcon } from "./Icons";
import { SmartImage } from "./SmartImage";

export function PlantCard({ plant, index, priority = false, compact = false }) {
  return (
    <Link
      to={`/products/${plant.slug}`}
      className="group block rounded-sm"
      aria-label={`View ${plant.name} details`}
    >
      <div className="card-sheen relative overflow-hidden rounded-[3px] bg-sage-soft">
        <SmartImage
          src={plant.image}
          alt={plant.alt}
          priority={priority}
          className={compact ? "aspect-[4/5] w-full" : "aspect-[4/5] w-full"}
          imgClassName="transition-transform duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-forest/45 via-transparent to-transparent opacity-65 transition-opacity duration-700 group-hover:opacity-85"
        />
        <span className="absolute left-3.5 top-3.5 rounded-full border border-cream/35 bg-forest/25 px-2.5 py-1 text-[8px] font-semibold uppercase tracking-[0.14em] text-cream backdrop-blur-md">
          {plant.categoryLabel}
        </span>
        <span className="absolute right-3.5 top-3.5 flex h-9 w-9 translate-y-1 items-center justify-center rounded-full bg-ivory/95 text-forest opacity-0 shadow-sm transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:opacity-100">
          <ArrowUpRight className="h-4 w-4" />
        </span>
        <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3 text-cream">
          <span className="font-serif text-[12px] italic text-cream/90">{plant.latin}</span>
          <span className="text-[8px] font-medium uppercase tracking-[0.2em] text-cream/70">
            {String(index + 1).padStart(2, "0")}
          </span>
        </div>
      </div>

      <div className="pt-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-serif text-[1.5rem] leading-none text-forest transition-colors duration-300 group-hover:text-botanical">
            {plant.name}
          </h3>
          <span className="mt-1 inline-flex shrink-0 items-center gap-1 text-[8px] font-semibold uppercase tracking-[0.13em] text-forest/40">
            Details <ArrowUpRight className="h-3 w-3" />
          </span>
        </div>
        <p className="mt-2.5 max-w-[34ch] text-[12.5px] leading-relaxed text-forest/58">{plant.blurb}</p>
        <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-forest/10 pt-3 text-forest/55">
          <span className="flex items-center gap-1.5 text-[9px] font-medium uppercase tracking-[0.08em]">
            <SunIcon className="h-3.5 w-3.5 text-botanical/75" />
            {plant.light}
          </span>
          <span className="flex items-center gap-1.5 text-[9px] font-medium uppercase tracking-[0.08em]">
            <DropIcon className="h-3.5 w-3.5 text-botanical/75" />
            {plant.water}
          </span>
        </div>
      </div>
    </Link>
  );
}
