import { useEffect } from "react";

const SITE_ORIGIN = "https://nursery-plant.netlify.app";
const DEFAULT_IMAGE = `${SITE_ORIGIN}/images/hero-interior.webp`;

function upsertMeta(selector, attrName, attrVal, content) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrVal);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

/**
 * Updates document title, meta description, canonical URL, Open Graph tags,
 * Twitter Card tags, and robots indexing directives per route.
 */
export function PageMeta({
  title,
  description,
  path = "/",
  image = "/images/hero-interior.webp",
  type = "website",
  noIndex = false,
}) {
  useEffect(() => {
    const cleanPath = path.startsWith("/") ? path : `/${path}`;
    const canonicalUrl = `${SITE_ORIGIN}${cleanPath === "/" ? "/" : cleanPath}`;
    const resolvedImage = image.startsWith("http") ? image : `${SITE_ORIGIN}${image}`;
    const resolvedTitle = title || "Verdant — Luxury Botanical Atelier";
    const resolvedDescription =
      description ||
      "Verdant is a botanical nursery and lifestyle atelier — thoughtfully curated plants, botanical styling, and honest plant care guidance.";

    document.title = resolvedTitle;

    upsertMeta('meta[name="description"]', "name", "description", resolvedDescription);
    upsertMeta(
      'meta[name="robots"]',
      "name",
      "robots",
      noIndex ? "noindex, nofollow" : "index, follow"
    );

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", canonicalUrl);

    upsertMeta('meta[property="og:type"]', "property", "og:type", type);
    upsertMeta('meta[property="og:url"]', "property", "og:url", canonicalUrl);
    upsertMeta('meta[property="og:title"]', "property", "og:title", resolvedTitle);
    upsertMeta('meta[property="og:description"]', "property", "og:description", resolvedDescription);
    upsertMeta('meta[property="og:image"]', "property", "og:image", resolvedImage || DEFAULT_IMAGE);

    upsertMeta('meta[name="twitter:title"]', "name", "twitter:title", resolvedTitle);
    upsertMeta(
      'meta[name="twitter:description"]',
      "name",
      "twitter:description",
      resolvedDescription
    );
  }, [title, description, path, image, type, noIndex]);

  return null;
}
