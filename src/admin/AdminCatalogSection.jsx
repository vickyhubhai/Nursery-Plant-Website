import { useMemo, useState } from "react";
import { uploadStudioImage } from "@/services/api";

const STUDIO_IMAGES = [
  "/images/monstera.webp",
  "/images/snake-plant.webp",
  "/images/peace-lily.webp",
  "/images/fiddle-leaf.webp",
  "/images/aloe-vera.webp",
  "/images/jade-plant.webp",
  "/images/about-palm.webp",
  "/images/zz-plant.webp",
  "/images/rubber-plant.webp",
  "/images/gallery-vines.webp",
  "/images/gallery-fern.webp",
];

function emptyPlant() {
  return {
    name: "",
    slug: "",
    latin: "",
    image: "/images/monstera.webp",
    alt: "",
    blurb: "",
    description: "",
    longDescriptionText: "",
    difficulty: "Easygoing",
    light: "Bright, indirect",
    water: "Weekly",
    humidity: "Moderate",
    temperature: "18–27°C",
    category: "foliage",
    tagsText: "Easy care",
    featured: false,
    beginnerFriendly: true,
    lowLight: false,
    visible: true,
    size: "Small–medium",
    careNote: "",
    credit: "Verdant Studio",
    metaTitle: "",
    metaDescription: "",
    sortOrder: 0,
  };
}

