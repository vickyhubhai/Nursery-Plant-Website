import { useState } from "react";
import { cn } from "@/utils/cn";
import { LeafIcon } from "./Icons";

/**
 * Every image sits in a filled container. If an asset ever fails,
 * a considered botanical fallback is shown instead of an empty box.
 */
export function SmartImage({
  src,
  alt,
  className,
  imgClassName,
  priority = false,
  sizes,
  onLoad,
  plain = false,
}) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  return (
    <div className={cn("relative isolate overflow-hidden bg-sage-soft/40", className)}>
      {!plain && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(120%_100%_at_20%_10%,#e8dfd2_0%,#b8a99a_52%,#a98a5f_100%)]"
        />
      )}
      {!failed ? (
        <img
          src={src}
          alt={alt}
          sizes={sizes}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          onLoad={() => {
            setLoaded(true);
            onLoad?.();
          }}
          onError={() => setFailed(true)}
          className={cn(
            "relative h-full w-full object-cover transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
            loaded ? "opacity-100" : "opacity-0",
            imgClassName
          )}
        />
      ) : (
        <div className="relative flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center text-forest/70">
          <LeafIcon className="h-7 w-7" />
          <span className="max-w-[16ch] font-serif text-sm italic leading-snug">
            This botanical image could not be loaded.
          </span>
        </div>
      )}
    </div>
  );
}
