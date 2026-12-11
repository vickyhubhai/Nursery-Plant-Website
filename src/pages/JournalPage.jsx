import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CtaButton } from "@/components/Button";
import { ArrowUpRight, CloseIcon, LeafIcon } from "@/components/Icons";
import { Reveal, SectionTag } from "@/components/Motion";
import { PageIntro } from "@/components/PageIntro";
import { PageMeta } from "@/components/PageMeta";
import { SmartImage } from "@/components/SmartImage";
import { fetchBlogPosts } from "@/services/api";
import { cn } from "@/utils/cn";

export default function JournalPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    fetchBlogPosts({ signal: controller.signal })
      .then((list) => setPosts(list))
      .catch(() => {})
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(posts.map((p) => p.category).filter(Boolean)));
    return ["all", ...unique];
  }, [posts]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return posts.filter((post) => {
      const catOk = category === "all" || post.category === category;
      if (!catOk) return false;
      if (!term) return true;
      return `${post.title} ${post.excerpt} ${post.category}`.toLowerCase().includes(term);
    });
  }, [posts, category, query]);

  return (
    <>
      <PageMeta
        title="Botanical Journal — Verdant Botanical Atelier"
        description="Read botanical notes, indoor lighting guides, species studies, and watering advice from the Verdant studio."
        path="/journal"
      />

      <PageIntro
        eyebrow="Botanical journal"
        index="07"
        crumbs={[{ label: "Home", to: "/" }, { label: "Journal" }]}
        title={[<>Notes from</>, <><span className="italic-accent text-botanical">the glasshouse.</span></>]}
        description="Essays and practical field notes on light, soil, species character, and living calmly alongside houseplants."
        meta={["Educational guides", "AEO structured", "Updated by the studio"]}
        image="/images/leaf-detail.webp"
        imageAlt="Close botanical detail of green monstera foliage"
        caption="Observations in light and growth"
      />

      <section className="bg-ivory py-14 sm:py-20">
        <div className="container-edge">
          <div className="mb-10 flex flex-col gap-4 border-y border-forest/12 py-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    aria-pressed={active}
                    className={cn(
                      "rounded-full border px-3.5 py-2 text-[9.5px] font-semibold uppercase tracking-[0.13em] transition-colors",
                      active
                        ? "border-forest bg-forest text-cream"
                        : "border-forest/15 text-forest/60 hover:border-forest/40 hover:text-forest"
                    )}
                  >
                    {cat === "all" ? "All stories" : cat}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:max-w-[300px]">
              <label htmlFor="journal-search" className="sr-only">
                Search botanical journal
              </label>
              <input
                id="journal-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search articles…"
                className="h-10 w-full border-b border-forest/20 bg-transparent pr-8 text-[12.5px] text-forest outline-none placeholder:text-forest/35 focus:border-botanical"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear article search"
                  className="absolute right-0 top-1/2 -translate-y-1/2 text-forest/50 hover:text-forest"
                >
                  <CloseIcon className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <div className="row g-4" aria-busy="true">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="col-12 col-md-6">
                  <div className="aspect-[16/10] w-full animate-pulse rounded bg-sage-soft/55" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-14 text-center">
              <LeafIcon className="mx-auto h-7 w-7 text-botanical/45" />
              <p className="mt-3 font-serif text-xl italic text-forest/65">
                No journal articles match that filter.
              </p>
            </div>
          ) : (
            <div className="row g-4 g-lg-5">
              {filtered.map((post, idx) => (
                <div key={post.slug} className="col-12 col-md-6">
                  <Reveal delay={(idx % 2) * 0.06} className="h-100">
                    <article className="group flex h-100 flex-col overflow-hidden rounded-sm border border-forest/12 bg-cream">
                      <Link to={`/journal/${post.slug}`} className="block overflow-hidden">
                        <SmartImage
                          src={post.featuredImage || "/images/gallery-greenhouse.webp"}
                          alt={post.alt || post.title}
                          className="aspect-[16/10] w-full"
                          imgClassName="transition-transform duration-1000 group-hover:scale-[1.04]"
                        />
                      </Link>
                      <div className="flex flex-1 flex-col justify-between p-6">
                        <div>
                          <div className="flex items-center justify-between gap-2 text-[9px] font-semibold uppercase tracking-[0.15em] text-botanical">
                            <span>{post.category}</span>
                            {post.publishedAt && (
                              <span className="text-forest/40">
                                {new Date(post.publishedAt).toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                })}
                              </span>
                            )}
                          </div>
                          <h2 className="mt-3 font-serif text-[1.7rem] leading-snug text-forest">
                            <Link to={`/journal/${post.slug}`} className="hover:text-botanical">
                              {post.title}
                            </Link>
                          </h2>
                          <p className="mt-2.5 text-[12.5px] leading-relaxed text-forest/65">
                            {post.excerpt}
                          </p>
                        </div>
                        <div className="mt-5 flex items-center justify-between border-t border-forest/10 pt-4">
                          <span className="text-[10px] uppercase tracking-[0.12em] text-forest/45">
                            By {post.author || "Verdant Studio"}
                          </span>
                          <Link
                            to={`/journal/${post.slug}`}
                            className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.15em] text-botanical"
                          >
                            Read Article <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </div>
                    </article>
                  </Reveal>
                </div>
              ))}
            </div>
          )}

          <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-forest/12 pt-8">
            <SectionTag index="—">Have a topic you want us to cover?</SectionTag>
            <CtaButton to="/contact" variant="outline">
              Suggest a Topic
            </CtaButton>
          </div>
        </div>
      </section>
    </>
  );
}
