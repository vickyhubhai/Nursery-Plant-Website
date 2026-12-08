import { motion, useInView, useReducedMotion } from "framer-motion";
import { useRef } from "react";
import { cn } from "@/utils/cn";

export const botanicalEase = [0.22, 1, 0.36, 1];

export function Reveal({
  children,
  delay = 0,
  y = 26,
  duration = 0.9,
  once = true,
  className,
  ...rest
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, margin: "-70px 0px -70px 0px" }}
      transition={{ duration, delay, ease: botanicalEase }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/** Headline lines are revealed behind an overflow mask, staggered line by line. */
export function MaskedLines({
  lines,
  className,
  lineClassName,
  delay = 0.05,
  as = "h2",
  id,
}) {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const visible = reduce || inView;
  const Tag = as;
  return (
    <Tag className={className} id={id} ref={ref}>
      {lines.map((line, index) => (
        <span key={index} className="block overflow-hidden pb-[0.08em]">
          <motion.span
            className={cn("block", lineClassName)}
            initial={{ y: "115%", opacity: 0 }}
            animate={visible ? { y: 0, opacity: 1 } : { y: "115%", opacity: 0 }}
            transition={{
              duration: 0.82,
              delay: visible ? delay + index * 0.075 : 0,
              ease: botanicalEase,
            }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

export function SectionTag({ index, children, light = false, className }) {
  return (
    <Reveal
      y={12}
      className={cn(
        "eyebrow flex items-center gap-3",
        light ? "text-cream/60" : "text-forest/60",
        className
      )}
    >
      <span className={cn(light ? "text-sage" : "text-botanical/70")}>{index}</span>
      <span aria-hidden="true" className={cn("h-px w-7", light ? "bg-cream/25" : "bg-forest/20")} />
      <span>{children}</span>
    </Reveal>
  );
}
