import { CtaButton } from "@/components/Button";
import { PageIntro } from "@/components/PageIntro";
import { PageMeta } from "@/components/PageMeta";

export default function TermsPage() {
  return (
    <>
      <PageMeta
        title="Terms & Conditions — Verdant Botanical Atelier"
        description="Terms governing the informational use of Verdant's botanical catalog, care guides, and inquiry services."
        path="/terms"
      />

      <PageIntro
        eyebrow="Legal & transparency"
        index="10"
        crumbs={[{ label: "Home", to: "/" }, { label: "Terms & Conditions" }]}
        title={[<>Terms &amp;</>, <><span className="italic-accent text-botanical">Conditions.</span></>]}
        description="Guidelines for using Verdant's informational plant catalog, educational care articles, and studio inquiry channels."
        meta={["Informational site", "Non-commercial", "Care guidance"]}
      />

      <section className="bg-ivory pb-20 pt-8">
        <div className="container-edge max-w-3xl space-y-8 text-[13.5px] leading-[1.85] text-forest/75">
          <div>
            <h2 className="font-serif text-2xl text-forest">1. Informational Purpose Only</h2>
            <p className="mt-2">
              This website serves as an introduction to Verdant, showcasing botanical species, nursery services, photography, and general plant care information. Listing a plant or service does not constitute an online offer for instant purchase or binding availability.
            </p>
          </div>
          <div>
            <h2 className="font-serif text-2xl text-forest">2. Botanical Care Guidance</h2>
            <p className="mt-2">
              Light, watering, humidity, and soil notes are general horticultural guidance tailored to typical indoor conditions. Because living plants respond to local climate, pot drainage, and seasonal shifts, outcomes vary by environment.
            </p>
          </div>
          <div>
            <h2 className="font-serif text-2xl text-forest">3. Intellectual Property & Photography</h2>
            <p className="mt-2">
              Verdant branding, editorial copy, and curated layouts belong to the Verdant project. Botanical photographs are credited to their respective contributors where indicated in captions and details.
            </p>
          </div>
          <div className="pt-4">
            <CtaButton to="/products" variant="outline">Explore Plants</CtaButton>
          </div>
        </div>
      </section>
    </>
  );
}
