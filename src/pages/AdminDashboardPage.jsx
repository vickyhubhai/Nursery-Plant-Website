import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  CheckIcon,
  CloseIcon,
  DropIcon,
  LeafIcon,
  MailIcon,
  SunIcon,
} from "@/components/Icons";
import { botanicalEase, SectionTag } from "@/components/Motion";
import {
  adminAction,
  clearStoredAdminToken,
  fetchAdminOverview,
  getStoredAdminToken,
} from "@/services/api";
import { cn } from "@/utils/cn";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "plants", label: "Plant Collection" },
  { id: "gallery", label: "Gallery" },
  { id: "services", label: "Services" },
  { id: "enquiries", label: "Enquiries CRM" },
  { id: "activity", label: "Activity & DB" },
];

const PLANT_CATEGORIES = [
  { id: "tropical", label: "Tropical" },
  { id: "foliage", label: "Foliage" },
  { id: "flowering", label: "Flowering" },
  { id: "succulent", label: "Succulent" },
];

const GALLERY_CATEGORIES = [
  { id: "glasshouse", label: "Under glass" },
  { id: "interiors", label: "Living interiors" },
  { id: "details", label: "Botanical details" },
  { id: "nursery", label: "Nursery life" },
];

const INQUIRY_STATUSES = [
  { id: "new", label: "New", badge: "border-botanical/40 bg-sage/30 text-forest" },
  { id: "in_progress", label: "In Progress", badge: "border-champagne/60 bg-champagne/20 text-forest" },
  { id: "replied", label: "Replied", badge: "border-forest/25 bg-forest/10 text-forest" },
  { id: "archived", label: "Archived", badge: "border-forest/15 bg-transparent text-forest/50" },
];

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
  "/images/gallery-greenhouse.webp",
  "/images/gallery-fern.webp",
  "/images/gallery-interior.webp",
  "/images/gallery-vines.webp",
  "/images/gallery-lily.webp",
  "/images/gallery-gardener.webp",
  "/images/about-nursery.webp",
  "/images/hero-monstera.webp",
  "/images/leaf-shadow.webp",
  "/images/service-arrange.webp",
  "/images/service-consult.webp",
];

