import { Link } from "react-router-dom";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowUpRight } from "@/components/Icons";

export function AdminOverview({ analytics, inquiries, logs, onNavigateTab }) {
  const kpis = [
    { label: "Plant Catalog", value: analytics.totalPlants ?? 0, sub: `${analytics.featuredPlants ?? 0} featured` },
    { label: "Categories", value: analytics.totalCategories ?? 0, sub: "Botanical groups" },
    { label: "Services", value: analytics.totalServices ?? 0, sub: "Studio offerings" },
    { label: "Gallery Frames", value: analytics.totalGallery ?? 0, sub: "Curated photos" },
    { label: "Journal Articles", value: analytics.totalBlogPosts ?? 0, sub: `${analytics.publishedBlogPosts ?? 0} published` },
    { label: "FAQs", value: analytics.totalFaqs ?? 0, sub: "Knowledge base" },
    { label: "Total Inquiries", value: analytics.totalInquiries ?? 0, sub: `${analytics.newInquiries ?? 0} new · ${analytics.pendingInquiries ?? 0} pending` },
    { label: "Subscribers", value: analytics.totalSubscribers ?? 0, sub: `${analytics.activeSubscribers ?? 0} active` },
  ];

  const categoryChartData = Object.entries(analytics.plantsByCategory || {}).map(([name, count]) => ({
    category: name,
    count,
  }));

  const trendData = Array.isArray(analytics.inquiryDailyTrend) ? analytics.inquiryDailyTrend : [];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="row g-3">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="col-6 col-md-4 col-xl-3">
            <div className="glass-surface h-100 rounded-sm p-4">
              <p className="eyebrow text-[8px] text-forest/50">{kpi.label}</p>
              <p className="mt-2 font-serif text-3xl leading-none text-forest">{kpi.value}</p>
              <p className="mt-2 text-[10.5px] text-botanical">{kpi.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Real Database-Backed Charts */}
      <div className="row g-4">
        <div className="col-12 col-lg-7">
          <div className="glass-surface h-100 rounded-sm p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="eyebrow text-[8px] text-botanical">Last 14 days (PostgreSQL)</p>
                <h2 className="mt-1 font-serif text-2xl text-forest">Inquiry Activity Trend</h2>
              </div>
              <span className="rounded-full border border-forest/15 px-3 py-1 text-[9px] uppercase tracking-[0.12em] text-forest/60">
                {analytics.recent7DaysInquiries ?? 0} in 7d
              </span>
            </div>
            <div style={{ width: "100%", height: 240 }}>
              <ResponsiveContainer>
                <AreaChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(16,42,34,0.1)" />
                  <XAxis dataKey="day" tick={{ fontSize: 10, fill: "#202722" }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: "#202722" }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="inquiries"
                    stroke="#315C43"
                    fill="#A8B89A"
                    fillOpacity={0.35}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-5">
          <div className="glass-surface h-100 rounded-sm p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="eyebrow text-[8px] text-botanical">Catalog Distribution</p>
                <h2 className="mt-1 font-serif text-2xl text-forest">Plants by Category</h2>
              </div>
              <span className="text-[10px] font-medium text-forest/50">
                DB: {analytics.databaseSizePretty || "—"}
              </span>
            </div>
            <div style={{ width: "100%", height: 240 }}>
              <ResponsiveContainer>
                <BarChart data={categoryChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(16,42,34,0.1)" />
                  <XAxis dataKey="category" tick={{ fontSize: 10, fill: "#202722" }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: "#202722" }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#102A22" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Inquiries & Recent Logs */}
      <div className="row g-4">
        <div className="col-12 col-lg-6">
          <div className="glass-surface h-100 rounded-sm p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-serif text-2xl text-forest">Recent Inquiries</h2>
              <button
                type="button"
                onClick={() => onNavigateTab("inquiries")}
                className="inline-flex items-center gap-1 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-botanical"
              >
                Manage All <ArrowUpRight className="h-3 w-3" />
              </button>
            </div>
            {inquiries.length === 0 ? (
              <p className="py-6 text-[12px] text-forest/55">No inquiries recorded yet.</p>
            ) : (
              <div className="space-y-3">
                {inquiries.slice(0, 5).map((inq) => (
                  <div key={inq.id} className="flex items-start justify-between gap-3 border-b border-forest/10 pb-3">
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium text-forest">{inq.subject}</p>
                      <p className="text-[11px] text-forest/55">
                        {inq.name} · {inq.email}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full border border-forest/15 px-2.5 py-0.5 text-[9px] uppercase tracking-[0.12em] text-botanical">
                      {inq.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="col-12 col-lg-6">
          <div className="glass-surface h-100 rounded-sm p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-serif text-2xl text-forest">Recent Admin Activity</h2>
              <Link
                to="/db"
                className="inline-flex items-center gap-1 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-botanical"
              >
                Open /db Console <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
            {logs.length === 0 ? (
              <p className="py-6 text-[12px] text-forest/55">No administrative activity logged yet.</p>
            ) : (
              <div className="space-y-2.5">
                {logs.slice(0, 6).map((log) => (
                  <div key={log.id} className="flex items-start justify-between gap-3 border-b border-forest/10 pb-2.5 text-[11.5px]">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-forest">{log.details || log.action}</p>
                      <p className="text-[10px] text-forest/50">{log.adminEmail}</p>
                    </div>
                    <span className="shrink-0 text-[9.5px] text-forest/45">
                      {log.createdAt ? new Date(log.createdAt).toLocaleDateString() : ""}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
