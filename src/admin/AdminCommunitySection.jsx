import { useMemo, useState } from "react";

function exportCsv(filename, headers, rows) {
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = [headers.map(esc).join(","), ...rows.map((r) => headers.map((h) => esc(r[h])).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function AdminInquiriesSection({ inquiries, onAction, onNotify }) {
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [active, setActive] = useState(null);
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState("new");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return inquiries.filter((i) => {
      if (statusFilter !== "all" && i.status !== statusFilter) return false;
      if (!q) return true;
      return `${i.name} ${i.email} ${i.subject} ${i.message}`.toLowerCase().includes(q);
    });
  }, [inquiries, statusFilter, search]);

  const openDetail = (inq) => {
    setActive(inq);
    setStatus(inq.status || "new");
    setNotes(inq.adminNotes || "");
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!active) return;
    try {
      const res = await onAction({
        action: "update_inquiry",
        id: active.id,
        status,
        adminNotes: notes,
      });
      onNotify(res?.message || "Inquiry updated.");
      setActive(null);
    } catch (err) {
      onNotify(err?.message || "Failed to update inquiry.", true);
    }
  };

  return (
    <div className="space-y-4">
      <div className="glass-surface flex flex-wrap items-center justify-between gap-3 rounded-sm p-4">
        <div className="flex flex-wrap gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search inquiries…"
            className="h-9 rounded-sm border border-forest/20 bg-cream px-3 text-[12px]"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 rounded-sm border border-forest/20 bg-cream px-3 text-[12px]"
          >
            <option value="all">All statuses</option>
            <option value="new">New</option>
            <option value="in_progress">In Progress</option>
            <option value="replied">Resolved / Replied</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() =>
            exportCsv(
              "verdant-inquiries.csv",
              ["id", "name", "email", "phone", "subject", "status", "plantSlug", "createdAt"],
              filtered
            )
          }
          className="rounded-full border border-forest/20 px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em]"
        >
          Export CSV
        </button>
      </div>

      <div className="glass-surface overflow-x-auto rounded-sm">
        <table className="verdant-table">
          <thead>
            <tr>
              <th>Visitor</th>
              <th>Subject</th>
              <th>Status</th>
              <th>Date</th>
              <th className="text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((i) => (
              <tr key={i.id}>
                <td>
                  <p className="font-medium text-forest">{i.name}</p>
                  <p className="text-[11px] text-forest/55">
                    {i.email} {i.phone ? `· ${i.phone}` : ""}
                  </p>
                </td>
                <td className="text-[12.5px]">
                  <p className="text-forest">{i.subject}</p>
                  {i.plantName && <p className="text-[10.5px] text-botanical">Plant: {i.plantName}</p>}
                </td>
                <td>
                  <span className="rounded-full border border-forest/20 px-2.5 py-0.5 text-[9.5px] uppercase">
                    {i.status}
                  </span>
                </td>
                <td className="text-[11px] text-forest/55">
                  {i.createdAt ? new Date(i.createdAt).toLocaleDateString() : ""}
                </td>
                <td className="text-end">
                  <div className="inline-flex gap-2">
                    <button type="button" onClick={() => openDetail(i)} className="rounded-full border border-forest/20 px-3 py-1 text-[9.5px] uppercase">
                      Inspect
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!window.confirm("Delete this inquiry?")) return;
                        const res = await onAction({ action: "delete_inquiry", id: i.id });
                        onNotify(res?.message || "Inquiry deleted.");
                      }}
                      className="rounded-full border border-earth/30 px-3 py-1 text-[9.5px] uppercase text-earth"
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

      {active && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-[120] flex items-center justify-center bg-forest/70 p-4 backdrop-blur-sm">
          <form onSubmit={handleSave} className="w-full max-w-lg space-y-4 rounded-sm bg-ivory p-6 text-forest shadow-2xl">
            <h3 className="font-serif text-2xl">{active.subject}</h3>
            <p className="text-[12px] text-forest/65">
              From: <strong>{active.name}</strong> ({active.email}){active.phone ? ` · ${active.phone}` : ""}
            </p>
            <div className="rounded-sm border border-forest/12 bg-cream p-3.5 text-[13px] leading-relaxed">
              {active.message}
            </div>
            <div>
              <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/60">Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)} className="h-10 w-full rounded-sm border border-forest/20 bg-cream px-3 text-[13px]">
                <option value="new">New</option>
                <option value="in_progress">In Progress</option>
                <option value="replied">Resolved / Replied</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/60">Internal Admin Notes</label>
              <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full rounded-sm border border-forest/20 bg-cream p-3 text-[12.5px]" />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setActive(null)} className="rounded-full border border-forest/20 px-4 py-2 text-[10px] uppercase">Close</button>
              <button type="submit" className="rounded-full bg-forest px-5 py-2 text-[10px] uppercase text-cream">Save Status</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export function AdminSubscribersSection({ subscribers, onAction, onNotify }) {
  const [search, setSearch] = useState("");
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return subscribers.filter((s) => !q || `${s.email} ${s.name}`.toLowerCase().includes(q));
  }, [subscribers, search]);

  return (
    <div className="space-y-4">
      <div className="glass-surface flex flex-wrap items-center justify-between gap-3 rounded-sm p-4">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search subscribers…"
          className="h-9 rounded-sm border border-forest/20 bg-cream px-3 text-[12px]"
        />
        <button
          type="button"
          onClick={() => exportCsv("verdant-subscribers.csv", ["id", "email", "name", "status", "createdAt"], filtered)}
          className="rounded-full border border-forest/20 px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em]"
        >
          Export CSV
        </button>
      </div>

      <div className="glass-surface overflow-x-auto rounded-sm">
        <table className="verdant-table">
          <thead>
            <tr>
              <th>Email</th>
              <th>Status</th>
              <th>Subscribed</th>
              <th className="text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((s) => (
              <tr key={s.id}>
                <td className="text-[13px] font-medium text-forest">{s.email}</td>
                <td>
                  <button
                    type="button"
                    onClick={async () => {
                      const nextStatus = s.status === "active" ? "unsubscribed" : "active";
                      const res = await onAction({ action: "update_subscriber", id: s.id, status: nextStatus });
                      onNotify(res?.message || "Subscriber updated.");
                    }}
                    className="rounded-full border border-forest/20 px-2.5 py-0.5 text-[9.5px] uppercase"
                  >
                    {s.status}
                  </button>
                </td>
                <td className="text-[11px] text-forest/55">
                  {s.createdAt ? new Date(s.createdAt).toLocaleDateString() : ""}
                </td>
                <td className="text-end">
                  <button
                    type="button"
                    onClick={async () => {
                      if (!window.confirm(`Remove ${s.email}?`)) return;
                      const res = await onAction({ action: "delete_subscriber", id: s.id });
                      onNotify(res?.message || "Subscriber removed.");
                    }}
                    className="rounded-full border border-earth/30 px-3 py-1 text-[9.5px] uppercase text-earth"
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
