import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AdminCategoriesSection, AdminPlantsSection } from "@/admin/AdminCatalogSection";
import { AdminInquiriesSection, AdminSubscribersSection } from "@/admin/AdminCommunitySection";
import {
  AdminBlogSection,
  AdminFaqsSection,
  AdminGallerySection,
  AdminServicesSection,
  AdminTestimonialsSection,
} from "@/admin/AdminEditorialSection";
import { AdminOverview } from "@/admin/AdminOverview";
import { AdminProfileSection, AdminSettingsSection } from "@/admin/AdminSettingsSection";
import { Brand } from "@/components/Brand";
import { ArrowLeft, ArrowUpRight, LeafIcon, MenuIcon, CloseIcon } from "@/components/Icons";
import { PageMeta } from "@/components/PageMeta";
import {
  adminAction,
  clearStoredAdminToken,
  fetchAdminOverview,
  getStoredAdminToken,
} from "@/services/api";
import { cn } from "@/utils/cn";

const NAV_ITEMS = [
  { id: "overview", label: "Dashboard Overview" },
  { id: "plants", label: "Plant Catalog" },
  { id: "categories", label: "Categories" },
  { id: "services", label: "Services" },
  { id: "gallery", label: "Gallery" },
  { id: "faqs", label: "FAQs" },
  { id: "blog", label: "Botanical Journal" },
  { id: "testimonials", label: "Testimonials" },
  { id: "inquiries", label: "Inquiries CRM" },
  { id: "subscribers", label: "Newsletter" },
  { id: "settings", label: "Homepage & Settings" },
  { id: "profile", label: "Profile & Audit Logs" },
];

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const [token] = useState(() => getStoredAdminToken());
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState({ text: "", isError: false });
  const [activeTab, setActiveTab] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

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
      } catch (err) {
        if (err?.status === 401) {
          handleUnauthorized();
          return;
        }
        setError(err?.message || "Unable to load studio dashboard.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [token, handleUnauthorized]
  );

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const notify = (text, isError = false) => {
    setNotice({ text, isError });
    window.setTimeout(() => setNotice({ text: "", isError: false }), 5000);
  };

  const runAction = async (body) => {
    try {
      const res = await adminAction(token, body);
      await loadDashboard({ silent: true });
      return res;
    } catch (err) {
      if (err?.status === 401) handleUnauthorized();
      throw err;
    }
  };

  const signOut = () => {
    clearStoredAdminToken();
    navigate("/admin/login", { replace: true });
  };

  if (loading) {
    return (
      <>
        <PageMeta title="Studio Dashboard — Verdant Admin" path="/admin" noIndex />
        <div className="flex min-h-screen items-center justify-center bg-ivory text-forest">
          <div className="text-center">
            <LeafIcon className="mx-auto h-8 w-8 animate-pulse text-botanical" />
            <p className="mt-3 text-[11px] uppercase tracking-[0.2em] text-forest/55">
              Loading Verdant Admin…
            </p>
          </div>
        </div>
      </>
    );
  }

  if (error && !overview) {
    return (
      <>
        <PageMeta title="Studio Dashboard — Verdant Admin" path="/admin" noIndex />
        <div className="flex min-h-screen items-center justify-center bg-ivory p-6 text-center text-forest">
          <div className="max-w-md space-y-4">
            <h1 className="font-serif text-3xl">Dashboard Unavailable</h1>
            <p className="text-[13px] text-forest/65">{error}</p>
            <div className="flex justify-center gap-3">
              <button
                type="button"
                onClick={() => loadDashboard()}
                className="rounded-full bg-forest px-5 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-cream"
              >
                Retry
              </button>
              <Link
                to="/admin/login"
                className="rounded-full border border-forest/20 px-5 py-2 text-[10px] font-semibold uppercase tracking-[0.14em]"
              >
                Sign In Again
              </Link>
            </div>
          </div>
        </div>
      </>
    );
  }

  const data = overview || {};
  const analytics = data.analytics || {};

  return (
    <>
      <PageMeta title="Studio Dashboard — Verdant Admin" path="/admin" noIndex />

      <div className="glass-app-bg flex min-h-screen text-forest">
        {/* Sidebar */}
        <aside
          className={cn(
            "glass-sidebar z-50 flex w-64 flex-col justify-between p-5 text-cream",
            sidebarOpen && "is-open",
            sidebarCollapsed && "glass-sidebar--collapsed"
          )}
        >
          <div>
            <div className="glass-sidebar-head flex items-center justify-between border-b border-cream/15 pb-4">
              <Link to="/" aria-label="Verdant home">
                <Brand light compact />
              </Link>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSidebarCollapsed((prev) => !prev)}
                  aria-expanded={!sidebarCollapsed}
                  aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                  className="glass-sidebar-toggle hidden lg:flex"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  className="text-cream/70 lg:hidden"
                  aria-label="Close sidebar"
                >
                  <CloseIcon className="h-4 w-4" />
                </button>
              </div>
            </div>

            <nav aria-label="Admin navigation" className="mt-5 space-y-1">
              {NAV_ITEMS.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setSidebarOpen(false);
                    }}
                    className={cn(
                      "glass-nav-item flex w-full items-center justify-between px-3 py-2 text-left text-[11px] font-medium tracking-[0.06em]",
                      active ? "glass-nav-item--active" : "text-cream/70 hover:text-cream"
                    )}
                  >
                    <span className="glass-nav-label">{item.label}</span>
                    {item.id === "inquiries" && analytics.newInquiries > 0 && (
                      <span className="rounded-full bg-champagne px-2 py-0.5 text-[9px] font-semibold text-forest">
                        {analytics.newInquiries}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="space-y-2 border-t border-cream/15 pt-4 text-[11px]">
            <Link
              to="/db"
              className="glass-nav-item flex items-center justify-between px-3 py-2 text-cream/85 hover:text-sage"
            >
              <span className="glass-nav-label">Database Console (/db)</span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
            </Link>
            <Link
              to="/"
              className="glass-nav-item flex items-center justify-between px-3 py-2 text-cream/70 hover:text-cream"
            >
              <span className="glass-nav-label">Public Website</span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
            </Link>
            <button
              type="button"
              onClick={signOut}
              aria-label="Sign out"
              className="glass-nav-item w-full px-3 py-2 text-left text-cream/80 hover:bg-earth hover:text-cream"
            >
              <span className="glass-nav-label">Sign Out</span>
            </button>
          </div>
        </aside>

        {/* Main Panel */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="glass-surface sticky top-0 z-40 flex items-center justify-between gap-4 border-b border-forest/12 px-4 py-3.5 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open admin menu"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-forest/20 lg:hidden"
              >
                <MenuIcon className="h-4 w-4" />
              </button>
              <div>
                <p className="eyebrow text-[8px] text-botanical">Verdant Studio Administration</p>
                <h1 className="font-serif text-2xl leading-none text-forest">
                  {NAV_ITEMS.find((i) => i.id === activeTab)?.label}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => loadDashboard({ silent: true })}
                disabled={refreshing}
                className="glass-button rounded-full border border-forest/20 px-3.5 py-1.5 text-[9.5px] font-semibold uppercase tracking-[0.13em] text-forest hover:bg-forest hover:text-cream"
              >
                {refreshing ? "Refreshing…" : "Refresh Data"}
              </button>
              <span className="hidden text-[11px] text-forest/60 sm:inline">
                {data.admin?.email}
              </span>
            </div>
          </header>

          <div className="container-fluid p-4 sm:p-6">
            {notice.text && (
              <div
                role="status"
                className={cn(
                  "mb-5 rounded-sm border px-4 py-3 text-[12px]",
                  notice.isError
                    ? "border-earth/40 bg-earth/10 text-earth"
                    : "border-botanical/35 bg-sage/25 text-forest"
                )}
              >
                {notice.text}
              </div>
            )}

            {activeTab === "overview" && (
              <AdminOverview
                analytics={analytics}
                inquiries={data.inquiries || []}
                logs={data.logs || []}
                onNavigateTab={setActiveTab}
              />
            )}

            {activeTab === "plants" && (
              <AdminPlantsSection
                token={token}
                plants={data.plants || []}
                categories={data.categories || []}
                onAction={runAction}
                onNotify={notify}
              />
            )}

            {activeTab === "categories" && (
              <AdminCategoriesSection
                categories={data.categories || []}
                onAction={runAction}
                onNotify={notify}
              />
            )}

            {activeTab === "services" && (
              <AdminServicesSection
                services={data.services || []}
                onAction={runAction}
                onNotify={notify}
              />
            )}

            {activeTab === "gallery" && (
              <AdminGallerySection
                token={token}
                gallery={data.gallery || []}
                onAction={runAction}
                onNotify={notify}
              />
            )}

            {activeTab === "faqs" && (
              <AdminFaqsSection
                faqs={data.faqs || []}
                onAction={runAction}
                onNotify={notify}
              />
            )}

            {activeTab === "blog" && (
              <AdminBlogSection
                blogPosts={data.blogPosts || []}
                onAction={runAction}
                onNotify={notify}
              />
            )}

            {activeTab === "testimonials" && (
              <AdminTestimonialsSection
                testimonials={data.testimonials || []}
                onAction={runAction}
                onNotify={notify}
              />
            )}

            {activeTab === "inquiries" && (
              <AdminInquiriesSection
                inquiries={data.inquiries || []}
                onAction={runAction}
                onNotify={notify}
              />
            )}

            {activeTab === "subscribers" && (
              <AdminSubscribersSection
                subscribers={data.subscribers || []}
                onAction={runAction}
                onNotify={notify}
              />
            )}

            {activeTab === "settings" && (
              <AdminSettingsSection
                settings={data.settings || {}}
                onAction={runAction}
                onNotify={notify}
              />
            )}

            {activeTab === "profile" && (
              <AdminProfileSection
                admin={data.admin}
                adminUsers={data.adminUsers || []}
                logs={data.logs || []}
                onAction={runAction}
                onNotify={notify}
              />
            )}
          </div>
        </div>
      </div>
    </>
  );
}
