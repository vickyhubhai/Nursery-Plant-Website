import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { MinusIcon, PlusIcon } from "./Icons";
import { botanicalEase } from "./Motion";
import { cn } from "@/utils/cn";

export function FaqAccordion({ items, defaultOpen = 0, className, idPrefix = "faq" }) {
  const [open, setOpen] = useState(defaultOpen);
  const reduce = useReducedMotion();

  return (
    <div className={cn("border-t border-forest/15", className)}>
      {items.map((faq, index) => {
        const isOpen = open === index;
        return (
          <div
            key={faq.question}
            className={cn("border-b border-forest/15 transition-colors duration-500", isOpen && "bg-cream/70")}
          >
            <h3>
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : index)}
                aria-expanded={isOpen}
                aria-controls={`${idPrefix}-answer-${index}`}
                id={`${idPrefix}-question-${index}`}
                className="group flex w-full items-start gap-4 px-2 py-5 text-left sm:gap-6 sm:px-4 sm:py-6"
              >
                <span
                  className={cn(
                    "mt-1.5 w-6 shrink-0 font-serif text-[10px] italic tracking-wider transition-colors",
                    isOpen ? "text-botanical" : "text-forest/35"
                  )}
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span
                  className={cn(
                    "flex-1 font-serif text-[1.18rem] leading-snug transition-colors duration-300 sm:text-[1.4rem]",
                    isOpen ? "text-forest" : "text-forest/78 group-hover:text-forest"
                  )}
                >
                  {faq.question}
                </span>
                <span
                  className={cn(
                    "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-500",
                    isOpen
                      ? "border-forest bg-forest text-cream"
                      : "border-forest/20 text-forest/50 group-hover:border-forest/45"
                  )}
                  aria-hidden="true"
                >
                  {isOpen ? <MinusIcon className="h-3.5 w-3.5" /> : <PlusIcon className="h-3.5 w-3.5" />}
                </span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={`${idPrefix}-answer-${index}`}
                  role="region"
                  aria-labelledby={`${idPrefix}-question-${index}`}
                  initial={reduce ? false : { height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={reduce ? undefined : { height: 0, opacity: 0 }}
                  transition={{ duration: 0.5, ease: botanicalEase }}
                  className="overflow-hidden"
                >
                  <p className="max-w-[62ch] pb-6 pl-12 pr-8 text-[12.5px] leading-[1.8] text-forest/62 sm:pl-16 sm:text-[13px]">
                    {faq.answer}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
      {items.length === 0 && (
        <p className="py-12 text-center font-serif text-xl italic text-forest/45">
          No questions match that search.
        </p>
      )}
    </div>
  );
}
