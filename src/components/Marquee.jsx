import { LeafIcon } from "./Icons";

const phrases = [
  "Thoughtfully grown",
  "Naturally beautiful",
  "Considered greenery",
  "Rooted in care",
  "Living sculpture",
  "Quietly wild",
];

export function Marquee() {
  const row = [...phrases, ...phrases];
  return (
    <div className="relative overflow-hidden border-y border-forest bg-forest py-4 text-cream sm:py-5">
      <div className="marquee-track items-center" aria-hidden="true">
        {[0, 1].map((group) => (
          <div key={group} className="flex shrink-0 items-center">
            {row.map((phrase, index) => (
              <span key={`${group}-${index}`} className="flex items-center">
                <span className="whitespace-nowrap px-6 font-serif text-[1.2rem] italic tracking-[0.01em] text-cream/80 sm:px-9 sm:text-[1.45rem]">
                  {phrase}
                </span>
                <LeafIcon className="h-3.5 w-3.5 shrink-0 text-sage/60" />
              </span>
            ))}
          </div>
        ))}
      </div>
      <p className="sr-only">
        Thoughtfully grown, naturally beautiful, considered greenery, rooted in care.
      </p>
    </div>
  );
}
