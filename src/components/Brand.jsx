import { cn } from "@/utils/cn";

export function LeafMark({ className }) {
  return (
    <svg
      viewBox="0 0 44 44"
      role="img"
      aria-label="Verdant botanical mark"
      className={cn("h-9 w-9", className)}
      fill="none"
    >
      <circle cx="22" cy="22" r="20.6" stroke="currentColor" strokeOpacity="0.28" strokeWidth="0.9" />
      <path
        d="M22 37V20.5C22 12.6 27.9 6.8 37 6.1c-.8 10.8-6.5 17.1-15 17.8"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <path
        d="M22 27.8c-6.8 0-11.8-4.2-12.8-11.4 7.4.6 11.8 4.4 12.8 11.4Z"
        fill="currentColor"
        fillOpacity="0.26"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <path d="M22 29c1.8-3.4 4.2-6 7-8" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
    </svg>
  );
}

export function Brand({ light = false, compact = false, className }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LeafMark
        className={cn(
          "shrink-0 transition-colors duration-500",
          light ? "text-cream" : "text-forest",
          compact ? "h-7 w-7" : "h-9 w-9"
        )}
      />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-sans font-semibold uppercase leading-none",
            compact ? "text-[13px] tracking-[0.24em]" : "text-[15px] tracking-[0.27em]",
            light ? "text-cream" : "text-forest"
          )}
        >
          Verdant
        </span>
        {!compact && (
          <span
            className={cn(
              "mt-1.5 text-[7.5px] font-medium uppercase tracking-[0.32em]",
              light ? "text-cream/55" : "text-forest/55"
            )}
          >
            Botanical Atelier
          </span>
        )}
      </span>
    </span>
  );
}
