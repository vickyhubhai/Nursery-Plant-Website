import { useState } from "react";
import { uploadStudioImage } from "@/services/api";

export function AdminServicesSection({ services, onAction, onNotify }) {
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!draft) return;
    setSaving(true);
    try {
      const res = await onAction({
        action: draft.id ? "update_service" : "create_service",
        id: draft.id,
        data: { ...draft, points: draft.pointsText },
      });
      onNotify(res?.message || "Service saved.");
      setDraft(null);
    } catch (err) {
      onNotify(err?.message || "Failed to save service.", true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="glass-surface flex items-center justify-between rounded-sm p-4">
        <h2 className="font-serif text-2xl text-forest">Nursery Services</h2>
        <button
          type="button"
          onClick={() =>
            setDraft({
              number: String(services.length + 1).padStart(2, "0"),
              title: "",
              strapline: "",
              description: "",
              image: "/images/service-consult.webp",
              alt: "",
              pointsText: "",
              visible: true,
              sortOrder: services.length + 1,
            })
          }
          className="rounded-full bg-forest px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-cream"
        >
          + Add Service
        </button>
      </div>

      <div className="row g-3">
        {services.map((s) => (
          <div key={s.id} className="col-12 col-md-6">
            <div className="glass-surface flex h-100 flex-col justify-between rounded-sm p-4">
              <div className="flex gap-3">
                <img src={s.image} alt={s.title} className="h-16 w-20 rounded-sm object-cover" />
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-botanical">
                    {s.number} · {s.visible !== false ? "Visible" : "Hidden"}
                  </span>
                  <h3 className="font-serif text-xl text-forest">{s.title}</h3>
                  <p className="text-[11.5px] text-forest/65">{s.strapline}</p>
                </div>
              </div>
              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...s,
                      pointsText: Array.isArray(s.points) ? s.points.join(", ") : "",
                    })
                  }
                  className="rounded-full border border-forest/20 px-3 py-1 text-[9.5px] uppercase"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm(`Delete service '${s.title}'?`)) return;
                    const res = await onAction({ action: "delete_service", id: s.id });
                    onNotify(res?.message || "Service deleted.");
                  }}
                  className="rounded-full border border-earth/30 px-3 py-1 text-[9.5px] uppercase text-earth"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {draft && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-[120] flex items-center justify-center bg-forest/70 p-4 backdrop-blur-sm">
          <form onSubmit={handleSave} className="w-full max-w-lg space-y-3 rounded-sm bg-ivory p-6 text-forest shadow-2xl">
            <h3 className="font-serif text-2xl">{draft.id ? "Edit Service" : "New Service"}</h3>
            <div className="row g-2">
              <div className="col-3">
                <input required placeholder="No." value={draft.number} onChange={(e) => setDraft({ ...draft, number: e.target.value })} className="h-10 w-full rounded-sm border border-forest/20 bg-cream px-3 text-[13px]" />
              </div>
              <div className="col-9">
                <input required placeholder="Service Title" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} className="h-10 w-full rounded-sm border border-forest/20 bg-cream px-3 text-[13px]" />
              </div>
            </div>
            <input placeholder="Strapline" value={draft.strapline} onChange={(e) => setDraft({ ...draft, strapline: e.target.value })} className="h-10 w-full rounded-sm border border-forest/20 bg-cream px-3 text-[13px]" />
            <textarea required rows={3} placeholder="Description" value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} className="w-full rounded-sm border border-forest/20 bg-cream p-3 text-[13px]" />
            <input placeholder="Key Points (comma-separated)" value={draft.pointsText} onChange={(e) => setDraft({ ...draft, pointsText: e.target.value })} className="h-10 w-full rounded-sm border border-forest/20 bg-cream px-3 text-[13px]" />
            <input placeholder="Image URL" value={draft.image} onChange={(e) => setDraft({ ...draft, image: e.target.value })} className="h-10 w-full rounded-sm border border-forest/20 bg-cream px-3 text-[13px]" />
            <label className="inline-flex items-center gap-2 text-[12px]">
              <input type="checkbox" checked={draft.visible !== false} onChange={(e) => setDraft({ ...draft, visible: e.target.checked })} />
              Visible publicly
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setDraft(null)} className="rounded-full border border-forest/20 px-4 py-2 text-[10px] uppercase">Cancel</button>
              <button type="submit" disabled={saving} className="rounded-full bg-forest px-5 py-2 text-[10px] uppercase text-cream">{saving ? "Saving…" : "Save"}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export function AdminGallerySection({ token, gallery, onAction, onNotify }) {
  const [draft, setDraft] = useState(null);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !draft) return;
    setUploading(true);
    try {
      const res = await uploadStudioImage(token, file);
      if (res?.url) setDraft((d) => ({ ...d, src: res.url }));
    } catch (err) {
      onNotify(err?.message || "Upload failed.", true);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const res = await onAction({
        action: draft.id ? "update_gallery" : "create_gallery",
        id: draft.id,
        data: draft,
      });
      onNotify(res?.message || "Gallery frame saved.");
      setDraft(null);
    } catch (err) {
      onNotify(err?.message || "Failed to save frame.", true);
    }
  };

  return (
    <div className="space-y-4">
      <div className="glass-surface flex items-center justify-between rounded-sm p-4">
        <h2 className="font-serif text-2xl text-forest">Botanical Gallery</h2>
        <button
          type="button"
          onClick={() =>
            setDraft({
              src: "/images/gallery-greenhouse.webp",
              caption: "",
              location: "The glasshouse",
              alt: "",
              credit: "Verdant Studio",
              ratio: "landscape",
              category: "interiors",
              visible: true,
              sortOrder: gallery.length + 1,
            })
          }
          className="rounded-full bg-forest px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-cream"
        >
          + Add Photograph
        </button>
      </div>

      <div className="row g-3">
        {gallery.map((g) => (
          <div key={g.id} className="col-12 col-sm-6 col-lg-4">
            <div className="glass-surface overflow-hidden rounded-sm">
              <img src={g.src} alt={g.alt} className="aspect-[4/3] w-full object-cover" />
              <div className="p-3.5">
                <p className="font-serif text-lg text-forest">{g.caption}</p>
                <p className="text-[10.5px] text-forest/55">
                  {g.category} · {g.ratio} · {g.visible !== false ? "Visible" : "Hidden"}
                </p>
                <div className="mt-3 flex justify-end gap-2">
                  <button type="button" onClick={() => setDraft({ ...g })} className="rounded-full border border-forest/20 px-3 py-1 text-[9.5px] uppercase">Edit</button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!window.confirm(`Delete '${g.caption}'?`)) return;
                      const res = await onAction({ action: "delete_gallery", id: g.id });
                      onNotify(res?.message || "Photo deleted.");
                    }}
                    className="rounded-full border border-earth/30 px-3 py-1 text-[9.5px] uppercase text-earth"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {draft && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-[120] flex items-center justify-center bg-forest/70 p-4 backdrop-blur-sm">
          <form onSubmit={handleSave} className="w-full max-w-lg space-y-3 rounded-sm bg-ivory p-6 text-forest shadow-2xl">
            <h3 className="font-serif text-2xl">{draft.id ? "Edit Gallery Frame" : "New Gallery Frame"}</h3>
            <input required placeholder="Caption" value={draft.caption} onChange={(e) => setDraft({ ...draft, caption: e.target.value })} className="h-10 w-full rounded-sm border border-forest/20 bg-cream px-3 text-[13px]" />
            <input placeholder="Image URL" value={draft.src} onChange={(e) => setDraft({ ...draft, src: e.target.value })} className="h-10 w-full rounded-sm border border-forest/20 bg-cream px-3 text-[13px]" />
            <input type="file" accept="image/webp,image/jpeg,image/png,image/avif" onChange={handleUpload} disabled={uploading} className="text-[12px]" />
            <div className="row g-2">
              <div className="col-6">
                <select value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} className="h-10 w-full rounded-sm border border-forest/20 bg-cream px-2 text-[12px]">
                  <option value="glasshouse">Under glass</option>
                  <option value="interiors">Living interiors</option>
                  <option value="details">Botanical details</option>
                  <option value="nursery">Nursery life</option>
                </select>
              </div>
              <div className="col-6">
                <select value={draft.ratio} onChange={(e) => setDraft({ ...draft, ratio: e.target.value })} className="h-10 w-full rounded-sm border border-forest/20 bg-cream px-2 text-[12px]">
                  <option value="landscape">Landscape</option>
                  <option value="portrait">Portrait</option>
                  <option value="square">Square</option>
                </select>
              </div>
            </div>
            <input placeholder="Location label" value={draft.location} onChange={(e) => setDraft({ ...draft, location: e.target.value })} className="h-10 w-full rounded-sm border border-forest/20 bg-cream px-3 text-[13px]" />
            <input placeholder="Photographer credit" value={draft.credit} onChange={(e) => setDraft({ ...draft, credit: e.target.value })} className="h-10 w-full rounded-sm border border-forest/20 bg-cream px-3 text-[13px]" />
            <label className="inline-flex items-center gap-2 text-[12px]">
              <input type="checkbox" checked={draft.visible !== false} onChange={(e) => setDraft({ ...draft, visible: e.target.checked })} />
              Visible publicly
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setDraft(null)} className="rounded-full border border-forest/20 px-4 py-2 text-[10px] uppercase">Cancel</button>
              <button type="submit" className="rounded-full bg-forest px-5 py-2 text-[10px] uppercase text-cream">Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export function AdminFaqsSection({ faqs, onAction, onNotify }) {
  const [draft, setDraft] = useState(null);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const res = await onAction({
        action: draft.id ? "update_faq" : "create_faq",
        id: draft.id,
        data: draft,
      });
      onNotify(res?.message || "FAQ saved.");
      setDraft(null);
    } catch (err) {
      onNotify(err?.message || "Failed to save FAQ.", true);
    }
  };

  return (
    <div className="space-y-4">
      <div className="glass-surface flex items-center justify-between rounded-sm p-4">
        <h2 className="font-serif text-2xl text-forest">FAQs Management</h2>
        <button
          type="button"
          onClick={() => setDraft({ question: "", answer: "", category: "care", visible: true, sortOrder: faqs.length + 1 })}
          className="rounded-full bg-forest px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-cream"
        >
          + Add FAQ
        </button>
      </div>

      <div className="space-y-3">
        {faqs.map((f) => (
          <div key={f.id} className="glass-surface flex flex-col justify-between gap-3 rounded-sm p-4 sm:flex-row sm:items-start">
            <div>
              <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-botanical">{f.category}</span>
              <h3 className="font-serif text-xl text-forest">{f.question}</h3>
              <p className="mt-1 text-[12px] text-forest/65">{f.answer}</p>
            </div>
            <div className="flex shrink-0 gap-2">
              <button type="button" onClick={() => setDraft({ ...f })} className="rounded-full border border-forest/20 px-3 py-1 text-[9.5px] uppercase">Edit</button>
              <button
                type="button"
                onClick={async () => {
                  if (!window.confirm("Delete this FAQ?")) return;
                  const res = await onAction({ action: "delete_faq", id: f.id });
                  onNotify(res?.message || "FAQ deleted.");
                }}
                className="rounded-full border border-earth/30 px-3 py-1 text-[9.5px] uppercase text-earth"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {draft && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-[120] flex items-center justify-center bg-forest/70 p-4 backdrop-blur-sm">
          <form onSubmit={handleSave} className="w-full max-w-lg space-y-3 rounded-sm bg-ivory p-6 text-forest shadow-2xl">
            <h3 className="font-serif text-2xl">{draft.id ? "Edit FAQ" : "New FAQ"}</h3>
            <input required placeholder="Question" value={draft.question} onChange={(e) => setDraft({ ...draft, question: e.target.value })} className="h-10 w-full rounded-sm border border-forest/20 bg-cream px-3 text-[13px]" />
            <textarea required rows={4} placeholder="Answer" value={draft.answer} onChange={(e) => setDraft({ ...draft, answer: e.target.value })} className="w-full rounded-sm border border-forest/20 bg-cream p-3 text-[13px]" />
            <select value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} className="h-10 w-full rounded-sm border border-forest/20 bg-cream px-2 text-[12px]">
              <option value="beginners">Beginner plants</option>
              <option value="water-light">Water & light</option>
              <option value="care">Everyday care</option>
              <option value="studio">The studio</option>
            </select>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setDraft(null)} className="rounded-full border border-forest/20 px-4 py-2 text-[10px] uppercase">Cancel</button>
              <button type="submit" className="rounded-full bg-forest px-5 py-2 text-[10px] uppercase text-cream">Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export function AdminBlogSection({ blogPosts, onAction, onNotify }) {
  const [draft, setDraft] = useState(null);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const res = await onAction({
        action: draft.id ? "update_blog" : "create_blog",
        id: draft.id,
        data: { ...draft, content: draft.contentText },
      });
      onNotify(res?.message || "Journal article saved.");
      setDraft(null);
    } catch (err) {
      onNotify(err?.message || "Failed to save article.", true);
    }
  };

  return (
    <div className="space-y-4">
      <div className="glass-surface flex items-center justify-between rounded-sm p-4">
        <h2 className="font-serif text-2xl text-forest">Botanical Journal / Blog</h2>
        <button
          type="button"
          onClick={() =>
            setDraft({
              title: "",
              slug: "",
              author: "Verdant Studio",
              category: "Plant Care",
              excerpt: "",
              contentText: "",
              featuredImage: "/images/gallery-greenhouse.webp",
              alt: "",
              published: true,
              metaTitle: "",
              metaDescription: "",
            })
          }
          className="rounded-full bg-forest px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-cream"
        >
          + Write Article
        </button>
      </div>

      <div className="row g-3">
        {blogPosts.map((post) => (
          <div key={post.id} className="col-12 col-md-6">
            <div className="glass-surface flex h-100 flex-col justify-between rounded-sm p-4">
              <div>
                <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-botanical">
                  {post.category} · {post.published ? "Published" : "Draft"}
                </span>
                <h3 className="mt-1 font-serif text-xl text-forest">{post.title}</h3>
                <p className="mt-1.5 text-[12px] text-forest/65">{post.excerpt}</p>
              </div>
              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...post,
                      contentText: Array.isArray(post.content) ? post.content.join("\n\n") : "",
                    })
                  }
                  className="rounded-full border border-forest/20 px-3 py-1 text-[9.5px] uppercase"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm(`Delete '${post.title}'?`)) return;
                    const res = await onAction({ action: "delete_blog", id: post.id });
                    onNotify(res?.message || "Article deleted.");
                  }}
                  className="rounded-full border border-earth/30 px-3 py-1 text-[9.5px] uppercase text-earth"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {draft && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-[120] flex items-center justify-center bg-forest/70 p-4 backdrop-blur-sm">
          <form onSubmit={handleSave} className="max-h-[90vh] w-full max-w-2xl space-y-3 overflow-y-auto rounded-sm bg-ivory p-6 text-forest shadow-2xl">
            <h3 className="font-serif text-2xl">{draft.id ? "Edit Article" : "New Journal Article"}</h3>
            <input required placeholder="Article Title" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} className="h-10 w-full rounded-sm border border-forest/20 bg-cream px-3 text-[13px]" />
            <div className="row g-2">
              <div className="col-6">
                <input placeholder="Category" value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} className="h-10 w-full rounded-sm border border-forest/20 bg-cream px-3 text-[13px]" />
              </div>
              <div className="col-6">
                <input placeholder="Author" value={draft.author} onChange={(e) => setDraft({ ...draft, author: e.target.value })} className="h-10 w-full rounded-sm border border-forest/20 bg-cream px-3 text-[13px]" />
              </div>
            </div>
            <input required placeholder="Excerpt" value={draft.excerpt} onChange={(e) => setDraft({ ...draft, excerpt: e.target.value })} className="h-10 w-full rounded-sm border border-forest/20 bg-cream px-3 text-[13px]" />
            <textarea required rows={6} placeholder="Article paragraphs (separate with blank line)" value={draft.contentText} onChange={(e) => setDraft({ ...draft, contentText: e.target.value })} className="w-full rounded-sm border border-forest/20 bg-cream p-3 text-[13px]" />
            <input placeholder="Featured image URL" value={draft.featuredImage} onChange={(e) => setDraft({ ...draft, featuredImage: e.target.value })} className="h-10 w-full rounded-sm border border-forest/20 bg-cream px-3 text-[13px]" />
            <input placeholder="SEO Meta Title" value={draft.metaTitle || ""} onChange={(e) => setDraft({ ...draft, metaTitle: e.target.value })} className="h-10 w-full rounded-sm border border-forest/20 bg-cream px-3 text-[12px]" />
            <input placeholder="SEO Meta Description" value={draft.metaDescription || ""} onChange={(e) => setDraft({ ...draft, metaDescription: e.target.value })} className="h-10 w-full rounded-sm border border-forest/20 bg-cream px-3 text-[12px]" />
            <label className="inline-flex items-center gap-2 text-[12px]">
              <input type="checkbox" checked={Boolean(draft.published)} onChange={(e) => setDraft({ ...draft, published: e.target.checked })} />
              Published
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setDraft(null)} className="rounded-full border border-forest/20 px-4 py-2 text-[10px] uppercase">Cancel</button>
              <button type="submit" className="rounded-full bg-forest px-5 py-2 text-[10px] uppercase text-cream">Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export function AdminTestimonialsSection({ testimonials, onAction, onNotify }) {
  return (
    <div className="space-y-4">
      <div className="glass-surface rounded-sm p-4">
        <h2 className="font-serif text-2xl text-forest">Testimonials Moderation</h2>
        <p className="text-[11.5px] text-forest/60">
          Review visitor-submitted notes before approving them for the public site.
        </p>
      </div>

      {testimonials.length === 0 ? (
        <div className="glass-surface rounded-sm p-8 text-center text-[13px] text-forest/60">
          No visitor notes submitted yet.
        </div>
      ) : (
        <div className="space-y-3">
          {testimonials.map((t) => (
            <div key={t.id} className="glass-surface flex flex-col justify-between gap-3 rounded-sm p-4 sm:flex-row sm:items-center">
              <div>
                <p className="font-serif text-lg text-forest">“{t.quote}”</p>
                <p className="mt-1 text-[11px] text-forest/60">
                  {t.authorName} · {t.roleOrContext} {t.plantName ? `· ${t.plantName}` : ""}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    const res = await onAction({
                      action: "update_testimonial",
                      id: t.id,
                      data: { ...t, approved: !t.approved },
                    });
                    onNotify(res?.message || "Updated testimonial.");
                  }}
                  className={`rounded-full border px-3 py-1 text-[9.5px] font-semibold uppercase ${
                    t.approved ? "border-botanical bg-botanical text-cream" : "border-forest/25 text-forest"
                  }`}
                >
                  {t.approved ? "Approved" : "Approve"}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm("Delete this testimonial?")) return;
                    const res = await onAction({ action: "delete_testimonial", id: t.id });
                    onNotify(res?.message || "Deleted testimonial.");
                  }}
                  className="rounded-full border border-earth/30 px-3 py-1 text-[9.5px] uppercase text-earth"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
