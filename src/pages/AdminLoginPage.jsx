import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowUpRight, LeafIcon } from "@/components/Icons";
import { MaskedLines, Reveal } from "@/components/Motion";
import { PageMeta } from "@/components/PageMeta";
import { SmartImage } from "@/components/SmartImage";
import {
  adminLogin,
  adminVerify,
  clearStoredAdminToken,
  getStoredAdminToken,
  setStoredAdminToken,
} from "@/services/api";

export default function AdminLoginPage() {
  const navigate = useNavigate();

  const [checkingSession, setCheckingSession] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const existing = getStoredAdminToken();
    if (!existing) {
      setCheckingSession(false);
      return;
    }

    const controller = new AbortController();
    adminVerify(existing, { signal: controller.signal })
      .then((res) => {
        if (res?.authenticated) {
          navigate("/admin", { replace: true });
        } else {
          clearStoredAdminToken();
          setCheckingSession(false);
        }
      })
      .catch(() => {
        clearStoredAdminToken();
        if (!controller.signal.aborted) {
          setCheckingSession(false);
        }
      });

    return () => controller.abort();
  }, [navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError("Please enter both your studio email and password.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const session = await adminLogin({
        email: trimmedEmail,
        password,
        remember,
      });

      if (!session?.token) {
        throw new Error("No session token was returned by the server.");
      }

      setStoredAdminToken(session.token, remember);
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(err?.message || "Unable to sign in right now. Please check your credentials.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageMeta title="Admin Login — Verdant Studio" path="/admin/login" noIndex />
      <section
      aria-labelledby="admin-login-heading"
      className="glass-subtle-bg relative min-h-[90svh] overflow-hidden pb-20 pt-[108px] sm:pt-[128px]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 top-24 h-[420px] w-[420px] rounded-full bg-sage/20 blur-3xl"
      />

      <div className="container-edge relative z-10">
        <nav aria-label="Breadcrumb" className="mb-8">
          <ol className="flex items-center gap-2 text-[9px] font-medium uppercase tracking-[0.16em] text-forest/40">
            <li>
              <Link to="/" className="transition-colors hover:text-forest">
                Home
              </Link>
            </li>
            <li aria-hidden="true" className="text-forest/25">/</li>
            <li aria-current="page" className="text-forest/70">Admin Login</li>
          </ol>
        </nav>

        <div className="glass-panel--light grid overflow-hidden shadow-[0_32px_90px_-55px_rgba(36,35,33,0.75)] lg:grid-cols-12">
          {/* Editorial visual side */}
          <div className="relative flex flex-col justify-between bg-forest p-7 text-cream sm:p-10 lg:col-span-5">
            <div className="relative z-10">
              <div className="flex items-center gap-3 text-[9px] font-semibold uppercase tracking-[0.2em] text-sage">
                <LeafIcon className="h-4 w-4" />
                <span>Verdant Studio Console</span>
              </div>

              <MaskedLines
                as="h1"
                id="admin-login-heading"
                className="serif-display mt-5 text-[clamp(2.2rem,4vw,3.3rem)] text-cream"
                lines={[
                  <>Curate the</>,
                  <>
                    living <span className="italic-accent text-sage">atelier.</span>
                  </>,
                ]}
              />

              <p className="mt-4 max-w-[34ch] text-[12.5px] leading-relaxed text-cream/65">
                Sign in to manage the botanical collection, curate gallery frames, track studio
                enquiries, and monitor live PostgreSQL analytics.
              </p>
            </div>

            <div className="relative mt-8 overflow-hidden rounded-sm border border-cream/15">
              <SmartImage
                src="/images/hero-interior.webp"
                alt="Sunlit luxury interior with curated botanical specimens"
                className="aspect-[16/10] w-full"
                sizes="(min-width: 1024px) 36vw, 90vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest/85 via-forest/20 to-transparent" />
              <div className="absolute bottom-3.5 left-4 right-4 flex flex-wrap gap-2">
                {["Plant CRUD", "Enquiry CRM", "Gallery", "Audit Log"].map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-cream/25 bg-forest/55 px-2.5 py-1 text-[8px] font-semibold uppercase tracking-[0.14em] text-cream/85 backdrop-blur-sm"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Login form side */}
          <div className="flex flex-col justify-center p-7 sm:p-10 lg:col-span-7 lg:p-14">
            {checkingSession ? (
              <div className="py-12 text-center">
                <LeafIcon className="mx-auto h-7 w-7 animate-pulse text-botanical/60 motion-reduce:animate-none" />
                <p className="mt-3 text-[11px] uppercase tracking-[0.16em] text-forest/45">
                  Checking active studio session…
                </p>
              </div>
            ) : (
              <Reveal y={14} className="mx-auto w-full max-w-md">
                <span className="eyebrow text-[8.5px] text-botanical/75">Director Access</span>
                <h2 className="mt-2 font-serif text-3xl text-forest">Sign in to Studio</h2>
                <p className="mt-2 text-[12px] leading-relaxed text-forest/55">
                  Enter your studio email address and password to open the admin dashboard.
                </p>

                <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
                  <div>
                    <label
                      htmlFor="admin-email"
                      className="mb-1.5 block text-[8.5px] font-semibold uppercase tracking-[0.16em] text-forest/55"
                    >
                      Studio Email or Username <span className="text-botanical">*</span>
                    </label>
                    <input
                      id="admin-email"
                      name="email"
                      type="email"
                      autoComplete="username"
                      value={email}
                      onChange={(event) => {
                        setEmail(event.target.value);
                        if (error) setError("");
                      }}
                      placeholder="thegreatlordvicky185@gmail.com"
                      className="h-11 w-full border-b border-forest/25 bg-transparent text-[13px] text-forest outline-none transition-colors placeholder:text-forest/30 focus:border-botanical"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="admin-password"
                      className="mb-1.5 block text-[8.5px] font-semibold uppercase tracking-[0.16em] text-forest/55"
                    >
                      Password <span className="text-botanical">*</span>
                    </label>
                    <div className="relative">
                      <input
                        id="admin-password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        value={password}
                        onChange={(event) => {
                          setPassword(event.target.value);
                          if (error) setError("");
                        }}
                        placeholder="Enter studio password…"
                        className="h-11 w-full border-b border-forest/25 bg-transparent pr-14 text-[13px] text-forest outline-none transition-colors placeholder:text-forest/30 focus:border-botanical"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute right-0 top-1/2 -translate-y-1/2 px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-forest/50 transition-colors hover:text-forest"
                      >
                        {showPassword ? "Hide" : "Show"}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <label className="inline-flex cursor-pointer items-center gap-2.5 text-[11.5px] text-forest/65">
                      <input
                        type="checkbox"
                        checked={remember}
                        onChange={(event) => setRemember(event.target.checked)}
                        className="h-4 w-4 accent-botanical"
                      />
                      <span>Keep me signed in for 7 days</span>
                    </label>
                  </div>

                  {error && (
                    <div role="alert" className="border border-earth/35 bg-earth/10 px-4 py-3 text-[11.5px] text-earth">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-forest px-6 text-[10px] font-semibold uppercase tracking-[0.18em] text-cream transition-colors hover:bg-botanical disabled:opacity-50"
                  >
                    <span>{submitting ? "Signing in…" : "Enter Studio Dashboard"}</span>
                    {!submitting && <ArrowUpRight className="h-3.5 w-3.5" />}
                  </button>
                </form>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-forest/12 pt-5 text-[10px] text-forest/45">
                  <Link to="/" className="underline underline-offset-4 hover:text-forest">
                    Return to public site
                  </Link>
                  <Link to="/db" className="underline underline-offset-4 hover:text-forest">
                    Database inspector (/db)
                  </Link>
                </div>
              </Reveal>
            )}
          </div>
        </div>
      </div>
    </section>
    </>
  );
}
