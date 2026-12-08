import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { LeafMark } from "./Brand";

const BotanicalSculpture = lazy(() => import("./BotanicalSculpture"));

function hasWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

/**
 * The live 3D study is a progressive enhancement. A designed botanical
 * illustration stays in place for touch devices, reduced-motion users,
 * or machines without WebGL.
 */
export function BotanicalOrb() {
  const [enabled, setEnabled] = useState(false);
  const [inView, setInView] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const large = window.matchMedia("(min-width: 1024px)");
    const fine = window.matchMedia("(pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    const update = () => setEnabled(large.matches && fine.matches && !reduce.matches && hasWebGL());
    update();
    large.addEventListener("change", update);
    fine.addEventListener("change", update);
    reduce.addEventListener("change", update);
    return () => {
      large.removeEventListener("change", update);
      fine.removeEventListener("change", update);
      reduce.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.15,
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full overflow-hidden rounded-full"
      role="img"
      aria-label="An interactive three-dimensional botanical sculpture of layered leaves and a fine brass orbit"
    >
      <div className="absolute inset-0 bg-[radial-gradient(120%_120%_at_30%_20%,#faf8f3_0%,#f0e8db_55%,#e3d9ca_100%)]" />

      <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
        <span className="absolute h-[76%] w-[76%] rounded-full border border-forest/10" />
        <span className="absolute h-[56%] w-[56%] rounded-full border border-forest/[0.07]" />
        {!enabled && <LeafMark className="leaf-sway h-[52%] w-[52%] text-botanical/35" />}
      </div>

      {enabled && inView && (
        <div className="absolute inset-0 cursor-grab active:cursor-grabbing">
          <Suspense fallback={null}>
            <BotanicalSculpture />
          </Suspense>
        </div>
      )}

      <span className="absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap text-[7.5px] font-semibold uppercase tracking-[0.2em] text-forest/45">
        {enabled ? "Move to explore · 3D" : "Living form · study"}
      </span>
    </div>
  );
}
