import { Contact } from "@/components/Contact";
import { PageMeta } from "@/components/PageMeta";

export default function ContactPage() {
  return (
    <>
      <PageMeta
        title="Contact Us — Verdant Botanical Atelier"
        description="Get in touch with Verdant for plant inquiries, indoor botanical consultations, or care questions."
        path="/contact"
      />
      <Contact />
    </>
  );
}
