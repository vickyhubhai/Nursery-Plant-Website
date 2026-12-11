import { useEffect } from "react";

/**
 * Injects a JSON-LD structured-data block into <head> and removes it on unmount,
 * so page-level schema (e.g. FAQPage) always matches the content actually rendered.
 */
export function JsonLd({ id, data }) {
  useEffect(() => {
    if (!data) return undefined;
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.dataset.verdantSchema = id;
    script.textContent = JSON.stringify(data);
    document.head.appendChild(script);
    return () => {
      script.remove();
    };
  }, [id, data]);

  return null;
}
