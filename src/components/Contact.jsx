import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import { ApiError, fetchProductBySlug, submitContactInquiry } from "@/services/api";
import { cn } from "@/utils/cn";
import { CtaButton, TextLink } from "./Button";
import { ArrowUpRight, CheckIcon, InstagramIcon, LeafIcon, MailIcon, PhoneIcon, PinterestIcon } from "./Icons";
import { MaskedLines, Reveal, botanicalEase } from "./Motion";
import { SmartImage } from "./SmartImage";

const initialValues = { name: "", email: "", phone: "", subject: "", message: "" };

function validateField(field, value) {
  const trimmed = value.trim();
  if (field === "name") {
    if (!trimmed) return "Please share your name.";
    if (trimmed.length < 2) return "Please use at least two characters.";
  }
  if (field === "email") {
    if (!trimmed) return "Please add an email address.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) return "Please enter a valid email address.";
  }
  if (field === "phone" && trimmed) {
    if (!/^[+\d\s().-]{7,30}$/.test(trimmed)) return "Please enter a valid phone number, or leave it blank.";
  }
  if (field === "subject") {
    if (!trimmed) return "Please add a short subject.";
    if (trimmed.length < 3) return "A few more characters, please.";
  }
  if (field === "message") {
    if (!trimmed) return "Please write a short message.";
    if (trimmed.length < 15) return "A little more detail will help us respond well.";
  }
}