export function AdminPlantsSection({ token, plants, categories, onAction, onNotify }) {
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [selectedIds, setSelectedIds] = useState([]);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [modalError, setModalError] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return plants.filter((p) => {
      if (catFilter !== "all" && p.category !== catFilter) return false;
      if (!q) return true;
      return `${p.name} ${p.latin} ${p.slug} ${p.categoryLabel}`.toLowerCase().includes(q);
    });
  }, [plants, search, catFilter]);

  const openCreate = () => {
    setModalError("");
    setEditing({ mode: "create", draft: emptyPlant() });
  };

  const openEdit = (p) => {
    setModalError("");
    setEditing({
      mode: "edit",
      draft: {
        ...p,
        longDescriptionText: Array.isArray(p.longDescription) ? p.longDescription.join("\n\n") : "",
        tagsText: Array.isArray(p.tags) ? p.tags.join(", ") : "",
      },
    });
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    setUploading(true);
    setModalError("");
    try {
      const res = await uploadStudioImage(token, file);
      if (res?.url) {
        setEditing((prev) => ({ ...prev, draft: { ...prev.draft, image: res.url } }));
      }
    } catch (err) {
      setModalError(err?.message || "Image upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editing) return;
    const d = editing.draft;
    setSaving(true);
    setModalError("");
    try {
      const payload = {
        action: editing.mode === "create" ? "create_plant" : "update_plant",
        id: d.id,
        data: {
          ...d,
          longDescription: d.longDescriptionText,
          tags: d.tagsText,
        },
      };
      const res = await onAction(payload);
      onNotify(res?.message || "Plant saved.");
      setEditing(null);
    } catch (err) {
      setModalError(err?.message || "Unable to save plant.");
    } finally {
      setSaving(false);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`Delete ${selectedIds.length} selected plant(s)?`)) return;
    try {
      const res = await onAction({ action: "bulk_delete_plants", ids: selectedIds });
      setSelectedIds([]);
      onNotify(res?.message || "Selected plants removed.");
    } catch (err) {
      onNotify(err?.message || "Bulk delete failed.", true);
    }
  };

  return (
    <div className="space-y-5">
      <div className="glass-surface flex flex-wrap items-center justify-between gap-3 rounded-sm p-4">
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search plants…"
            className="h-9 rounded-sm border border-forest/20 bg-cream px-3 text-[12px] text-forest outline-none focus:border-botanical"
          />
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="h-9 rounded-sm border border-forest/20 bg-cream px-3 text-[11px] text-forest outline-none"
          >
            <option value="all">All categories</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.label}
              </option>
            ))}
          </select>
          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={handleBulkDelete}
              className="rounded-full border border-earth bg-earth/10 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-earth"
            >
              Delete Selected ({selectedIds.length})
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="rounded-full bg-forest px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.15em] text-cream hover:bg-botanical"
        >
          + Add Plant Entry
        </button>
      </div>

      <div className="glass-surface overflow-x-auto rounded-sm">
        <table className="verdant-table">
          <thead>
            <tr>
              <th style={{ width: 34 }}>
                <input
                  type="checkbox"
                  aria-label="Select all plants"
                  checked={filtered.length > 0 && selectedIds.length === filtered.length}
                  onChange={(e) =>
                    setSelectedIds(e.target.checked ? filtered.map((p) => p.id) : [])
                  }
                />
              </th>
              <th>Plant</th>
              <th>Category</th>
              <th>Light / Water</th>
              <th>Status</th>
              <th className="text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id}>
                <td>
                  <input
                    type="checkbox"
                    aria-label={`Select ${p.name}`}
                    checked={selectedIds.includes(p.id)}
                    onChange={(e) =>
                      setSelectedIds((prev) =>
                        e.target.checked ? [...prev, p.id] : prev.filter((id) => id !== p.id)
                      )
                    }
                  />
                </td>
                <td>
                  <div className="flex items-center gap-3">
                    <img src={p.image} alt={p.name} className="h-11 w-11 rounded-sm object-cover" />
                    <div>
                      <p className="font-serif text-lg leading-tight text-forest">{p.name}</p>
                      <p className="text-[11px] italic text-forest/55">{p.latin}</p>
                    </div>
                  </div>
                </td>
                <td className="text-[12px] text-forest/75">{p.categoryLabel}</td>
                <td className="text-[11.5px] text-forest/65">
                  {p.light} · {p.water}
                </td>
                <td>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={async () => {
                        const res = await onAction({ action: "toggle_plant_featured", id: p.id });
                        onNotify(res?.message || "Updated featured status.");
                      }}
                      className={`rounded-full border px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.1em] ${
                        p.featured
                          ? "border-botanical bg-botanical text-cream"
                          : "border-forest/20 text-forest/55"
                      }`}
                    >
                      {p.featured ? "Featured" : "Standard"}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const res = await onAction({ action: "toggle_plant_visible", id: p.id });
                        onNotify(res?.message || "Updated visibility.");
                      }}
                      className={`rounded-full border px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.1em] ${
                        p.visible !== false
                          ? "border-sage bg-sage/30 text-forest"
                          : "border-earth/40 text-earth"
                      }`}
                    >
                      {p.visible !== false ? "Visible" : "Hidden"}
                    </button>
                  </div>
                </td>
                <td className="text-end">
                  <div className="inline-flex gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      className="rounded-full border border-forest/20 px-3 py-1 text-[9.5px] font-semibold uppercase tracking-[0.1em] text-forest hover:bg-forest hover:text-cream"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!window.confirm(`Delete '${p.name}'?`)) return;
                        const res = await onAction({ action: "delete_plant", id: p.id });
                        onNotify(res?.message || "Plant deleted.");
                      }}
                      className="rounded-full border border-earth/30 px-3 py-1 text-[9.5px] font-semibold uppercase tracking-[0.1em] text-earth hover:bg-earth hover:text-cream"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[120] flex items-center justify-center bg-forest/70 p-4 backdrop-blur-sm"
        >
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-sm bg-ivory p-6 text-forest shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-forest/12 pb-3">
              <h3 className="font-serif text-2xl">
                {editing.mode === "create" ? "Add Catalog Plant" : `Edit ${editing.draft.name}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-full border border-forest/20 px-3 py-1 text-[10px] uppercase tracking-[0.14em]"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleSave} className="row g-3">
              <div className="col-12 col-md-6">
                <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/60">
                  Plant Name *
                </label>
                <input
                  required
                  value={editing.draft.name}
                  onChange={(e) =>
                    setEditing((p) => ({ ...p, draft: { ...p.draft, name: e.target.value } }))
                  }
                  className="h-10 w-full rounded-sm border border-forest/20 bg-cream px-3 text-[13px]"
                />
              </div>
              <div className="col-12 col-md-6">
                <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/60">
                  Botanical / Latin Name *
                </label>
                <input
                  required
                  value={editing.draft.latin}
                  onChange={(e) =>
                    setEditing((p) => ({ ...p, draft: { ...p.draft, latin: e.target.value } }))
                  }
                  className="h-10 w-full rounded-sm border border-forest/20 bg-cream px-3 text-[13px]"
                />
              </div>
              <div className="col-12 col-md-4">
                <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/60">
                  Slug
                </label>
                <input
                  value={editing.draft.slug}
                  placeholder="auto-generated"
                  onChange={(e) =>
                    setEditing((p) => ({ ...p, draft: { ...p.draft, slug: e.target.value } }))
                  }
                  className="h-10 w-full rounded-sm border border-forest/20 bg-cream px-3 text-[13px]"
                />
              </div>
              <div className="col-12 col-md-4">
                <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/60">
                  Category *
                </label>
                <select
                  value={editing.draft.category}
                  onChange={(e) =>
                    setEditing((p) => ({ ...p, draft: { ...p.draft, category: e.target.value } }))
                  }
                  className="h-10 w-full rounded-sm border border-forest/20 bg-cream px-3 text-[13px]"
                >
                  {categories.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-12 col-md-4">
                <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/60">
                  Difficulty / Temperament
                </label>
                <input
                  value={editing.draft.difficulty}
                  onChange={(e) =>
                    setEditing((p) => ({ ...p, draft: { ...p.draft, difficulty: e.target.value } }))
                  }
                  className="h-10 w-full rounded-sm border border-forest/20 bg-cream px-3 text-[13px]"
                />
              </div>
              <div className="col-12 col-md-6">
                <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/60">
                  Photograph Path or Studio Image
                </label>
                <select
                  value={STUDIO_IMAGES.includes(editing.draft.image) ? editing.draft.image : ""}
                  onChange={(e) => {
                    if (e.target.value) {
                      setEditing((p) => ({ ...p, draft: { ...p.draft, image: e.target.value } }));
                    }
                  }}
                  className="mb-2 h-9 w-full rounded-sm border border-forest/20 bg-cream px-2 text-[12px]"
                >
                  <option value="">Choose studio preset or upload/paste below…</option>
                  {STUDIO_IMAGES.map((img) => (
                    <option key={img} value={img}>
                      {img}
                    </option>
                  ))}
                </select>
                <input
                  value={editing.draft.image}
                  onChange={(e) =>
                    setEditing((p) => ({ ...p, draft: { ...p.draft, image: e.target.value } }))
                  }
                  className="h-9 w-full rounded-sm border border-forest/20 bg-cream px-3 text-[12px]"
                />
              </div>
              <div className="col-12 col-md-6">
                <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/60">
                  Upload New Photograph (WebP/JPG/PNG/AVIF)
                </label>
                <input
                  type="file"
                  accept="image/webp,image/jpeg,image/png,image/avif"
                  onChange={handleUpload}
                  disabled={uploading}
                  className="block w-full text-[12px]"
                />
                {uploading && <p className="mt-1 text-[11px] text-botanical">Uploading photograph…</p>}
              </div>
              <div className="col-12">
                <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/60">
                  Short Blurb *
                </label>
                <input
                  required
                  value={editing.draft.blurb}
                  onChange={(e) =>
                    setEditing((p) => ({ ...p, draft: { ...p.draft, blurb: e.target.value } }))
                  }
                  className="h-10 w-full rounded-sm border border-forest/20 bg-cream px-3 text-[13px]"
                />
              </div>
              <div className="col-12">
                <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/60">
                  Description & Story (blank lines split paragraphs)
                </label>
                <textarea
                  rows={4}
                  value={editing.draft.longDescriptionText}
                  onChange={(e) =>
                    setEditing((p) => ({
                      ...p,
                      draft: { ...p.draft, longDescriptionText: e.target.value },
                    }))
                  }
                  className="w-full rounded-sm border border-forest/20 bg-cream p-3 text-[12.5px]"
                />
              </div>
              <div className="col-6 col-md-3">
                <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/60">Light</label>
                <input
                  value={editing.draft.light}
                  onChange={(e) => setEditing((p) => ({ ...p, draft: { ...p.draft, light: e.target.value } }))}
                  className="h-9 w-full rounded-sm border border-forest/20 bg-cream px-2.5 text-[12px]"
                />
              </div>
              <div className="col-6 col-md-3">
                <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/60">Water</label>
                <input
                  value={editing.draft.water}
                  onChange={(e) => setEditing((p) => ({ ...p, draft: { ...p.draft, water: e.target.value } }))}
                  className="h-9 w-full rounded-sm border border-forest/20 bg-cream px-2.5 text-[12px]"
                />
              </div>
              <div className="col-6 col-md-3">
                <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/60">Humidity</label>
                <input
                  value={editing.draft.humidity}
                  onChange={(e) => setEditing((p) => ({ ...p, draft: { ...p.draft, humidity: e.target.value } }))}
                  className="h-9 w-full rounded-sm border border-forest/20 bg-cream px-2.5 text-[12px]"
                />
              </div>
              <div className="col-6 col-md-3">
                <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/60">Temperature</label>
                <input
                  value={editing.draft.temperature}
                  onChange={(e) => setEditing((p) => ({ ...p, draft: { ...p.draft, temperature: e.target.value } }))}
                  className="h-9 w-full rounded-sm border border-forest/20 bg-cream px-2.5 text-[12px]"
                />
              </div>
              <div className="col-12 col-md-6">
                <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/60">Care Note</label>
                <input
                  value={editing.draft.careNote}
                  onChange={(e) => setEditing((p) => ({ ...p, draft: { ...p.draft, careNote: e.target.value } }))}
                  className="h-9 w-full rounded-sm border border-forest/20 bg-cream px-3 text-[12px]"
                />
              </div>
              <div className="col-12 col-md-6">
                <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/60">Tags (comma-separated)</label>
                <input
                  value={editing.draft.tagsText}
                  onChange={(e) => setEditing((p) => ({ ...p, draft: { ...p.draft, tagsText: e.target.value } }))}
                  className="h-9 w-full rounded-sm border border-forest/20 bg-cream px-3 text-[12px]"
                />
              </div>
              <div className="col-12 col-md-6">
                <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/60">SEO Meta Title</label>
                <input
                  value={editing.draft.metaTitle || ""}
                  onChange={(e) => setEditing((p) => ({ ...p, draft: { ...p.draft, metaTitle: e.target.value } }))}
                  className="h-9 w-full rounded-sm border border-forest/20 bg-cream px-3 text-[12px]"
                />
              </div>
              <div className="col-12 col-md-6">
                <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/60">SEO Meta Description</label>
                <input
                  value={editing.draft.metaDescription || ""}
                  onChange={(e) => setEditing((p) => ({ ...p, draft: { ...p.draft, metaDescription: e.target.value } }))}
                  className="h-9 w-full rounded-sm border border-forest/20 bg-cream px-3 text-[12px]"
                />
              </div>
              <div className="col-12 flex flex-wrap gap-5 pt-2 text-[12px]">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={Boolean(editing.draft.featured)}
                    onChange={(e) => setEditing((p) => ({ ...p, draft: { ...p.draft, featured: e.target.checked } }))}
                  />
                  Featured on Home
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={Boolean(editing.draft.beginnerFriendly)}
                    onChange={(e) => setEditing((p) => ({ ...p, draft: { ...p.draft, beginnerFriendly: e.target.checked } }))}
                  />
                  Beginner Friendly
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={Boolean(editing.draft.lowLight)}
                    onChange={(e) => setEditing((p) => ({ ...p, draft: { ...p.draft, lowLight: e.target.checked } }))}
                  />
                  Low Light Tolerant
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editing.draft.visible !== false}
                    onChange={(e) => setEditing((p) => ({ ...p, draft: { ...p.draft, visible: e.target.checked } }))}
                  />
                  Visible on Public Site
                </label>
              </div>

              {modalError && <p className="col-12 text-[12px] text-earth">{modalError}</p>}

              <div className="col-12 flex justify-end gap-3 border-t border-forest/12 pt-4">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="rounded-full border border-forest/20 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.14em]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-full bg-forest px-5 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-cream hover:bg-botanical"
                >
                  {saving ? "Saving…" : "Save Plant"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminCategoriesSection({ categories, onAction, onNotify }) {
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!draft) return;
    setSaving(true);
    try {
      const res = await onAction({
        action: draft.id ? "update_category" : "create_category",
        id: draft.id,
        data: draft,
      });
      onNotify(res?.message || "Category saved.");
      setDraft(null);
    } catch (err) {
      onNotify(err?.message || "Failed to save category.", true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="glass-surface flex items-center justify-between rounded-sm p-4">
        <div>
          <h2 className="font-serif text-2xl text-forest">Plant Categories</h2>
          <p className="text-[11.5px] text-forest/60">
            Categories linked to catalog plants cannot be deleted until plants are reassigned.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setDraft({
              label: "",
              slug: "",
              description: "",
              image: "/images/gallery-vines.webp",
              visible: true,
              metaTitle: "",
              metaDescription: "",
              sortOrder: categories.length + 1,
            })
          }
          className="rounded-full bg-forest px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-cream"
        >
          + Add Category
        </button>
      </div>

      <div className="row g-3">
        {categories.map((c) => (
          <div key={c.id} className="col-12 col-md-6">
            <div className="glass-surface flex h-100 items-start justify-between gap-4 rounded-sm p-4">
              <div className="flex items-start gap-3">
                <img src={c.image} alt={c.label} className="h-14 w-14 rounded-sm object-cover" />
                <div>
                  <h3 className="font-serif text-xl text-forest">{c.label}</h3>
                  <p className="text-[11px] text-forest/55">
                    /{c.slug} · {c.plantCount ?? 0} plants · {c.visible ? "Visible" : "Hidden"}
                  </p>
                  <p className="mt-1 text-[12px] text-forest/70">{c.description}</p>
                </div>
              </div>
              <div className="flex shrink-0 flex-col gap-1.5">
                <button
                  type="button"
                  onClick={() => setDraft({ ...c })}
                  className="rounded-full border border-forest/20 px-3 py-1 text-[9.5px] font-semibold uppercase tracking-[0.1em]"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm(`Delete category '${c.label}'?`)) return;
                    try {
                      const res = await onAction({ action: "delete_category", id: c.id });
                      onNotify(res?.message || "Category deleted.");
                    } catch (err) {
                      onNotify(err?.message || "Unable to delete category.", true);
                    }
                  }}
                  className="rounded-full border border-earth/30 px-3 py-1 text-[9.5px] font-semibold uppercase tracking-[0.1em] text-earth"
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
            <h3 className="font-serif text-2xl">{draft.id ? "Edit Category" : "New Category"}</h3>
            <input
              required
              placeholder="Label (e.g. Tropical)"
              value={draft.label}
              onChange={(e) => setDraft({ ...draft, label: e.target.value })}
              className="h-10 w-full rounded-sm border border-forest/20 bg-cream px-3 text-[13px]"
            />
            <input
              placeholder="Slug (auto if blank)"
              value={draft.slug}
              onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
              className="h-10 w-full rounded-sm border border-forest/20 bg-cream px-3 text-[13px]"
            />
            <textarea
              rows={2}
              placeholder="Description"
              value={draft.description}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              className="w-full rounded-sm border border-forest/20 bg-cream p-3 text-[13px]"
            />
            <input
              placeholder="Image path"
              value={draft.image}
              onChange={(e) => setDraft({ ...draft, image: e.target.value })}
              className="h-10 w-full rounded-sm border border-forest/20 bg-cream px-3 text-[13px]"
            />
            <label className="inline-flex items-center gap-2 text-[12px]">
              <input
                type="checkbox"
                checked={Boolean(draft.visible)}
                onChange={(e) => setDraft({ ...draft, visible: e.target.checked })}
              />
              Visible publicly
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setDraft(null)} className="rounded-full border border-forest/20 px-4 py-2 text-[10px] uppercase">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="rounded-full bg-forest px-5 py-2 text-[10px] uppercase text-cream">
                {saving ? "Saving…" : "Save"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