function slugifyClient(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function downloadCsv(filename, headers, rows) {
  const escape = (val) => {
    const str = String(val ?? "");
    return `"${str.replace(/"/g, '""')}"`;
  };
  const lines = [
    headers.map(escape).join(","),
    ...rows.map((r) => headers.map((h) => escape(r[h])).join(",")),
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function emptyPlantDraft() {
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
    tagsText: "Easy care, Architectural",
    featured: false,
    beginnerFriendly: true,
    lowLight: false,
    size: "Small–medium",
    careNote: "",
    credit: "Verdant Atelier",
    sortOrder: 0,
  };
}

function plantToDraft(plant) {
  return {
    id: plant.id,
    name: plant.name || "",
    slug: plant.slug || "",
    latin: plant.latin || "",
    image: plant.image || "/images/monstera.webp",
    alt: plant.alt || "",
    blurb: plant.blurb || "",
    description: plant.description || "",
    longDescriptionText: Array.isArray(plant.longDescription)
      ? plant.longDescription.join("\n\n")
      : "",
    difficulty: plant.difficulty || "Easygoing",
    light: plant.light || "",
    water: plant.water || "",
    humidity: plant.humidity || "",
    temperature: plant.temperature || "",
    category: plant.category || "foliage",
    tagsText: Array.isArray(plant.tags) ? plant.tags.join(", ") : "",
    featured: Boolean(plant.featured),
    beginnerFriendly: Boolean(plant.beginnerFriendly),
    lowLight: Boolean(plant.lowLight),
    size: plant.size || "",
    careNote: plant.careNote || "",
    credit: plant.credit || "",
    sortOrder: plant.sortOrder ?? 0,
  };
}

function emptyGalleryDraft() {
  return {
    src: "/images/gallery-greenhouse.webp",
    caption: "",
    location: "The studio",
    alt: "",
    credit: "Verdant Atelier",
    ratio: "landscape",
    category: "interiors",
    sortOrder: 0,
  };
}

function emptyServiceDraft(nextNumber = "06") {
  return {
    number: nextNumber,
    title: "",
    strapline: "",
    description: "",
    image: "/images/service-consult.webp",
    alt: "",
    pointsText: "",
    sortOrder: 0,
  };
}

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const reduce = useReducedMotion();

  const [token] = useState(() => getStoredAdminToken());
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [activeTab, setActiveTab] = useState("overview");

  // Plants filters & selection
  const [plantSearch, setPlantSearch] = useState("");
  const [plantCategoryFilter, setPlantCategoryFilter] = useState("all");
  const [plantQuickFilter, setPlantQuickFilter] = useState("all"); // all | featured | beginner | lowLight
  const [selectedPlantIds, setSelectedPlantIds] = useState([]);

  // Gallery filter
  const [galleryCategoryFilter, setGalleryCategoryFilter] = useState("all");

  // Enquiries CRM state
  const [inquiryStatusFilter, setInquiryStatusFilter] = useState("all");
  const [inquirySearch, setInquirySearch] = useState("");
  const [selectedInquiryId, setSelectedInquiryId] = useState(null);
  const [inquiryDraftStatus, setInquiryDraftStatus] = useState("new");
  const [inquiryDraftNotes, setInquiryDraftNotes] = useState("");
  const [savingInquiry, setSavingInquiry] = useState(false);

  // Modals
  const [plantModal, setPlantModal] = useState(null); // { mode: 'create'|'edit', slugLocked: bool, draft }
  const [plantModalError, setPlantModalError] = useState("");
  const [savingPlant, setSavingPlant] = useState(false);

  const [galleryModal, setGalleryModal] = useState(null); // { mode: 'create'|'edit', draft }
  const [galleryModalError, setGalleryModalError] = useState("");
  const [savingGallery, setSavingGallery] = useState(false);

  const [serviceModal, setServiceModal] = useState(null); // { mode: 'create'|'edit', draft }
  const [serviceModalError, setServiceModalError] = useState("");
  const [savingService, setSavingService] = useState(false);

  const [confirmDelete, setConfirmDelete] = useState(null); // { type, id, ids, label }
  const [deleting, setDeleting] = useState(false);

  const handleUnauthorized = useCallback(() => {
    clearStoredAdminToken();
    navigate("/admin/login", { replace: true });
  }, [navigate]);

  const loadDashboard = useCallback(
    async ({ silent = false } = {}) => {
      if (!token) {
        handleUnauthorized();
        return;
      }

      if (!silent) setLoading(true);
      else setRefreshing(true);
      setError("");

      try {
        const data = await fetchAdminOverview(token);
        setOverview(data);
        if (data?.inquiries?.length > 0) {
          setSelectedInquiryId((prev) =>
            prev && data.inquiries.some((i) => i.id === prev) ? prev : data.inquiries[0].id
          );
        }
      } catch (err) {
        if (err?.status === 401) {
          handleUnauthorized();
          return;
        }
        setError(err?.message || "Failed to load admin studio data.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [token, handleUnauthorized]
  );

  useEffect(() => {
    if (!token) {
      navigate("/admin/login", { replace: true });
      return;
    }
    loadDashboard();
  }, [token, navigate, loadDashboard]);

  useEffect(() => {
    const selected = overview?.inquiries?.find((item) => item.id === selectedInquiryId);
    if (selected) {
      setInquiryDraftStatus(selected.status || "new");
      setInquiryDraftNotes(selected.adminNotes || "");
    }
  }, [overview?.inquiries, selectedInquiryId]);

  useEffect(() => {
    if (!plantModal && !galleryModal && !serviceModal && !confirmDelete) return;
    const onKey = (event) => {
      if (event.key === "Escape") {
        if (!savingPlant) setPlantModal(null);
        if (!savingGallery) setGalleryModal(null);
        if (!savingService) setServiceModal(null);
        if (!deleting) setConfirmDelete(null);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [plantModal, galleryModal, serviceModal, confirmDelete, savingPlant, savingGallery, savingService, deleting]);

  const analytics = overview?.analytics;
  const plants = overview?.plants || [];
  const gallery = overview?.gallery || [];
  const servicesList = overview?.services || [];
  const inquiries = overview?.inquiries || [];
  const logs = overview?.logs || [];

  const filteredPlants = useMemo(() => {
    const term = plantSearch.trim().toLowerCase();
    return plants.filter((p) => {
      if (plantCategoryFilter !== "all" && p.category !== plantCategoryFilter) return false;
      if (plantQuickFilter === "featured" && !p.featured) return false;
      if (plantQuickFilter === "beginner" && !p.beginnerFriendly) return false;
      if (plantQuickFilter === "lowLight" && !p.lowLight) return false;
      if (!term) return true;
      return [p.name, p.latin, p.slug, p.blurb, ...(p.tags || [])]
        .join(" ")
        .toLowerCase()
        .includes(term);
    });
  }, [plants, plantSearch, plantCategoryFilter, plantQuickFilter]);

  const filteredGallery = useMemo(() => {
    if (galleryCategoryFilter === "all") return gallery;
    return gallery.filter((g) => g.category === galleryCategoryFilter);
  }, [gallery, galleryCategoryFilter]);

  const filteredInquiries = useMemo(() => {
    const term = inquirySearch.trim().toLowerCase();
    return inquiries.filter((inq) => {
      if (inquiryStatusFilter !== "all" && (inq.status || "new") !== inquiryStatusFilter) {
        return false;
      }
      if (!term) return true;
      return [inq.name, inq.email, inq.subject, inq.message, inq.plantName || inq.plantSlug || ""]
        .join(" ")
        .toLowerCase()
        .includes(term);
    });
  }, [inquiries, inquiryStatusFilter, inquirySearch]);

  const selectedInquiry = useMemo(
    () => inquiries.find((item) => item.id === selectedInquiryId) || null,
    [inquiries, selectedInquiryId]
  );

  const handleSignOut = () => {
    clearStoredAdminToken();
    navigate("/admin/login", { replace: true });
  };

  const handleToggleFeatured = async (plant) => {
    try {
      const res = await adminAction(token, { action: "toggle_plant_featured", id: plant.id });
      setNotice(res?.message || "Updated featured status.");
      await loadDashboard({ silent: true });
    } catch (err) {
      if (err?.status === 401) return handleUnauthorized();
      setNotice(err?.message || "Could not update featured status.");
    }
  };

  const handleSavePlant = async (event) => {
    event.preventDefault();
    if (!plantModal) return;

    const d = plantModal.draft;
    if (!d.name.trim() || !d.latin.trim() || !d.blurb.trim()) {
      setPlantModalError("Name, Latin name, and Blurb are required.");
      return;
    }

    setSavingPlant(true);
    setPlantModalError("");

    const payload = {
      action: plantModal.mode === "create" ? "create_plant" : "update_plant",
      data: {
        id: d.id,
        name: d.name.trim(),
        slug: d.slug.trim() || slugifyClient(d.name),
        latin: d.latin.trim(),
        image: d.image.trim() || "/images/monstera.webp",
        alt: d.alt.trim() || d.name.trim(),
        blurb: d.blurb.trim(),
        description: d.description.trim() || d.blurb.trim(),
        longDescription: d.longDescriptionText
          .split(/\n{2,}|\n/)
          .map((s) => s.trim())
          .filter(Boolean),
        difficulty: d.difficulty.trim(),
        light: d.light.trim(),
        water: d.water.trim(),
        humidity: d.humidity.trim(),
        temperature: d.temperature.trim(),
        category: d.category,
        tags: d.tagsText
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        featured: Boolean(d.featured),
        beginnerFriendly: Boolean(d.beginnerFriendly),
        lowLight: Boolean(d.lowLight),
        size: d.size.trim(),
        careNote: d.careNote.trim(),
        credit: d.credit.trim(),
        sortOrder: Number(d.sortOrder) || 0,
      },
    };

    try {
      const res = await adminAction(token, payload);
      setPlantModal(null);
      setNotice(res?.message || "Plant saved.");
      await loadDashboard({ silent: true });
    } catch (err) {
      if (err?.status === 401) return handleUnauthorized();
      setPlantModalError(err?.message || "Failed to save plant.");
    } finally {
      setSavingPlant(false);
    }
  };

  const handleSaveGallery = async (event) => {
    event.preventDefault();
    if (!galleryModal) return;

    const d = galleryModal.draft;
    if (!d.src.trim() || !d.caption.trim()) {
      setGalleryModalError("Image path and caption are required.");
      return;
    }

    setSavingGallery(true);
    setGalleryModalError("");

    try {
      const res = await adminAction(token, {
        action: galleryModal.mode === "create" ? "create_gallery" : "update_gallery",
        data: {
          ...d,
          sortOrder: Number(d.sortOrder) || 0,
        },
      });
      setGalleryModal(null);
      setNotice(res?.message || "Gallery photograph saved.");
      await loadDashboard({ silent: true });
    } catch (err) {
      if (err?.status === 401) return handleUnauthorized();
      setGalleryModalError(err?.message || "Failed to save gallery photograph.");
    } finally {
      setSavingGallery(false);
    }
  };

  const handleSaveService = async (event) => {
    event.preventDefault();
    if (!serviceModal) return;

    const d = serviceModal.draft;
    if (!d.number.trim() || !d.title.trim() || !d.description.trim()) {
      setServiceModalError("Number, title, and description are required.");
      return;
    }

    setSavingService(true);
    setServiceModalError("");

    try {
      const res = await adminAction(token, {
        action: serviceModal.mode === "create" ? "create_service" : "update_service",
        data: {
          id: d.id,
          number: d.number.trim(),
          title: d.title.trim(),
          strapline: d.strapline.trim(),
          description: d.description.trim(),
          image: d.image.trim() || "/images/service-consult.webp",
          alt: d.alt.trim() || d.title.trim(),
          points: String(d.pointsText || "")
            .split(",")
            .map((p) => p.trim())
            .filter(Boolean),
          sortOrder: Number(d.sortOrder) || 0,
        },
      });
      setServiceModal(null);
      setNotice(res?.message || "Service saved.");
      await loadDashboard({ silent: true });
    } catch (err) {
      if (err?.status === 401) return handleUnauthorized();
      setServiceModalError(err?.message || "Failed to save service.");
    } finally {
      setSavingService(false);
    }
  };

  const handleSaveInquiry = async (event) => {
    event.preventDefault();
    if (!selectedInquiry) return;

    setSavingInquiry(true);
    try {
      const res = await adminAction(token, {
        action: "update_inquiry",
        id: selectedInquiry.id,
        status: inquiryDraftStatus,
        adminNotes: inquiryDraftNotes,
      });
      setNotice(res?.message || "Enquiry updated.");
      await loadDashboard({ silent: true });
    } catch (err) {
      if (err?.status === 401) return handleUnauthorized();
      setNotice(err?.message || "Unable to update enquiry.");
    } finally {
      setSavingInquiry(false);
    }
  };

  const handleExecuteDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);

    try {
      let body;
      if (confirmDelete.type === "plant") {
        body = { action: "delete_plant", id: confirmDelete.id };
      } else if (confirmDelete.type === "bulk_plants") {
        body = { action: "bulk_delete_plants", ids: confirmDelete.ids };
      } else if (confirmDelete.type === "gallery") {
        body = { action: "delete_gallery", id: confirmDelete.id };
      } else if (confirmDelete.type === "service") {
        body = { action: "delete_service", id: confirmDelete.id };
      } else if (confirmDelete.type === "inquiry") {
        body = { action: "delete_inquiry", id: confirmDelete.id };
      }

      const res = await adminAction(token, body);
      if (confirmDelete.type === "bulk_plants") {
        setSelectedPlantIds([]);
      }
      setConfirmDelete(null);
      setNotice(res?.message || "Deleted.");
      await loadDashboard({ silent: true });
    } catch (err) {
      if (err?.status === 401) return handleUnauthorized();
      setNotice(err?.message || "Delete failed.");
      setConfirmDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  const togglePlantSelection = (id) => {
    setSelectedPlantIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleAllFilteredPlants = () => {
    const visibleIds = filteredPlants.map((p) => p.id);
    const allSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedPlantIds.includes(id));
    if (allSelected) {
      setSelectedPlantIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedPlantIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  };

  return (
    <div className="min-h-screen bg-ivory pb-24 pt-[92px] sm:pt-[108px]">
      {/* Studio Command Top Bar */}
      <div className="border-y border-forest/12 bg-cream">
        <div className="container-edge flex flex-col gap-4 py-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2.5 text-[9px] font-semibold uppercase tracking-[0.2em] text-botanical">
              <LeafIcon className="h-3.5 w-3.5" />
              <span>Verdant Studio Admin</span>
              {overview?.admin?.email && (
                <>
                  <span className="text-forest/25">·</span>
                  <span className="text-forest/55">{overview.admin.email}</span>
                </>
              )}
            </div>
            <h1 className="mt-1 font-serif text-[clamp(1.9rem,3.4vw,2.8rem)] leading-none text-forest">
              Atelier <span className="italic-accent text-botanical">Dashboard.</span>
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => loadDashboard({ silent: true })}
              disabled={refreshing || loading}
              className="rounded-full border border-forest/20 px-4 py-2 text-[9px] font-semibold uppercase tracking-[0.14em] text-forest transition-colors hover:border-forest hover:bg-forest hover:text-cream disabled:opacity-45"
            >
              {refreshing ? "Syncing…" : "Sync live data"}
            </button>
            <Link
              to="/db"
              className="inline-flex items-center gap-1 rounded-full border border-forest/20 px-4 py-2 text-[9px] font-semibold uppercase tracking-[0.14em] text-forest transition-colors hover:border-forest hover:bg-forest hover:text-cream"
            >
              <span>DB Inspector</span>
              <ArrowUpRight className="h-3 w-3" />
            </Link>
            <Link
              to="/products"
              className="inline-flex items-center gap-1 rounded-full border border-forest/20 px-4 py-2 text-[9px] font-semibold uppercase tracking-[0.14em] text-forest transition-colors hover:border-forest hover:bg-forest hover:text-cream"
            >
              <span>Live Catalogue</span>
              <ArrowUpRight className="h-3 w-3" />
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="rounded-full bg-earth px-4 py-2 text-[9px] font-semibold uppercase tracking-[0.14em] text-cream transition-opacity hover:opacity-90"
            >
              Sign out
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="container-edge border-t border-forest/10">
          <div className="no-scrollbar -mx-1 flex items-center gap-1.5 overflow-x-auto px-1 py-3">
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              const badge =
                tab.id === "enquiries" && (analytics?.newInquiries || 0) > 0
                  ? analytics.newInquiries
                  : null;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  aria-pressed={active}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-[9.5px] font-semibold uppercase tracking-[0.14em] transition-colors",
                    active
                      ? "border-forest bg-forest text-cream"
                      : "border-forest/15 text-forest/60 hover:border-forest/40 hover:text-forest"
                  )}
                >
                  <span>{tab.label}</span>
                  {badge !== null && (
                    <span
                      className={cn(
                        "rounded-full px-1.5 py-0.5 text-[8px] font-bold leading-none",
                        active ? "bg-sage text-forest" : "bg-botanical text-cream"
                      )}
                    >
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="container-edge mt-6">
        {notice && (
          <div
            role="status"
            className="mb-6 flex items-center justify-between gap-4 border border-botanical/25 bg-sage/20 px-4 py-3 text-[12px] text-forest"
          >
            <span className="flex items-center gap-2">
              <CheckIcon className="h-4 w-4 shrink-0 text-botanical" />
              {notice}
            </span>
            <button
              type="button"
              onClick={() => setNotice("")}
              aria-label="Dismiss notice"
              className="text-forest/50 hover:text-forest"
            >
              <CloseIcon className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {loading ? (
          <div aria-busy="true" aria-label="Loading studio dashboard" className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-32 animate-pulse border border-forest/10 bg-cream motion-reduce:animate-none"
                />
              ))}
            </div>
            <div className="h-72 animate-pulse border border-forest/10 bg-cream motion-reduce:animate-none" />
          </div>
        ) : error ? (
          <div role="alert" className="border border-earth/30 bg-cream p-10 text-center">
            <LeafIcon className="mx-auto h-8 w-8 text-earth/60" />
            <p className="mt-3 font-serif text-2xl text-forest">Unable to load dashboard</p>
            <p className="mt-2 text-[12px] text-forest/60">{error}</p>
            <button
              type="button"
              onClick={() => loadDashboard()}
              className="mt-5 rounded-full bg-forest px-5 py-2.5 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-cream"
            >
              Retry
            </button>
          </div>
        ) : (
          <>
            {/* OVERVIEW TAB */}
            {activeTab === "overview" && (
              <div className="space-y-10">
                {/* KPI Grid */}
                <div className="grid gap-px overflow-hidden rounded-sm border border-forest/12 bg-forest/12 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="bg-cream p-6">
                    <span className="eyebrow text-[8px] text-forest/45">Living Collection</span>
                    <p className="mt-2 font-serif text-4xl text-forest">
                      {analytics?.totalPlants ?? 0}
                    </p>
                    <p className="mt-1.5 text-[11px] text-forest/55">
                      {analytics?.featuredPlants ?? 0} featured · {analytics?.beginnerPlants ?? 0} beginner-friendly
                    </p>
                  </div>

                  <div className="bg-cream p-6">
                    <span className="eyebrow text-[8px] text-forest/45">Gallery Archive</span>
                    <p className="mt-2 font-serif text-4xl text-forest">
                      {analytics?.totalGallery ?? 0}
                    </p>
                    <p className="mt-1.5 text-[11px] text-forest/55">
                      {Object.keys(analytics?.galleryByCategory || {}).length} active visual themes
                    </p>
                  </div>

                  <div className="bg-cream p-6">
                    <span className="eyebrow text-[8px] text-forest/45">Studio Enquiries</span>
                    <p className="mt-2 font-serif text-4xl text-forest">
                      {analytics?.totalInquiries ?? 0}
                    </p>
                    <p className="mt-1.5 text-[11px] text-forest/55">
                      <strong className="font-semibold text-botanical">
                        {analytics?.newInquiries ?? 0} unread
                      </strong>{" "}
                      · {analytics?.recent7DaysInquiries ?? 0} in last 7 days
                    </p>
                  </div>

                  <div className="bg-cream p-6">
                    <span className="eyebrow text-[8px] text-forest/45">PostgreSQL Size</span>
                    <p className="mt-2 font-serif text-4xl text-forest">
                      {analytics?.databaseSizePretty || "—"}
                    </p>
                    <p className="mt-1.5 text-[11px] text-forest/55">
                      DB: {analytics?.databaseName || "postgres"}
                    </p>
                  </div>
                </div>

                {/* Analytics Charts + Breakdown */}
                <div className="grid gap-6 lg:grid-cols-12">
                  <div className="border border-forest/12 bg-cream p-6 lg:col-span-6">
                    <SectionTag index="01" className="mb-3">
                      Collection Mix
                    </SectionTag>
                    <h2 className="font-serif text-2xl text-forest">Plants by Category</h2>
                    <div className="mt-5 space-y-3.5">
                      {PLANT_CATEGORIES.map((cat) => {
                        const count = analytics?.plantsByCategory?.[cat.id] || 0;
                        const pct =
                          (analytics?.totalPlants || 0) > 0
                            ? Math.round((count / analytics.totalPlants) * 100)
                            : 0;
                        return (
                          <div key={cat.id}>
                            <div className="mb-1 flex items-center justify-between text-[11.5px]">
                              <span className="font-medium text-forest">{cat.label}</span>
                              <span className="tabular-nums text-forest/55">
                                {count} ({pct}%)
                              </span>
                            </div>
                            <div className="h-2 overflow-hidden rounded-full bg-forest/10">
                              <div
                                className="h-full rounded-full bg-botanical transition-all duration-500"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="border border-forest/12 bg-cream p-6 lg:col-span-6">
                    <SectionTag index="02" className="mb-3">
                      Enquiry Pipeline
                    </SectionTag>
                    <h2 className="font-serif text-2xl text-forest">Inbox Status &amp; Top Plants</h2>
                    <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {INQUIRY_STATUSES.map((st) => (
                        <div key={st.id} className="border border-forest/10 bg-ivory p-3">
                          <span className="text-[8.5px] font-semibold uppercase tracking-[0.14em] text-forest/45">
                            {st.label}
                          </span>
                          <p className="mt-1 font-serif text-2xl text-forest">
                            {analytics?.inquiriesByStatus?.[st.id] ?? 0}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="mt-5 border-t border-forest/10 pt-4">
                      <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/45">
                        Most Enquired Plants
                      </p>
                      {Object.keys(analytics?.topEnquiredPlants || {}).length === 0 ? (
                        <p className="mt-2 text-[11.5px] italic text-forest/45">
                          No plant-specific enquiries recorded yet.
                        </p>
                      ) : (
                        <div className="mt-2.5 flex flex-wrap gap-2">
                          {Object.entries(analytics.topEnquiredPlants).map(([name, count]) => (
                            <span
                              key={name}
                              className="rounded-full border border-forest/15 bg-ivory px-3 py-1 text-[11px] text-forest"
                            >
                              {name} <strong className="ml-1 text-botanical">×{count}</strong>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Recent Enquiries + Quick Actions */}
                <div className="grid gap-6 lg:grid-cols-12">
                  <div className="border border-forest/12 bg-cream p-6 lg:col-span-7">
                    <div className="flex items-center justify-between gap-4">
                      <h2 className="font-serif text-2xl text-forest">Recent Enquiries</h2>
                      <button
                        type="button"
                        onClick={() => setActiveTab("enquiries")}
                        className="text-[9px] font-semibold uppercase tracking-[0.14em] text-botanical underline underline-offset-4"
                      >
                        Open CRM Inbox
                      </button>
                    </div>
                    {inquiries.length === 0 ? (
                      <p className="mt-4 text-[12px] italic text-forest/50">No enquiries yet.</p>
                    ) : (
                      <div className="mt-4 divide-y divide-forest/10">
                        {inquiries.slice(0, 5).map((inq) => (
                          <button
                            key={inq.id}
                            type="button"
                            onClick={() => {
                              setSelectedInquiryId(inq.id);
                              setActiveTab("enquiries");
                            }}
                            className="flex w-full items-start justify-between gap-4 py-3 text-left transition-colors hover:bg-ivory/60"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-[12.5px] font-medium text-forest">
                                {inq.subject}
                              </p>
                              <p className="mt-0.5 truncate text-[11px] text-forest/55">
                                {inq.name} ({inq.email})
                              </p>
                            </div>
                            <span className="shrink-0 rounded-full border border-forest/15 px-2.5 py-0.5 text-[8.5px] font-semibold uppercase tracking-[0.12em] text-forest/65">
                              {inq.status || "new"}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="border border-forest/12 bg-cream p-6 lg:col-span-5">
                    <div className="flex items-center justify-between gap-4">
                      <h2 className="font-serif text-2xl text-forest">Recent Activity</h2>
                      <button
                        type="button"
                        onClick={() => setActiveTab("activity")}
                        className="text-[9px] font-semibold uppercase tracking-[0.14em] text-botanical underline underline-offset-4"
                      >
                        View all
                      </button>
                    </div>
                    <div className="mt-4 divide-y divide-forest/10">
                      {logs.slice(0, 6).map((log) => (
                        <div key={log.id} className="py-2.5">
                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <span className="font-semibold uppercase tracking-[0.1em] text-botanical">
                              {log.action.replace(/_/g, " ")}
                            </span>
                            <span className="text-[10px] text-forest/40">
                              {log.createdAt ? new Date(log.createdAt).toLocaleDateString() : ""}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[11.5px] text-forest/70">{log.details}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* PLANTS TAB */}
            {activeTab === "plants" && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="font-serif text-3xl text-forest">
                      Plant Collection ({filteredPlants.length})
                    </h2>
                    <p className="text-[11.5px] text-forest/55">
                      Add, edit, toggle featured status, bulk delete, or export the live catalogue.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {selectedPlantIds.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmDelete({
                            type: "bulk_plants",
                            ids: selectedPlantIds,
                            label: `${selectedPlantIds.length} selected plant(s)`,
                          })
                        }
                        className="rounded-full bg-earth px-4 py-2 text-[9px] font-semibold uppercase tracking-[0.14em] text-cream"
                      >
                        Delete Selected ({selectedPlantIds.length})
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        downloadCsv(
                          "verdant-plants.csv",
                          ["id", "slug", "name", "latin", "category", "difficulty", "light", "water", "featured", "beginnerFriendly", "lowLight"],
                          filteredPlants
                        )
                      }
                      className="rounded-full border border-forest/20 px-4 py-2 text-[9px] font-semibold uppercase tracking-[0.14em] text-forest hover:border-forest"
                    >
                      Export CSV
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPlantModalError("");
                        setPlantModal({ mode: "create", slugLocked: false, draft: emptyPlantDraft() });
                      }}
                      className="rounded-full bg-forest px-5 py-2.5 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-cream hover:bg-botanical"
                    >
                      + Add Plant
                    </button>
                  </div>
                </div>

                {/* Filters */}
                <div className="flex flex-col gap-4 border-y border-forest/12 py-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex flex-wrap items-center gap-2">
                    {[{ id: "all", label: "All Categories" }, ...PLANT_CATEGORIES].map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setPlantCategoryFilter(cat.id)}
                        className={cn(
                          "rounded-full border px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.12em]",
                          plantCategoryFilter === cat.id
                            ? "border-forest bg-forest text-cream"
                            : "border-forest/15 text-forest/60 hover:border-forest/40"
                        )}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <select
                      aria-label="Quick attribute filter"
                      value={plantQuickFilter}
                      onChange={(e) => setPlantQuickFilter(e.target.value)}
                      className="h-9 border-b border-forest/20 bg-transparent pr-3 text-[9.5px] font-semibold uppercase tracking-[0.12em] text-forest/70 outline-none"
                    >
                      <option value="all">All attributes</option>
                      <option value="featured">Featured only</option>
                      <option value="beginner">Beginner-friendly</option>
                      <option value="lowLight">Low light tolerant</option>
                    </select>

                    <input
                      type="search"
                      value={plantSearch}
                      onChange={(e) => setPlantSearch(e.target.value)}
                      placeholder="Search plants…"
                      className="h-9 w-52 border-b border-forest/20 bg-transparent text-[12.5px] text-forest outline-none focus:border-botanical"
                    />
                  </div>
                </div>

                {/* Plants Table */}
                <div className="overflow-x-auto border border-forest/12 bg-cream">
                  <table className="w-full min-w-[820px] border-collapse text-left">
                    <thead>
                      <tr className="border-b border-forest/12 text-[8.5px] font-semibold uppercase tracking-[0.15em] text-forest/50">
                        <th className="w-10 px-4 py-3">
                          <input
                            type="checkbox"
                            aria-label="Select all visible plants"
                            checked={
                              filteredPlants.length > 0 &&
                              filteredPlants.every((p) => selectedPlantIds.includes(p.id))
                            }
                            onChange={toggleAllFilteredPlants}
                            className="h-4 w-4 accent-botanical"
                          />
                        </th>
                        <th className="px-4 py-3">Plant</th>
                        <th className="px-4 py-3">Category</th>
                        <th className="px-4 py-3">Care Rhythm</th>
                        <th className="px-4 py-3">Featured</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-forest/10 text-[12px] text-forest">
                      {filteredPlants.map((plant) => (
                        <tr key={plant.id} className="hover:bg-ivory/60">
                          <td className="px-4 py-3">
                            <input
                              type="checkbox"
                              aria-label={`Select ${plant.name}`}
                              checked={selectedPlantIds.includes(plant.id)}
                              onChange={() => togglePlantSelection(plant.id)}
                              className="h-4 w-4 accent-botanical"
                            />
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <img
                                src={plant.image}
                                alt={plant.name}
                                className="h-12 w-10 shrink-0 rounded-sm object-cover bg-sage-soft"
                              />
                              <div>
                                <p className="font-serif text-lg leading-tight text-forest">
                                  {plant.name}
                                </p>
                                <p className="text-[11px] italic text-forest/50">{plant.latin}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span className="rounded-full border border-forest/15 px-2.5 py-1 text-[8.5px] font-semibold uppercase tracking-[0.12em] text-forest/70">
                              {plant.categoryLabel}
                            </span>
                            <p className="mt-1 text-[10px] text-forest/45">{plant.difficulty}</p>
                          </td>
                          <td className="px-4 py-3 text-[11px] text-forest/65">
                            <div className="flex items-center gap-1.5">
                              <SunIcon className="h-3.5 w-3.5 text-botanical" />
                              <span>{plant.light}</span>
                            </div>
                            <div className="mt-1 flex items-center gap-1.5">
                              <DropIcon className="h-3.5 w-3.5 text-botanical" />
                              <span>{plant.water}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              onClick={() => handleToggleFeatured(plant)}
                              aria-pressed={plant.featured}
                              className={cn(
                                "rounded-full border px-3 py-1 text-[8.5px] font-semibold uppercase tracking-[0.12em] transition-colors",
                                plant.featured
                                  ? "border-botanical bg-botanical text-cream"
                                  : "border-forest/20 text-forest/50 hover:border-forest"
                              )}
                            >
                              {plant.featured ? "Featured" : "Standard"}
                            </button>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setPlantModalError("");
                                  setPlantModal({
                                    mode: "edit",
                                    slugLocked: true,
                                    draft: plantToDraft(plant),
                                  });
                                }}
                                className="rounded-full border border-forest/20 px-3 py-1 text-[8.5px] font-semibold uppercase tracking-[0.12em] text-forest hover:bg-forest hover:text-cream"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const clone = plantToDraft(plant);
                                  delete clone.id;
                                  clone.name = `${plant.name} Copy`;
                                  clone.slug = `${plant.slug}-copy`;
                                  setPlantModalError("");
                                  setPlantModal({ mode: "create", slugLocked: false, draft: clone });
                                }}
                                className="rounded-full border border-botanical/30 px-3 py-1 text-[8.5px] font-semibold uppercase tracking-[0.12em] text-botanical hover:bg-botanical hover:text-cream"
                              >
                                Copy
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmDelete({
                                    type: "plant",
                                    id: plant.id,
                                    label: plant.name,
                                  })
                                }
                                className="rounded-full border border-earth/30 px-3 py-1 text-[8.5px] font-semibold uppercase tracking-[0.12em] text-earth hover:bg-earth hover:text-cream"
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
              </div>
            )}

            {/* GALLERY TAB */}
            {activeTab === "gallery" && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="font-serif text-3xl text-forest">
                      Gallery Frames ({filteredGallery.length})
                    </h2>
                    <p className="text-[11.5px] text-forest/55">
                      Curate photographs, captions, aspect ratios, and locations.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setGalleryModalError("");
                      setGalleryModal({ mode: "create", draft: emptyGalleryDraft() });
                    }}
                    className="rounded-full bg-forest px-5 py-2.5 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-cream hover:bg-botanical"
                  >
                    + Add Frame
                  </button>
                </div>

                <div className="flex flex-wrap gap-2 border-y border-forest/12 py-4">
                  {[{ id: "all", label: "All photographs" }, ...GALLERY_CATEGORIES].map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setGalleryCategoryFilter(cat.id)}
                      className={cn(
                        "rounded-full border px-3.5 py-1.5 text-[9px] font-semibold uppercase tracking-[0.12em]",
                        galleryCategoryFilter === cat.id
                          ? "border-forest bg-forest text-cream"
                          : "border-forest/15 text-forest/60 hover:border-forest/40"
                      )}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredGallery.map((frame) => (
                    <div key={frame.id} className="flex flex-col border border-forest/12 bg-cream">
                      <div className="relative aspect-[4/3] overflow-hidden bg-sage-soft">
                        <img
                          src={frame.src}
                          alt={frame.alt}
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute left-3 top-3 rounded-full bg-forest/80 px-2.5 py-1 text-[8px] font-semibold uppercase tracking-[0.14em] text-cream">
                          {frame.category} · {frame.ratio}
                        </span>
                      </div>
                      <div className="flex flex-1 flex-col justify-between p-4">
                        <div>
                          <p className="text-[9px] uppercase tracking-[0.14em] text-botanical">
                            {frame.location}
                          </p>
                          <h3 className="mt-1 font-serif text-xl text-forest">{frame.caption}</h3>
                          <p className="mt-1 text-[10.5px] text-forest/50">{frame.credit}</p>
                        </div>
                        <div className="mt-4 flex items-center justify-end gap-2 border-t border-forest/10 pt-3">
                          <button
                            type="button"
                            onClick={() => {
                              setGalleryModalError("");
                              setGalleryModal({ mode: "edit", draft: { ...frame } });
                            }}
                            className="rounded-full border border-forest/20 px-3 py-1 text-[8.5px] font-semibold uppercase tracking-[0.12em] text-forest hover:bg-forest hover:text-cream"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmDelete({
                                type: "gallery",
                                id: frame.id,
                                label: frame.caption,
                              })
                            }
                            className="rounded-full border border-earth/30 px-3 py-1 text-[8.5px] font-semibold uppercase tracking-[0.12em] text-earth hover:bg-earth hover:text-cream"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SERVICES TAB */}
            {activeTab === "services" && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="font-serif text-3xl text-forest">
                      Studio Services ({servicesList.length})
                    </h2>
                    <p className="text-[11.5px] text-forest/55">
                      Manage consultation, care guidance, and greenery styling offerings.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setServiceModalError("");
                      const nextNum = String(servicesList.length + 1).padStart(2, "0");
                      setServiceModal({ mode: "create", draft: emptyServiceDraft(nextNum) });
                    }}
                    className="rounded-full bg-forest px-5 py-2.5 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-cream hover:bg-botanical"
                  >
                    + Add Service
                  </button>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  {servicesList.map((svc) => (
                    <div key={svc.id} className="flex flex-col border border-forest/12 bg-cream">
                      <div className="flex items-start gap-4 p-5">
                        <img
                          src={svc.image}
                          alt={svc.alt}
                          className="h-20 w-24 shrink-0 rounded-sm object-cover bg-sage-soft"
                        />
                        <div className="min-w-0 flex-1">
                          <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-botanical">
                            {svc.number} · {svc.strapline}
                          </span>
                          <h3 className="mt-1 font-serif text-2xl text-forest">{svc.title}</h3>
                          <p className="mt-2 line-clamp-3 text-[12px] leading-relaxed text-forest/65">
                            {svc.description}
                          </p>
                        </div>
                      </div>
                      <div className="mt-auto flex items-center justify-end gap-2 border-t border-forest/10 px-5 py-3">
                        <button
                          type="button"
                          onClick={() => {
                            setServiceModalError("");
                            setServiceModal({
                              mode: "edit",
                              draft: {
                                ...svc,
                                pointsText: Array.isArray(svc.points) ? svc.points.join(", ") : "",
                              },
                            });
                          }}
                          className="rounded-full border border-forest/20 px-3 py-1 text-[8.5px] font-semibold uppercase tracking-[0.12em] text-forest hover:bg-forest hover:text-cream"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmDelete({
                              type: "service",
                              id: svc.id,
                              label: svc.title,
                            })
                          }
                          className="rounded-full border border-earth/30 px-3 py-1 text-[8.5px] font-semibold uppercase tracking-[0.12em] text-earth hover:bg-earth hover:text-cream"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ENQUIRIES CRM TAB */}
            {activeTab === "enquiries" && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="font-serif text-3xl text-forest">
                      Enquiries CRM ({filteredInquiries.length})
                    </h2>
                    <p className="text-[11.5px] text-forest/55">
                      Review studio enquiries, track response status, and save internal notes.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      downloadCsv(
                        "verdant-enquiries.csv",
                        ["id", "name", "email", "subject", "status", "plantSlug", "message", "adminNotes", "createdAt"],
                        filteredInquiries
                      )
                    }
                    className="rounded-full border border-forest/20 px-4 py-2 text-[9px] font-semibold uppercase tracking-[0.14em] text-forest hover:border-forest"
                  >
                    Export CSV
                  </button>
                </div>

                <div className="flex flex-col gap-3 border-y border-forest/12 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap gap-2">
                    {[{ id: "all", label: "All" }, ...INQUIRY_STATUSES].map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setInquiryStatusFilter(st.id)}
                        className={cn(
                          "rounded-full border px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.12em]",
                          inquiryStatusFilter === st.id
                            ? "border-forest bg-forest text-cream"
                            : "border-forest/15 text-forest/60 hover:border-forest/40"
                        )}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                  <input
                    type="search"
                    value={inquirySearch}
                    onChange={(e) => setInquirySearch(e.target.value)}
                    placeholder="Search sender, email or subject…"
                    className="h-9 w-full border-b border-forest/20 bg-transparent text-[12.5px] text-forest outline-none focus:border-botanical sm:w-64"
                  />
                </div>

                <div className="grid gap-6 lg:grid-cols-12">
                  {/* Left inbox list */}
                  <div className="divide-y divide-forest/10 border border-forest/12 bg-cream lg:col-span-5">
                    {filteredInquiries.length === 0 ? (
                      <div className="p-10 text-center text-[12px] italic text-forest/50">
                        No enquiries match your filter.
                      </div>
                    ) : (
                      filteredInquiries.map((inq) => {
                        const active = selectedInquiry?.id === inq.id;
                        const statusObj =
                          INQUIRY_STATUSES.find((s) => s.id === (inq.status || "new")) ||
                          INQUIRY_STATUSES[0];
                        return (
                          <button
                            key={inq.id}
                            type="button"
                            onClick={() => setSelectedInquiryId(inq.id)}
                            className={cn(
                              "block w-full p-4 text-left transition-colors",
                              active ? "bg-ivory" : "hover:bg-ivory/50"
                            )}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-semibold text-forest">
                                {inq.name}
                              </span>
                              <span
                                className={cn(
                                  "rounded-full border px-2 py-0.5 text-[8px] font-semibold uppercase tracking-[0.12em]",
                                  statusObj.badge
                                )}
                              >
                                {statusObj.label}
                              </span>
                            </div>
                            <p className="mt-1 truncate font-serif text-lg text-forest">
                              {inq.subject}
                            </p>
                            <p className="mt-1 truncate text-[11px] text-forest/55">{inq.message}</p>
                            <p className="mt-1.5 text-[9.5px] text-forest/40">
                              {inq.createdAt ? new Date(inq.createdAt).toLocaleString() : ""}
                            </p>
                          </button>
                        );
                      })
                    )}
                  </div>

                  {/* Right detail & CRM panel */}
                  <div className="border border-forest/12 bg-cream p-6 lg:col-span-7">
                    {!selectedInquiry ? (
                      <div className="py-16 text-center text-[12px] italic text-forest/50">
                        Select an enquiry from the inbox to view details and update status.
                      </div>
                    ) : (
                      <div className="space-y-5">
                        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-forest/12 pb-4">
                          <div>
                            <span className="eyebrow text-[8px] text-botanical">
                              Enquiry #{String(selectedInquiry.id).padStart(4, "0")}
                            </span>
                            <h3 className="mt-1 font-serif text-2xl text-forest">
                              {selectedInquiry.subject}
                            </h3>
                            <p className="mt-1 text-[12px] text-forest/65">
                              From <strong>{selectedInquiry.name}</strong> (
                              <a
                                href={`mailto:${selectedInquiry.email}?subject=${encodeURIComponent(
                                  `Re: ${selectedInquiry.subject}`
                                )}`}
                                className="underline underline-offset-2 hover:text-botanical"
                              >
                                {selectedInquiry.email}
                              </a>
                              )
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <a
                              href={`mailto:${selectedInquiry.email}?subject=${encodeURIComponent(
                                `Re: ${selectedInquiry.subject}`
                              )}`}
                              className="inline-flex items-center gap-1.5 rounded-full border border-forest/20 px-3.5 py-2 text-[9px] font-semibold uppercase tracking-[0.12em] text-forest hover:bg-forest hover:text-cream"
                            >
                              <MailIcon className="h-3.5 w-3.5" />
                              Reply
                            </a>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDelete({
                                  type: "inquiry",
                                  id: selectedInquiry.id,
                                  label: selectedInquiry.subject,
                                })
                              }
                              className="rounded-full border border-earth/30 px-3.5 py-2 text-[9px] font-semibold uppercase tracking-[0.12em] text-earth hover:bg-earth hover:text-cream"
                            >
                              Delete
                            </button>
                          </div>
                        </div>

                        {selectedInquiry.plantSlug && (
                          <div className="flex items-center justify-between rounded-sm bg-sage/20 px-3.5 py-2.5 text-[11px] text-forest">
                            <span>
                              Linked plant:{" "}
                              <strong>{selectedInquiry.plantName || selectedInquiry.plantSlug}</strong>
                            </span>
                            <Link
                              to={`/products/${selectedInquiry.plantSlug}`}
                              className="text-[9.5px] font-semibold uppercase tracking-[0.12em] text-botanical underline"
                            >
                              View plant
                            </Link>
                          </div>
                        )}

                        <div className="border border-forest/10 bg-ivory p-4 text-[13px] leading-relaxed whitespace-pre-wrap text-forest/85">
                          {selectedInquiry.message}
                        </div>

                        <form onSubmit={handleSaveInquiry} className="space-y-4 border-t border-forest/12 pt-4">
                          <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                              <label
                                htmlFor="crm-status"
                                className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/55"
                              >
                                Status
                              </label>
                              <select
                                id="crm-status"
                                value={inquiryDraftStatus}
                                onChange={(e) => setInquiryDraftStatus(e.target.value)}
                                className="h-10 w-full border border-forest/20 bg-ivory px-3 text-[12px] text-forest outline-none focus:border-botanical"
                              >
                                {INQUIRY_STATUSES.map((st) => (
                                  <option key={st.id} value={st.id}>
                                    {st.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div className="flex items-end text-[10.5px] text-forest/45">
                              Received:{" "}
                              {selectedInquiry.createdAt
                                ? new Date(selectedInquiry.createdAt).toLocaleString()
                                : "Unknown"}
                            </div>
                          </div>

                          <div>
                            <label
                              htmlFor="crm-notes"
                              className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/55"
                            >
                              Internal Studio Notes
                            </label>
                            <textarea
                              id="crm-notes"
                              rows={3}
                              value={inquiryDraftNotes}
                              onChange={(e) => setInquiryDraftNotes(e.target.value)}
                              placeholder="Record follow-up dates, care advice shared, or consultation schedule…"
                              className="w-full border border-forest/20 bg-ivory px-3 py-2 text-[12.5px] text-forest outline-none focus:border-botanical"
                            />
                          </div>

                          <div className="flex justify-end">
                            <button
                              type="submit"
                              disabled={savingInquiry}
                              className="rounded-full bg-forest px-5 py-2 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-cream hover:bg-botanical disabled:opacity-50"
                            >
                              {savingInquiry ? "Saving…" : "Save CRM Update"}
                            </button>
                          </div>
                        </form>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ACTIVITY & DB TAB */}
            {activeTab === "activity" && (
              <div className="space-y-8">
                <div className="flex flex-wrap items-center justify-between gap-4 border border-forest/12 bg-cream p-6">
                  <div>
                    <h2 className="font-serif text-2xl text-forest">
                      PostgreSQL Table Footprint ({analytics?.databaseSizePretty})
                    </h2>
                    <p className="mt-1 text-[11.5px] text-forest/55">
                      For raw row-level table inspection and workspace file sizes, open the DB Inspector.
                    </p>
                  </div>
                  <Link
                    to="/db"
                    className="rounded-full bg-forest px-5 py-2.5 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-cream hover:bg-botanical"
                  >
                    Open /db Inspector
                  </Link>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {(analytics?.tableSizes || []).map((t) => (
                    <div key={t.name} className="border border-forest/12 bg-cream p-5">
                      <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/45">
                        public.{t.name}
                      </span>
                      <p className="mt-2 font-serif text-2xl text-forest">{t.total_pretty}</p>
                      <p className="mt-1 text-[10.5px] text-forest/45">
                        {Number(t.total_bytes || 0).toLocaleString()} bytes
                      </p>
                    </div>
                  ))}
                </div>

                <div>
                  <h3 className="font-serif text-2xl text-forest">Admin Audit Log</h3>
                  <div className="mt-4 overflow-x-auto border border-forest/12 bg-cream">
                    <table className="w-full min-w-[680px] border-collapse text-left">
                      <thead>
                        <tr className="border-b border-forest/12 text-[8.5px] font-semibold uppercase tracking-[0.15em] text-forest/45">
                          <th className="px-4 py-3">Action</th>
                          <th className="px-4 py-3">Details</th>
                          <th className="px-4 py-3">Entity</th>
                          <th className="px-4 py-3">Admin</th>
                          <th className="px-4 py-3 text-right">Timestamp</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-forest/10 text-[12px] text-forest">
                        {logs.map((log) => (
                          <tr key={log.id} className="hover:bg-ivory/60">
                            <td className="px-4 py-2.5 font-semibold uppercase tracking-[0.08em] text-[10px] text-botanical">
                              {log.action.replace(/_/g, " ")}
                            </td>
                            <td className="px-4 py-2.5">{log.details}</td>
                            <td className="px-4 py-2.5 text-[11px] text-forest/60">
                              {log.entityType || "—"} {log.entityId ? `#${log.entityId}` : ""}
                            </td>
                            <td className="px-4 py-2.5 text-[11px] text-forest/65">{log.adminEmail}</td>
                            <td className="px-4 py-2.5 text-right text-[11px] text-forest/50">
                              {log.createdAt ? new Date(log.createdAt).toLocaleString() : ""}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* PLANT CREATE / EDIT MODAL */}
      <AnimatePresence>
        {plantModal && (
          <motion.div
            className="fixed inset-0 z-[115] flex items-center justify-center bg-forest/70 px-4 py-6 backdrop-blur-sm"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduce ? undefined : { opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="plant-modal-title"
          >
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: 8 }}
              transition={{ duration: 0.25, ease: botanicalEase }}
              className="flex max-h-[90vh] w-full max-w-3xl flex-col border border-forest/15 bg-ivory shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-forest/12 px-6 py-4">
                <div>
                  <span className="eyebrow text-[8px] text-botanical">Plant Catalogue</span>
                  <h3 id="plant-modal-title" className="mt-1 font-serif text-2xl text-forest">
                    {plantModal.mode === "create"
                      ? "Add New Plant"
                      : `Edit ${plantModal.draft.name}`}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => !savingPlant && setPlantModal(null)}
                  aria-label="Close plant modal"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-forest/15 text-forest/60 hover:bg-forest hover:text-cream"
                >
                  <CloseIcon className="h-3.5 w-3.5" />
                </button>
              </div>

              <form onSubmit={handleSavePlant} className="flex min-h-0 flex-1 flex-col">
                <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
                  {plantModalError && (
                    <div role="alert" className="border border-earth/30 bg-earth/10 px-4 py-3 text-[11.5px] text-earth">
                      {plantModalError}
                    </div>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/60">
                        Plant Name *
                      </label>
                      <input
                        type="text"
                        value={plantModal.draft.name}
                        onChange={(e) => {
                          const val = e.target.value;
                          setPlantModal((prev) => ({
                            ...prev,
                            draft: {
                              ...prev.draft,
                              name: val,
                              slug: prev.slugLocked ? prev.draft.slug : slugifyClient(val),
                            },
                          }));
                        }}
                        className="h-10 w-full border border-forest/20 bg-cream px-3 text-[12.5px] text-forest outline-none focus:border-botanical"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/60">
                        URL Slug *
                      </label>
                      <input
                        type="text"
                        value={plantModal.draft.slug}
                        onChange={(e) =>
                          setPlantModal((prev) => ({
                            ...prev,
                            slugLocked: true,
                            draft: { ...prev.draft, slug: e.target.value },
                          }))
                        }
                        className="h-10 w-full border border-forest/20 bg-cream px-3 font-mono text-[12px] text-forest outline-none focus:border-botanical"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/60">
                        Latin Name *
                      </label>
                      <input
                        type="text"
                        value={plantModal.draft.latin}
                        onChange={(e) =>
                          setPlantModal((prev) => ({
                            ...prev,
                            draft: { ...prev.draft, latin: e.target.value },
                          }))
                        }
                        className="h-10 w-full border border-forest/20 bg-cream px-3 text-[12.5px] italic text-forest outline-none focus:border-botanical"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/60">
                        Category
                      </label>
                      <select
                        value={plantModal.draft.category}
                        onChange={(e) =>
                          setPlantModal((prev) => ({
                            ...prev,
                            draft: { ...prev.draft, category: e.target.value },
                          }))
                        }
                        className="h-10 w-full border border-forest/20 bg-cream px-3 text-[12.5px] text-forest outline-none focus:border-botanical"
                      >
                        {PLANT_CATEGORIES.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Image path + preview */}
                  <div className="grid items-center gap-4 border border-forest/10 bg-cream p-3 sm:grid-cols-12">
                    <img
                      src={plantModal.draft.image}
                      alt="Plant preview"
                      className="h-20 w-16 rounded-sm object-cover sm:col-span-2"
                    />
                    <div className="space-y-2 sm:col-span-10">
                      <label className="block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/60">
                        Image Path or URL
                      </label>
                      <div className="flex flex-wrap gap-2">
                        <input
                          type="text"
                          value={plantModal.draft.image}
                          onChange={(e) =>
                            setPlantModal((prev) => ({
                              ...prev,
                              draft: { ...prev.draft, image: e.target.value },
                            }))
                          }
                          className="h-9 flex-1 border border-forest/20 bg-ivory px-3 text-[12px] text-forest outline-none focus:border-botanical"
                        />
                        <select
                          aria-label="Pick studio image"
                          value={STUDIO_IMAGES.includes(plantModal.draft.image) ? plantModal.draft.image : ""}
                          onChange={(e) => {
                            if (!e.target.value) return;
                            setPlantModal((prev) => ({
                              ...prev,
                              draft: { ...prev.draft, image: e.target.value },
                            }));
                          }}
                          className="h-9 border border-forest/20 bg-ivory px-2 text-[11px] text-forest"
                        >
                          <option value="">Pick studio photo…</option>
                          {STUDIO_IMAGES.map((img) => (
                            <option key={img} value={img}>
                              {img.replace("/images/", "")}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/60">
                      Short Editorial Blurb *
                    </label>
                    <input
                      type="text"
                      value={plantModal.draft.blurb}
                      onChange={(e) =>
                        setPlantModal((prev) => ({
                          ...prev,
                          draft: { ...prev.draft, blurb: e.target.value },
                        }))
                      }
                      className="h-10 w-full border border-forest/20 bg-cream px-3 text-[12.5px] text-forest outline-none focus:border-botanical"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/60">
                      Summary Description
                    </label>
                    <textarea
                      rows={2}
                      value={plantModal.draft.description}
                      onChange={(e) =>
                        setPlantModal((prev) => ({
                          ...prev,
                          draft: { ...prev.draft, description: e.target.value },
                        }))
                      }
                      className="w-full border border-forest/20 bg-cream px-3 py-2 text-[12.5px] text-forest outline-none focus:border-botanical"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/60">
                      Full Story Paragraphs (separate paragraphs with a blank line)
                    </label>
                    <textarea
                      rows={4}
                      value={plantModal.draft.longDescriptionText}
                      onChange={(e) =>
                        setPlantModal((prev) => ({
                          ...prev,
                          draft: { ...prev.draft, longDescriptionText: e.target.value },
                        }))
                      }
                      className="w-full border border-forest/20 bg-cream px-3 py-2 text-[12.5px] text-forest outline-none focus:border-botanical"
                    />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    {[
                      { key: "light", label: "Light" },
                      { key: "water", label: "Water" },
                      { key: "humidity", label: "Humidity" },
                      { key: "temperature", label: "Temperature" },
                      { key: "difficulty", label: "Temperament" },
                      { key: "size", label: "Size" },
                    ].map((field) => (
                      <div key={field.key}>
                        <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/60">
                          {field.label}
                        </label>
                        <input
                          type="text"
                          value={plantModal.draft[field.key]}
                          onChange={(e) =>
                            setPlantModal((prev) => ({
                              ...prev,
                              draft: { ...prev.draft, [field.key]: e.target.value },
                            }))
                          }
                          className="h-9 w-full border border-forest/20 bg-cream px-3 text-[12px] text-forest outline-none focus:border-botanical"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/60">
                        Tags (comma separated)
                      </label>
                      <input
                        type="text"
                        value={plantModal.draft.tagsText}
                        onChange={(e) =>
                          setPlantModal((prev) => ({
                            ...prev,
                            draft: { ...prev.draft, tagsText: e.target.value },
                          }))
                        }
                        className="h-9 w-full border border-forest/20 bg-cream px-3 text-[12px] text-forest outline-none focus:border-botanical"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/60">
                        Care Note
                      </label>
                      <input
                        type="text"
                        value={plantModal.draft.careNote}
                        onChange={(e) =>
                          setPlantModal((prev) => ({
                            ...prev,
                            draft: { ...prev.draft, careNote: e.target.value },
                          }))
                        }
                        className="h-9 w-full border border-forest/20 bg-cream px-3 text-[12px] text-forest outline-none focus:border-botanical"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-6 border-t border-forest/10 pt-3 text-[12px] text-forest">
                    {[
                      { key: "featured", label: "Featured on Home" },
                      { key: "beginnerFriendly", label: "Beginner-friendly" },
                      { key: "lowLight", label: "Low-light tolerant" },
                    ].map((flag) => (
                      <label key={flag.key} className="inline-flex cursor-pointer items-center gap-2">
                        <input
                          type="checkbox"
                          checked={Boolean(plantModal.draft[flag.key])}
                          onChange={(e) =>
                            setPlantModal((prev) => ({
                              ...prev,
                              draft: { ...prev.draft, [flag.key]: e.target.checked },
                            }))
                          }
                          className="h-4 w-4 accent-botanical"
                        />
                        <span>{flag.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 border-t border-forest/12 bg-cream px-6 py-4">
                  <button
                    type="button"
                    disabled={savingPlant}
                    onClick={() => setPlantModal(null)}
                    className="rounded-full border border-forest/20 px-5 py-2 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-forest/70"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingPlant}
                    className="rounded-full bg-forest px-6 py-2 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-cream hover:bg-botanical disabled:opacity-50"
                  >
                    {savingPlant ? "Saving…" : plantModal.mode === "create" ? "Add Plant" : "Save Plant"}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* GALLERY CREATE / EDIT MODAL */}
      <AnimatePresence>
        {galleryModal && (
          <motion.div
            className="fixed inset-0 z-[115] flex items-center justify-center bg-forest/70 px-4 py-6 backdrop-blur-sm"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduce ? undefined : { opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="gallery-modal-title"
          >
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: 8 }}
              transition={{ duration: 0.25, ease: botanicalEase }}
              className="w-full max-w-lg border border-forest/15 bg-ivory shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-forest/12 px-6 py-4">
                <h3 id="gallery-modal-title" className="font-serif text-2xl text-forest">
                  {galleryModal.mode === "create" ? "Add Gallery Frame" : "Edit Gallery Frame"}
                </h3>
                <button
                  type="button"
                  onClick={() => !savingGallery && setGalleryModal(null)}
                  aria-label="Close gallery modal"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-forest/15 text-forest/60 hover:bg-forest hover:text-cream"
                >
                  <CloseIcon className="h-3.5 w-3.5" />
                </button>
              </div>

              <form onSubmit={handleSaveGallery} className="space-y-4 px-6 py-5">
                {galleryModalError && (
                  <div role="alert" className="border border-earth/30 bg-earth/10 px-3 py-2 text-[11.5px] text-earth">
                    {galleryModalError}
                  </div>
                )}

                <div className="flex items-center gap-3">
                  <img
                    src={galleryModal.draft.src}
                    alt="Gallery preview"
                    className="h-16 w-20 shrink-0 rounded-sm object-cover bg-sage-soft"
                  />
                  <div className="flex-1 space-y-2">
                    <input
                      type="text"
                      value={galleryModal.draft.src}
                      onChange={(e) =>
                        setGalleryModal((prev) => ({
                          ...prev,
                          draft: { ...prev.draft, src: e.target.value },
                        }))
                      }
                      placeholder="/images/gallery-greenhouse.webp"
                      className="h-9 w-full border border-forest/20 bg-cream px-3 text-[12px] text-forest outline-none"
                    />
                    <select
                      aria-label="Select studio photo"
                      value={STUDIO_IMAGES.includes(galleryModal.draft.src) ? galleryModal.draft.src : ""}
                      onChange={(e) => {
                        if (!e.target.value) return;
                        setGalleryModal((prev) => ({
                          ...prev,
                          draft: { ...prev.draft, src: e.target.value },
                        }));
                      }}
                      className="h-8 w-full border border-forest/20 bg-cream px-2 text-[11px] text-forest"
                    >
                      <option value="">Choose from studio library…</option>
                      {STUDIO_IMAGES.map((img) => (
                        <option key={img} value={img}>
                          {img.replace("/images/", "")}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/60">
                      Caption *
                    </label>
                    <input
                      type="text"
                      value={galleryModal.draft.caption}
                      onChange={(e) =>
                        setGalleryModal((prev) => ({
                          ...prev,
                          draft: { ...prev.draft, caption: e.target.value },
                        }))
                      }
                      className="h-9 w-full border border-forest/20 bg-cream px-3 text-[12px] text-forest outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/60">
                      Location
                    </label>
                    <input
                      type="text"
                      value={galleryModal.draft.location}
                      onChange={(e) =>
                        setGalleryModal((prev) => ({
                          ...prev,
                          draft: { ...prev.draft, location: e.target.value },
                        }))
                      }
                      className="h-9 w-full border border-forest/20 bg-cream px-3 text-[12px] text-forest outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/60">
                      Category
                    </label>
                    <select
                      value={galleryModal.draft.category}
                      onChange={(e) =>
                        setGalleryModal((prev) => ({
                          ...prev,
                          draft: { ...prev.draft, category: e.target.value },
                        }))
                      }
                      className="h-9 w-full border border-forest/20 bg-cream px-3 text-[12px] text-forest outline-none"
                    >
                      {GALLERY_CATEGORIES.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/60">
                      Aspect Ratio
                    </label>
                    <select
                      value={galleryModal.draft.ratio}
                      onChange={(e) =>
                        setGalleryModal((prev) => ({
                          ...prev,
                          draft: { ...prev.draft, ratio: e.target.value },
                        }))
                      }
                      className="h-9 w-full border border-forest/20 bg-cream px-3 text-[12px] text-forest outline-none"
                    >
                      <option value="landscape">landscape</option>
                      <option value="portrait">portrait</option>
                      <option value="square">square</option>
                    </select>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/60">
                      Alt Description
                    </label>
                    <input
                      type="text"
                      value={galleryModal.draft.alt}
                      onChange={(e) =>
                        setGalleryModal((prev) => ({
                          ...prev,
                          draft: { ...prev.draft, alt: e.target.value },
                        }))
                      }
                      className="h-9 w-full border border-forest/20 bg-cream px-3 text-[12px] text-forest outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/60">
                      Credit
                    </label>
                    <input
                      type="text"
                      value={galleryModal.draft.credit}
                      onChange={(e) =>
                        setGalleryModal((prev) => ({
                          ...prev,
                          draft: { ...prev.draft, credit: e.target.value },
                        }))
                      }
                      className="h-9 w-full border border-forest/20 bg-cream px-3 text-[12px] text-forest outline-none"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 border-t border-forest/12 pt-4">
                  <button
                    type="button"
                    disabled={savingGallery}
                    onClick={() => setGalleryModal(null)}
                    className="rounded-full border border-forest/20 px-5 py-2 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-forest/70"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingGallery}
                    className="rounded-full bg-forest px-6 py-2 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-cream hover:bg-botanical disabled:opacity-50"
                  >
                    {savingGallery ? "Saving…" : "Save Frame"}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SERVICE CREATE / EDIT MODAL */}
      <AnimatePresence>
        {serviceModal && (
          <motion.div
            className="fixed inset-0 z-[115] flex items-center justify-center bg-forest/70 px-4 py-6 backdrop-blur-sm"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduce ? undefined : { opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="service-modal-title"
          >
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: 8 }}
              transition={{ duration: 0.25, ease: botanicalEase }}
              className="w-full max-w-lg border border-forest/15 bg-ivory shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-forest/12 px-6 py-4">
                <h3 id="service-modal-title" className="font-serif text-2xl text-forest">
                  {serviceModal.mode === "create" ? "Add Studio Service" : `Edit ${serviceModal.draft.title}`}
                </h3>
                <button
                  type="button"
                  onClick={() => !savingService && setServiceModal(null)}
                  aria-label="Close service modal"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-forest/15 text-forest/60 hover:bg-forest hover:text-cream"
                >
                  <CloseIcon className="h-3.5 w-3.5" />
                </button>
              </div>

              <form onSubmit={handleSaveService} className="space-y-4 px-6 py-5">
                {serviceModalError && (
                  <div role="alert" className="border border-earth/30 bg-earth/10 px-3 py-2 text-[11.5px] text-earth">
                    {serviceModalError}
                  </div>
                )}

                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/60">
                      Number *
                    </label>
                    <input
                      type="text"
                      value={serviceModal.draft.number}
                      onChange={(e) =>
                        setServiceModal((prev) => ({
                          ...prev,
                          draft: { ...prev.draft, number: e.target.value },
                        }))
                      }
                      className="h-9 w-full border border-forest/20 bg-cream px-3 text-[12px] text-forest outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/60">
                      Title *
                    </label>
                    <input
                      type="text"
                      value={serviceModal.draft.title}
                      onChange={(e) =>
                        setServiceModal((prev) => ({
                          ...prev,
                          draft: { ...prev.draft, title: e.target.value },
                        }))
                      }
                      className="h-9 w-full border border-forest/20 bg-cream px-3 text-[12px] text-forest outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/60">
                    Strapline
                  </label>
                  <input
                    type="text"
                    value={serviceModal.draft.strapline}
                    onChange={(e) =>
                      setServiceModal((prev) => ({
                        ...prev,
                        draft: { ...prev.draft, strapline: e.target.value },
                      }))
                    }
                    className="h-9 w-full border border-forest/20 bg-cream px-3 text-[12px] text-forest outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/60">
                    Description *
                  </label>
                  <textarea
                    rows={3}
                    value={serviceModal.draft.description}
                    onChange={(e) =>
                      setServiceModal((prev) => ({
                        ...prev,
                        draft: { ...prev.draft, description: e.target.value },
                      }))
                    }
                    className="w-full border border-forest/20 bg-cream px-3 py-2 text-[12px] text-forest outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/60">
                    Image Path
                  </label>
                  <input
                    type="text"
                    value={serviceModal.draft.image}
                    onChange={(e) =>
                      setServiceModal((prev) => ({
                        ...prev,
                        draft: { ...prev.draft, image: e.target.value },
                      }))
                    }
                    className="h-9 w-full border border-forest/20 bg-cream px-3 text-[12px] text-forest outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/60">
                    Key Points (comma separated)
                  </label>
                  <input
                    type="text"
                    value={serviceModal.draft.pointsText}
                    onChange={(e) =>
                      setServiceModal((prev) => ({
                        ...prev,
                        draft: { ...prev.draft, pointsText: e.target.value },
                      }))
                    }
                    className="h-9 w-full border border-forest/20 bg-cream px-3 text-[12px] text-forest outline-none"
                  />
                </div>

                <div className="flex justify-end gap-3 border-t border-forest/12 pt-4">
                  <button
                    type="button"
                    disabled={savingService}
                    onClick={() => setServiceModal(null)}
                    className="rounded-full border border-forest/20 px-5 py-2 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-forest/70"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingService}
                    className="rounded-full bg-forest px-6 py-2 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-cream hover:bg-botanical disabled:opacity-50"
                  >
                    {savingService ? "Saving…" : "Save Service"}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* DELETE CONFIRMATION MODAL */}
      <AnimatePresence>
        {confirmDelete && (
          <motion.div
            className="fixed inset-0 z-[120] flex items-center justify-center bg-forest/70 px-4 backdrop-blur-sm"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduce ? undefined : { opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-delete-title"
          >
            <div className="w-full max-w-md border border-forest/15 bg-ivory p-6 shadow-2xl">
              <span className="eyebrow text-[8px] text-earth">Confirm Deletion</span>
              <h3 id="admin-delete-title" className="mt-1.5 font-serif text-2xl text-forest">
                Remove {confirmDelete.label}?
              </h3>
              <p className="mt-2 text-[12px] leading-relaxed text-forest/65">
                This permanently deletes the selected record from PostgreSQL and cannot be undone.
              </p>
              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => setConfirmDelete(null)}
                  className="rounded-full border border-forest/20 px-5 py-2 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-forest/70"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleExecuteDelete}
                  className="rounded-full bg-earth px-5 py-2 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-cream disabled:opacity-50"
                >
                  {deleting ? "Deleting…" : "Confirm Delete"}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
