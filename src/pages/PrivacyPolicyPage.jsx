import { CtaButton } from "@/components/Button";
import { PageIntro } from "@/components/PageIntro";
import { PageMeta } from "@/components/PageMeta";
import { useSiteSettings } from "@/context/SiteSettingsContext";

export default function PrivacyPolicyPage() {
  const { settings } = useSiteSettings();
  const email = settings.contact_email || "thegreatlordvicky185@gmail.com";

  return (
    <>
      <PageMeta
        title="Privacy Policy — Verdant Botanical Atelier"
        description="How Verdant collects, stores, and protects contact inquiries and newsletter subscriptions."
        path="/privacy-policy"
      />

      <PageIntro
        eyebrow="Legal & transparency"
        index="09"
        crumbs={[{ label: "Home", to: "/" }, { label: "Privacy Policy" }]}
        title={[<>Privacy</>, <><span className="italic-accent text-botanical">Policy.</span></>]}
        description="Verdant is an informational botanical nursery website. We collect only the details you voluntarily share when contacting us or subscribing to seasonal notes."
        meta={["No payment data", "No tracking sales", "Enquiry only"]}
      />

      <section className="bg-ivory pb-20 pt-8">
        <div className="container-edge max-w-3xl space-y-8 text-[13.5px] leading-[1.85] text-forest/75">
          <div>
            <h2 className="font-serif text-2xl text-forest">1. Information We Collect</h2>
            <p className="mt-2">
              When you submit an inquiry form, we store your name, email address, optional phone number, subject, message, and the related plant slug (if any) in our PostgreSQL database solely to respond to your request. When you subscribe to seasonal notes, we store your email address.
            </p>
          </div>
          <div>
            <h2 className="font-serif text-2xl text-forest">2. Informational Website Only</h2>
            <p className="mt-2">
              Verdant is strictly an informational botanical nursery website and does not process online orders or payments. We never request or store credit card or banking credentials on this website.
            </p>
          </div>
          <div>
            <h2 className="font-serif text-2xl text-forest">3. Security & Data Access</h2>
            <p className="mt-2">
              Inquiry and subscriber records are protected behind authenticated studio administration endpoints. We do not sell or rent visitor contact details to third parties.
            </p>
          </div>
          <div>
            <h2 className="font-serif text-2xl text-forest">4. Your Rights & Removal Requests</h2>
            <p className="mt-2">
              You may request correction or deletion of your inquiry or newsletter subscription at any time by writing to{" "}
              <a href={`mailto:${email}`} className="text-botanical underline underline-offset-4">
                {email}
              </a>.
            </p>
          </div>
          <div className="pt-4">
            <CtaButton to="/contact" variant="outline">Contact the Studio</CtaButton>
          </div>
        </div>
      </section>
    </>
  );
}
