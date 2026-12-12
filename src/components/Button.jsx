import { Link } from "react-router-dom";
import { cn } from "@/utils/cn";
import { ArrowUpRight } from "./Icons";

const variants = {
  forest: {
    shell: "bg-forest text-cream border-forest hover:bg-botanical",
    arrow: "bg-cream/12 text-cream group-hover:bg-sage group-hover:text-forest",
  },
  cream: {
    shell: "bg-cream text-forest border-cream hover:bg-white",
    arrow: "bg-forest text-cream group-hover:bg-forest/90",
  },
  outline: {
    shell:
      "bg-white/12 text-forest border-forest/20 backdrop-blur-md hover:border-forest hover:bg-forest hover:text-cream",
    arrow: "bg-forest/8 text-forest group-hover:bg-sage group-hover:text-forest",
  },
  "outline-light": {
    shell:
      "bg-white/10 text-cream border-cream/25 backdrop-blur-md hover:border-cream hover:bg-cream hover:text-forest",
    arrow: "bg-cream/10 text-cream group-hover:bg-forest group-hover:text-cream",
  },
};

export function CtaButton({
  children,
  href,
  to,
  onClick,
  variant = "forest",
  size = "default",
  className,
  type = "button",
  disabled,
  ariaLabel,
}) {
  const compact = size === "compact";
  const styles = variants[variant];
  const inner = (
    <>
      <span
        className={cn(
          "font-semibold uppercase leading-none",
          compact ? "pl-1 text-[8px] tracking-[0.14em]" : "pl-1.5 text-[10.5px] tracking-[0.17em]"
        )}
      >
        {children}
      </span>
      <span
        className={cn(
          "flex shrink-0 items-center justify-center rounded-full transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
          compact ? "h-6 w-6" : "h-8 w-8",
          styles.arrow
        )}
        aria-hidden="true"
      >
        <ArrowUpRight
          className={cn(
            "transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5",
            compact ? "h-[10px] w-[10px]" : "h-3.5 w-3.5"
          )}
        />
      </span>
    </>
  );

  const classes = cn(
    "glass-button group inline-flex items-center justify-between rounded-full border transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
    compact && "glass-button--compact",
    compact ? "gap-2.5 py-1 pl-3 pr-1" : "gap-5 py-1.5 pl-4 pr-1.5 sm:py-2 sm:pl-5",
    styles.shell,
    disabled && "pointer-events-none opacity-55",
    className
  );

  if (to) {
    return (
      <Link to={to} onClick={onClick} className={classes} aria-label={ariaLabel}>
        {inner}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} onClick={onClick} className={classes} aria-label={ariaLabel}>
        {inner}
      </a>
    );
  }

  return (
    <button type={type} onClick={onClick} disabled={disabled} className={classes} aria-label={ariaLabel}>
      {inner}
    </button>
  );
}

export function TextLink({ children, href, to, className, light = false, onClick }) {
  const classes = cn(
    "group inline-flex items-center gap-2.5 text-[10.5px] font-semibold uppercase tracking-[0.17em] transition-colors duration-300",
    light ? "text-cream/80 hover:text-cream" : "text-forest/75 hover:text-forest",
    className
  );
  const inner = (
    <>
      <span className="relative">
        {children}
        <span
          aria-hidden="true"
          className={cn(
            "absolute -bottom-1 left-0 h-px w-full origin-right scale-x-100 transition-transform duration-500 group-hover:origin-left",
            light ? "bg-cream/40" : "bg-forest/30"
          )}
        />
      </span>
      <ArrowUpRight className="link-arrow h-3.5 w-3.5" />
    </>
  );

  if (to) {
    return (
      <Link to={to} onClick={onClick} className={classes}>
        {inner}
      </Link>
    );
  }

  return (
    <a href={href ?? "#"} onClick={onClick} className={classes}>
      {inner}
    </a>
  );
}
