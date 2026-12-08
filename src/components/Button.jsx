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
    shell: "bg-transparent text-forest border-forest/20 hover:border-forest hover:bg-forest hover:text-cream",
    arrow: "bg-forest/8 text-forest group-hover:bg-sage group-hover:text-forest",
  },
  "outline-light": {
    shell:
      "bg-transparent text-cream border-cream/25 hover:border-cream hover:bg-cream hover:text-forest",
    arrow: "bg-cream/10 text-cream group-hover:bg-forest group-hover:text-cream",
  },
};

export function CtaButton({
  children,
  href,
  to,
  onClick,
  variant = "forest",
  className,
  type = "button",
  disabled,
  ariaLabel,
}) {
  const styles = variants[variant];
  const inner = (
    <>
      <span className="pl-1.5 text-[10.5px] font-semibold uppercase leading-none tracking-[0.17em]">
        {children}
      </span>
      <span
        className={cn(
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
          styles.arrow
        )}
        aria-hidden="true"
      >
        <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </span>
    </>
  );

  const classes = cn(
    "group inline-flex items-center justify-between gap-5 rounded-full border py-1.5 pl-4 pr-1.5 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:py-2 sm:pl-5",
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