export function Contact() {
  const { settings } = useSiteSettings();
  const STUDIO_EMAIL = settings.contact_email || "thegreatlordvicky185@gmail.com";
  const STUDIO_PHONE = settings.contact_phone || "";
  const [searchParams] = useSearchParams();
  const plantSlug = searchParams.get("plant");
  const [plant, setPlant] = useState(null);
  const [honeypot, setHoneypot] = useState("");

  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle");
  const [submitError, setSubmitError] = useState("");
  const [submittedNote, setSubmittedNote] = useState(null);
  const [copyNote, setCopyNote] = useState("");
  const abortRef = useRef(null);

  useEffect(() => {
    if (!plantSlug) {
      setPlant(null);
      return;
    }

    const controller = new AbortController();

    fetchProductBySlug(plantSlug, { signal: controller.signal })
      .then((loaded) => {
        if (loaded) setPlant(loaded);
      })
      .catch(() => {
        if (!controller.signal.aborted) setPlant(null);
      });

    return () => controller.abort();
  }, [plantSlug]);

  useEffect(() => {
    if (!plant) return;
    setValues((current) => ({
      ...current,
      subject: `Plant enquiry — ${plant.name}`,
      message:
        current.message ||
        `Hello Verdant,\n\nI would like to know more about the ${plant.name} — its availability and what it might need to thrive.\n\nThank you.`,
    }));
    setStatus("idle");
    setSubmitError("");
  }, [plant]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const update = (field, value) => {
    setValues((current) => ({ ...current, [field]: value }));
    if (errors[field]) {
      setErrors((current) => ({ ...current, [field]: validateField(field, value) }));
    }
    if (status !== "idle") setStatus("idle");
    if (submitError) setSubmitError("");
  };

  const onBlur = (field) => {
    const message = validateField(field, values[field]);
    setErrors((current) => ({ ...current, [field]: message }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    Object.keys(values).forEach((field) => {
      const message = validateField(field, values[field]);
      if (message) nextErrors[field] = message;
    });
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setStatus("error");
      const first = Object.keys(nextErrors)[0];
      document.getElementById(`contact-${first}`)?.focus();
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const payload = {
      name: values.name.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
      subject: values.subject.trim(),
      message: values.message.trim(),
      plantSlug: plant?.slug || plantSlug || null,
      website: honeypot,
    };

    setStatus("sending");
    setSubmitError("");
    setCopyNote("");

    try {
      const result = await submitContactInquiry(payload, { signal: controller.signal });
      setSubmittedNote({
        ...payload,
        id: result?.data?.id ?? null,
        createdAt: result?.data?.createdAt ?? null,
      });
      setValues(initialValues);
      setErrors({});
      setStatus("valid");
    } catch (err) {
      if (err?.name === "AbortError") return;

      if (err instanceof ApiError && err.status === 422 && err.errors) {
        setErrors(err.errors);
        setStatus("error");
        const first = Object.keys(err.errors)[0];
        if (first) document.getElementById(`contact-${first}`)?.focus();
        return;
      }

      setSubmitError(
        err?.message || "Unable to send your enquiry right now. Please try again or email the studio directly."
      );
      setStatus("submitError");
    }
  };

  const copyMessage = async () => {
    const source = submittedNote || values;
    const note = `${source.subject}\n\n${source.message}\n\n— ${source.name} (${source.email})`;
    try {
      await navigator.clipboard.writeText(note);
      setCopyNote("Message copied to your clipboard.");
    } catch {
      setCopyNote(`Please copy the studio email address: ${STUDIO_EMAIL}`);
    }
  };

  return (
    <section
      id="main"
      aria-labelledby="contact-heading"
      className="relative overflow-hidden bg-cream pb-20 pt-[104px] sm:pb-24 sm:pt-[124px] lg:pb-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 bottom-10 h-[440px] w-[440px] rounded-full bg-sage/25 blur-3xl"
      />
      <div className="container-edge relative z-10 grid gap-12 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-5">
          <nav aria-label="Breadcrumb" className="mb-8">
            <ol className="flex items-center gap-2 text-[9px] font-medium uppercase tracking-[0.16em] text-forest/40">
              <li>
                <Link to="/" className="transition-colors hover:text-forest">
                  Home
                </Link>
              </li>
              <li aria-hidden="true" className="text-forest/25">/</li>
              <li aria-current="page" className="text-forest/70">Contact</li>
            </ol>
          </nav>

          <Reveal y={10} className="eyebrow mb-5 flex items-center gap-3 text-forest/55">
            <span className="text-botanical/70">07</span>
            <span aria-hidden="true" className="h-px w-7 bg-forest/20" />
            <span>Contact</span>
          </Reveal>

          <MaskedLines
            as="h1"
            id="contact-heading"
            className="serif-display section-display text-forest"
            lines={[
              <>Let&rsquo;s grow</>,
              <>
                something <span className="italic-accent text-botanical">together.</span>
              </>,
            ]}
          />
          <Reveal delay={0.15} className="mt-5 max-w-[380px]">
            <p className="body-copy">
              Tell us about your space, a plant that needs a little help, or the feeling you want a
              room to hold. We read every note and reply from the studio.
            </p>
          </Reveal>

          <Reveal delay={0.2} className="mt-8 border-t border-forest/15">
            <a
              href={`mailto:${STUDIO_EMAIL}`}
              className="group flex items-center justify-between gap-4 border-b border-forest/15 py-4"
            >
              <span>
                <span className="eyebrow block text-[8px] text-forest/40">Studio inbox</span>
                <span className="mt-1 block font-serif text-xl text-forest transition-colors duration-300 group-hover:text-botanical sm:text-[1.4rem]">
                  {STUDIO_EMAIL}
                </span>
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-forest/20 text-forest transition-colors duration-300 group-hover:border-botanical group-hover:bg-botanical group-hover:text-cream">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </a>
            <div className="flex items-start gap-4 border-b border-forest/15 py-4">
              <MailIcon className="mt-0.5 h-4 w-4 shrink-0 text-botanical" />
              <div>
                <span className="eyebrow block text-[8px] text-forest/40">How it works</span>
                <p className="mt-1 text-[11.5px] leading-relaxed text-forest/60">
                  Consultations and care conversations are arranged by email, in person or online.
                  No automated bots, no invented availability — a real conversation.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between gap-4 py-4">
              <div>
                <span className="eyebrow block text-[8px] text-forest/40">Elsewhere</span>
                <div className="mt-2 flex items-center gap-2.5">
                  {[
                    { label: "Instagram", Icon: InstagramIcon, href: settings.instagram_url || "https://www.instagram.com/itsvicky.root" },
                    { label: "Pinterest", Icon: PinterestIcon, href: settings.pinterest_url || "https://www.pinterest.com/" },
                  ].map(({ label, Icon, href }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noreferrer noopener"
                      aria-label={`${label} (opens in a new tab)`}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-forest/18 text-forest/55 transition-all duration-400 hover:-translate-y-0.5 hover:border-botanical hover:text-botanical"
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  ))}
                  {STUDIO_PHONE && (
                    <a
                      href={`tel:${STUDIO_PHONE}`}
                      aria-label={`Call ${STUDIO_PHONE}`}
                      className="inline-flex h-9 items-center gap-2 rounded-full border border-forest/18 px-3 text-[10px] font-medium text-forest/70 transition-colors hover:border-botanical hover:text-botanical"
                    >
                      <PhoneIcon className="h-3.5 w-3.5" />
                      {STUDIO_PHONE}
                    </a>
                  )}
                </div>
              </div>
              <TextLink to="/faqs" className="hidden sm:inline-flex">
                Read the FAQs
              </TextLink>
            </div>
          </Reveal>

          <Reveal delay={0.28} className="relative mt-6 hidden overflow-hidden rounded-sm sm:block">
            <SmartImage
              src="/images/leaf-shadow.webp"
              alt="Soft shadows of monstera leaves falling across a warm white wall"
              className="aspect-[16/8] w-full"
              sizes="(min-width: 1024px) 38vw, 92vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-forest/65 via-transparent to-transparent" />
            <p className="absolute bottom-4 left-4 right-4 font-serif text-lg italic text-cream">
              A little patience. The right light. Something living.
            </p>
          </Reveal>
        </div>

        <div className="lg:col-span-7">
          <Reveal delay={0.1} className="glass-surface relative rounded-sm p-5 sm:p-8">
            <div className="flex items-start justify-between gap-5 border-b border-forest/12 pb-4">
              <div>
                <span className="eyebrow text-[8px] text-botanical/65">The studio form</span>
                <h2 className="mt-1.5 font-serif text-2xl leading-none text-forest sm:text-[1.8rem]">
                  Write to us
                </h2>
              </div>
              <LeafIcon className="h-6 w-6 text-botanical/50" />
            </div>

            <AnimatePresence>
              {plant && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <p className="mt-4 flex items-center gap-2 rounded-sm bg-sage/25 px-3 py-2 text-[10px] font-medium text-forest/70">
                    <LeafIcon className="h-3.5 w-3.5 shrink-0 text-botanical" />
                    <span>
                      Your note is about the <strong className="font-semibold">{plant.name}</strong> —{" "}
                      <Link to={`/products/${plant.slug}`} className="underline underline-offset-2">
                        review the plant
                      </Link>
                    </span>
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleSubmit} noValidate aria-busy={status === "sending"} className="mt-5 space-y-4">
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(event) => setHoneypot(event.target.value)}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  { name: "name", label: "Your name", type: "text", placeholder: "e.g. Aria Mehta", autoComplete: "name" },
                  { name: "email", label: "Email address", type: "email", placeholder: "you@example.com", autoComplete: "email" },
                ].map((field) => (
                  <div key={field.name}>
                    <label
                      htmlFor={`contact-${field.name}`}
                      className="mb-1 block text-[8.5px] font-semibold uppercase tracking-[0.16em] text-forest/50"
                    >
                      {field.label} <span className="text-botanical">*</span>
                    </label>
                    <input
                      id={`contact-${field.name}`}
                      name={field.name}
                      type={field.type}
                      autoComplete={field.autoComplete}
                      value={values[field.name]}
                      onChange={(event) => update(field.name, event.target.value)}
                      onBlur={() => onBlur(field.name)}
                      placeholder={field.placeholder}
                      aria-required="true"
                      aria-invalid={Boolean(errors[field.name])}
                      aria-describedby={errors[field.name] ? `error-${field.name}` : undefined}
                      className={cn(
                        "h-11 w-full border-b bg-transparent text-[13px] text-forest outline-none transition-colors duration-300 placeholder:text-[11.5px] placeholder:text-forest/28 focus:border-botanical",
                        errors[field.name] ? "border-earth" : "border-forest/20"
                      )}
                    />
                    {errors[field.name] && (
                      <p id={`error-${field.name}`} className="mt-1 text-[10px] text-earth" role="alert">
                        {errors[field.name]}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-phone"
                    className="mb-1 block text-[8.5px] font-semibold uppercase tracking-[0.16em] text-forest/50"
                  >
                    Phone <span className="text-forest/35">(optional)</span>
                  </label>
                  <input
                    id="contact-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    value={values.phone}
                    onChange={(event) => update("phone", event.target.value)}
                    onBlur={() => onBlur("phone")}
                    placeholder="+91 98000 00000"
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={errors.phone ? "error-phone" : undefined}
                    className={cn(
                      "h-11 w-full border-b bg-transparent text-[13px] text-forest outline-none transition-colors duration-300 placeholder:text-[11.5px] placeholder:text-forest/28 focus:border-botanical",
                      errors.phone ? "border-earth" : "border-forest/20"
                    )}
                  />
                  {errors.phone && (
                    <p id="error-phone" className="mt-1 text-[10px] text-earth" role="alert">
                      {errors.phone}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="mb-1 block text-[8.5px] font-semibold uppercase tracking-[0.16em] text-forest/50"
                  >
                    Subject <span className="text-botanical">*</span>
                  </label>
                  <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    value={values.subject}
                    onChange={(event) => update("subject", event.target.value)}
                    onBlur={() => onBlur("subject")}
                    placeholder="A plant, a space, an idea…"
                    aria-required="true"
                    aria-invalid={Boolean(errors.subject)}
                    aria-describedby={errors.subject ? "error-subject" : undefined}
                    className={cn(
                      "h-11 w-full border-b bg-transparent text-[13px] text-forest outline-none transition-colors duration-300 placeholder:text-[11.5px] placeholder:text-forest/28 focus:border-botanical",
                      errors.subject ? "border-earth" : "border-forest/20"
                    )}
                  />
                  {errors.subject && (
                    <p id="error-subject" className="mt-1 text-[10px] text-earth" role="alert">
                      {errors.subject}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-1 flex items-center justify-between gap-3 text-[8.5px] font-semibold uppercase tracking-[0.16em] text-forest/50"
                >
                  <span>
                    Your message <span className="text-botanical">*</span>
                  </span>
                  <span className="normal-case tracking-normal text-forest/30">
                    {values.message.trim().length}/600
                  </span>
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={4}
                  maxLength={600}
                  value={values.message}
                  onChange={(event) => update("message", event.target.value)}
                  onBlur={() => onBlur("message")}
                  placeholder="Tell us a little about the space, the light, or the plant you have in mind…"
                  aria-required="true"
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? "error-message" : undefined}
                  className={cn(
                    "w-full resize-none border-b bg-transparent py-2 text-[13px] leading-relaxed text-forest outline-none transition-colors duration-300 placeholder:text-[11.5px] placeholder:text-forest/28 focus:border-botanical",
                    errors.message ? "border-earth" : "border-forest/20"
                  )}
                />
                {errors.message && (
                  <p id="error-message" className="mt-1 text-[10px] text-earth" role="alert">
                    {errors.message}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
                <CtaButton
                  type="submit"
                  variant="forest"
                  className="w-full sm:w-auto"
                  disabled={status === "sending"}
                >
                  {status === "sending" ? "Sending…" : "Send enquiry"}
                </CtaButton>
                <p className="max-w-[28ch] text-[9px] leading-relaxed text-forest/38">
                  Your note is saved directly to the studio inbox. We read every message and reply
                  by email.
                </p>
              </div>

              <p className="sr-only" role="status" aria-live="polite">
                {status === "error"
                  ? "Please check the highlighted fields."
                  : status === "sending"
                    ? "Sending your message to the studio."
                    : status === "valid"
                      ? "Your enquiry has been received by the studio."
                      : status === "submitError"
                        ? submitError
                        : ""}
              </p>

              <AnimatePresence>
                {status === "submitError" && submitError && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.4, ease: botanicalEase }}
                    className="overflow-hidden"
                  >
                    <div role="alert" className="mt-1 border border-earth/35 bg-earth/10 p-4">
                      <p className="text-[11.5px] font-semibold text-earth">
                        Your note could not be delivered.
                      </p>
                      <p className="mt-1 text-[10.5px] leading-relaxed text-forest/65">
                        {submitError} You can also email us directly at{" "}
                        <a className="underline decoration-earth/40 underline-offset-2" href={`mailto:${STUDIO_EMAIL}`}>
                          {STUDIO_EMAIL}
                        </a>
                        .
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence>
                {status === "valid" && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.4, ease: botanicalEase }}
                    className="overflow-hidden"
                  >
                    <div className="mt-1 flex items-start gap-3 border border-botanical/25 bg-sage/20 p-4">
                      <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-botanical" />
                      <div>
                        <p className="text-[11.5px] font-semibold text-forest">
                          Your note has been received by the studio.
                        </p>
                        <p className="mt-1 text-[10.5px] leading-relaxed text-forest/60">
                          {submittedNote?.id
                            ? `Reference #${String(submittedNote.id).padStart(4, "0")} — `
                            : ""}
                          Thank you for writing. We will review your enquiry and reply to{" "}
                          <span className="font-medium text-forest">{submittedNote?.email}</span>{" "}
                          shortly, or you can reach us at{" "}
                          <a className="underline decoration-botanical/40 underline-offset-2" href={`mailto:${STUDIO_EMAIL}`}>
                            {STUDIO_EMAIL}
                          </a>
                          .
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            onClick={copyMessage}
                            className="text-[9px] font-semibold uppercase tracking-[0.14em] text-botanical underline underline-offset-4"
                          >
                            Copy my message
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setStatus("idle");
                              setSubmittedNote(null);
                              setCopyNote("");
                            }}
                            className="text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/45 underline underline-offset-4"
                          >
                            Write another
                          </button>
                        </div>
                        {copyNote && (
                          <p className="mt-1.5 text-[10px] text-forest/55" role="status">
                            {copyNote}
                          </p>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
