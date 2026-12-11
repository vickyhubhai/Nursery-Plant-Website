import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CtaButton, TextLink } from "@/components/Button";
import { ArrowLeft, LeafIcon } from "@/components/Icons";
import { JsonLd } from "@/components/JsonLd";
import { MaskedLines, Reveal } from "@/components/Motion";
import { PageMeta } from "@/components/PageMeta";
import { SmartImage } from "@/components/SmartImage";
import { fetchBlogPostBySlug, fetchBlogPosts } from "@/services/api";

export default function JournalArticlePage() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    Promise.all([
      fetchBlogPostBySlug(slug, { signal: controller.signal }),
      fetchBlogPosts({ signal: controller.signal }).catch(() => []),
    ])
      .then(([found, all]) => {
        setPost(found);
        setRelated((all || []).filter((p) => p.slug !== slug).slice(0, 2));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [slug]);

  if (loading) {
    return (
      <section className="bg-ivory pb-20 pt-[128px]">
        <div className="container-edge max-w-4xl">
          <div className="h-10 w-3/4 animate-pulse rounded bg-forest/10" />
          <div className="mt-6 aspect-[16/9] w-full animate-pulse rounded bg-sage-soft/60" />
        </div>
      </section>
    );
  }

  if (!post) {
    return (
      <section className="flex min-h-[75svh] items-center bg-ivory pt-[100px]">
        <div className="container-edge text-center">
          <LeafIcon className="mx-auto h-9 w-9 text-botanical/50" />
          <h1 className="mt-4 font-serif text-4xl text-forest">Article not found.</h1>
          <p className="mt-3 text-[13px] text-forest/60">
            This journal entry is unavailable or has moved.
          </p>
          <div className="mt-6">
            <CtaButton to="/journal">Back to Botanical Journal</CtaButton>
          </div>
        </div>
      </section>
    );
  }

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.metaDescription || post.excerpt,
    image: `https://nursery-plant.netlify.app${post.featuredImage}`,
    author: { "@type": "Organization", name: post.author || "Verdant" },
    datePublished: post.publishedAt,
  };

  return (
    <>
      <PageMeta
        title={post.metaTitle || `${post.title} — Verdant Botanical Journal`}
        description={post.metaDescription || post.excerpt}
        path={`/journal/${post.slug}`}
        image={post.featuredImage}
        type="article"
      />
      <JsonLd id={`article-${post.slug}`} data={articleSchema} />

      <article className="bg-ivory pb-20 pt-[108px] sm:pt-[128px]">
        <div className="container-edge max-w-4xl">
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex flex-wrap items-center gap-2 text-[9px] font-medium uppercase tracking-[0.16em] text-forest/45">
              <li><Link to="/" className="hover:text-forest">Home</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link to="/journal" className="hover:text-forest">Journal</Link></li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-forest/75">{post.category}</li>
            </ol>
          </nav>

          <Link
            to="/journal"
            className="inline-flex items-center gap-2 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-botanical hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All journal articles
          </Link>

          <MaskedLines
            as="h1"
            className="serif-display mt-5 text-[clamp(2.2rem,5vw,4.1rem)] text-forest"
            lines={[post.title]}
          />

          <div className="mt-4 flex flex-wrap items-center gap-4 text-[10px] uppercase tracking-[0.15em] text-forest/50">
            <span>{post.category}</span>
            <span>·</span>
            <span>By {post.author || "Verdant Studio"}</span>
            {post.publishedAt && (
              <>
                <span>·</span>
                <time dateTime={post.publishedAt}>
                  {new Date(post.publishedAt).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </time>
              </>
            )}
          </div>

          <Reveal className="mt-8 overflow-hidden rounded-tl-[80px] bg-sage-soft">
            <SmartImage
              src={post.featuredImage || "/images/gallery-greenhouse.webp"}
              alt={post.alt || post.title}
              priority
              className="aspect-[16/9] w-full"
            />
          </Reveal>

          <div className="mt-10 space-y-6 border-b border-forest/12 pb-12">
            <p className="font-serif text-2xl italic leading-relaxed text-forest/85">
              {post.excerpt}
            </p>
            {(post.content || []).map((paragraph, i) => (
              <p key={i} className="text-[14.5px] leading-[1.9] text-forest/75">
                {paragraph}
              </p>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
            <CtaButton to="/products">Explore Related Plants</CtaButton>
            <TextLink to="/contact">Ask Our Studio Team</TextLink>
          </div>

          {related.length > 0 && (
            <div className="mt-14 border-t border-forest/12 pt-10">
              <h2 className="font-serif text-2xl text-forest">Continue reading</h2>
              <div className="row g-4 mt-2">
                {related.map((item) => (
                  <div key={item.slug} className="col-12 col-sm-6">
                    <Link
                      to={`/journal/${item.slug}`}
                      className="block rounded-sm border border-forest/12 bg-cream p-5 transition-colors hover:border-botanical"
                    >
                      <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-botanical">
                        {item.category}
                      </span>
                      <h3 className="mt-2 font-serif text-xl text-forest">{item.title}</h3>
                      <p className="mt-1.5 text-[11.5px] text-forest/60">{item.excerpt}</p>
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </article>
    </>
  );
}
