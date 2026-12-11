import { useState } from "react";
import { useSiteSettings } from "@/context/SiteSettingsContext";

const SETTING_FIELDS = [
  { key: "hero_headline_line1", label: "Hero Headline Line 1" },
  { key: "hero_headline_line2", label: "Hero Headline Line 2" },
  { key: "hero_subtext", label: "Hero Supporting Text", multiline: true },
  { key: "home_video_url", label: "Homepage Video URL (.mp4 / .webm, optional)" },
  { key: "home_video_heading", label: "Homepage Video Heading" },
  { key: "home_video_subheading", label: "Homepage Video Subheading" },
  { key: "about_headline", label: "About Headline" },
  { key: "about_story", label: "About Story Copy", multiline: true },
  { key: "cta_headline", label: "Homepage CTA Headline" },
  { key: "cta_subtext", label: "Homepage CTA Supporting Text", multiline: true },
  { key: "contact_email", label: "Studio Contact Email" },
  { key: "contact_phone", label: "Studio Phone (optional)" },
  { key: "instagram_url", label: "Instagram URL" },
  { key: "pinterest_url", label: "Pinterest URL" },
  { key: "footer_description", label: "Footer Brand Description", multiline: true },
  { key: "seo_default_title", label: "SEO Default Page Title" },
  { key: "seo_default_description", label: "SEO Default Meta Description", multiline: true },
];

export function AdminSettingsSection({ settings, onAction, onNotify }) {
  const { refreshSettings } = useSiteSettings();
  const [form, setForm] = useState(() => ({ ...settings }));
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await onAction({ action: "update_settings", settings: form });
      await refreshSettings();
      onNotify(res?.message || "Homepage & website settings saved.");
    } catch (err) {
      onNotify(err?.message || "Failed to update settings.", true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="glass-surface space-y-5 rounded-sm p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-forest/12 pb-4">
        <div>
          <h2 className="font-serif text-2xl text-forest">Homepage Content & Website Settings</h2>
          <p className="text-[11.5px] text-forest/60">
            Update hero copy, homepage video source, contact details, social links, and SEO defaults.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="rounded-full bg-forest px-5 py-2 text-[10px] font-semibold uppercase tracking-[0.15em] text-cream hover:bg-botanical"
        >
          {saving ? "Saving…" : "Save Settings"}
        </button>
      </div>

      <div className="row g-3">
        {SETTING_FIELDS.map((f) => (
          <div key={f.key} className={f.multiline ? "col-12" : "col-12 col-md-6"}>
            <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/60">
              {f.label}
            </label>
            {f.multiline ? (
              <textarea
                rows={2}
                value={form[f.key] ?? ""}
                onChange={(e) => setForm((p) => ({ ...p, [f.key]: e.target.value }))}
                className="w-full rounded-sm border border-forest/20 bg-cream p-2.5 text-[12.5px] text-forest"
              />
            ) : (
              <input
                type="text"
                value={form[f.key] ?? ""}
                onChange={(e) => setForm((p) => ({ ...p, [f.key]: e.target.value }))}
                className="h-10 w-full rounded-sm border border-forest/20 bg-cream px-3 text-[12.5px] text-forest"
              />
            )}
          </div>
        ))}
      </div>
    </form>
  );
}

export function AdminProfileSection({ admin, adminUsers, logs, onAction, onNotify }) {
  const [newPassword, setNewPassword] = useState("");
  const [userDraft, setUserDraft] = useState({ email: "", fullName: "", role: "Studio Editor", password: "" });

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    try {
      const res = await onAction({ action: "change_password", newPassword });
      setNewPassword("");
      onNotify(res?.message || "Password updated.");
    } catch (err) {
      onNotify(err?.message || "Password update failed.", true);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      const res = await onAction({ action: "create_admin_user", data: userDraft });
      setUserDraft({ email: "", fullName: "", role: "Studio Editor", password: "" });
      onNotify(res?.message || "Admin user created.");
    } catch (err) {
      onNotify(err?.message || "Could not create admin user.", true);
    }
  };

  return (
    <div className="space-y-6">
      <div className="row g-4">
        <div className="col-12 col-lg-5">
          <div className="glass-surface h-100 rounded-sm p-5">
            <h2 className="font-serif text-2xl text-forest">Admin Profile</h2>
            <p className="mt-2 text-[12.5px] text-forest/70">
              Signed in as <strong>{admin?.email}</strong> ({admin?.role})
            </p>
            <form onSubmit={handlePasswordChange} className="mt-5 space-y-3 border-t border-forest/12 pt-4">
              <label className="block text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/60">
                Set / Update Account Password (min 8 chars)
              </label>
              <input
                type="password"
                minLength={8}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New password…"
                className="h-10 w-full rounded-sm border border-forest/20 bg-cream px-3 text-[13px]"
              />
              <button type="submit" className="rounded-full bg-forest px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-cream">
                Update Password Hash
              </button>
            </form>
          </div>
        </div>

        <div className="col-12 col-lg-7">
          <div className="glass-surface h-100 rounded-sm p-5">
            <h2 className="font-serif text-2xl text-forest">Studio Admin Accounts</h2>
            <form onSubmit={handleCreateUser} className="row g-2 mt-3">
              <div className="col-12 col-sm-6">
                <input required type="email" placeholder="Email" value={userDraft.email} onChange={(e) => setUserDraft({ ...userDraft, email: e.target.value })} className="h-9 w-full rounded-sm border border-forest/20 bg-cream px-2.5 text-[12px]" />
              </div>
              <div className="col-12 col-sm-6">
                <input required placeholder="Full Name" value={userDraft.fullName} onChange={(e) => setUserDraft({ ...userDraft, fullName: e.target.value })} className="h-9 w-full rounded-sm border border-forest/20 bg-cream px-2.5 text-[12px]" />
              </div>
              <div className="col-6">
                <select value={userDraft.role} onChange={(e) => setUserDraft({ ...userDraft, role: e.target.value })} className="h-9 w-full rounded-sm border border-forest/20 bg-cream px-2 text-[12px]">
                  <option value="Studio Editor">Studio Editor</option>
                  <option value="Studio Director">Studio Director</option>
                </select>
              </div>
              <div className="col-6">
                <input required type="password" minLength={8} placeholder="Password (8+ chars)" value={userDraft.password} onChange={(e) => setUserDraft({ ...userDraft, password: e.target.value })} className="h-9 w-full rounded-sm border border-forest/20 bg-cream px-2.5 text-[12px]" />
              </div>
              <div className="col-12">
                <button type="submit" className="rounded-full border border-forest/25 px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em]">
                  + Add Admin Account
                </button>
              </div>
            </form>

            <div className="mt-4 space-y-2 border-t border-forest/12 pt-3">
              {adminUsers.map((u) => (
                <div key={u.id} className="flex items-center justify-between text-[12px]">
                  <span>
                    <strong>{u.fullName}</strong> ({u.email}) — {u.role}
                  </span>
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await onAction({ action: "toggle_admin_user", id: u.id });
                      onNotify(res?.message || "Admin status toggled.");
                    }}
                    className="rounded-full border border-forest/20 px-2.5 py-0.5 text-[9.5px] uppercase"
                  >
                    {u.active ? "Active" : "Disabled"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Audit Activity Logs */}
      <div className="glass-surface rounded-sm p-5">
        <h2 className="mb-3 font-serif text-2xl text-forest">Activity Audit Logs</h2>
        <div className="overflow-x-auto">
          <table className="verdant-table">
            <thead>
              <tr>
                <th>Admin</th>
                <th>Action</th>
                <th>Details</th>
                <th>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((l) => (
                <tr key={l.id}>
                  <td className="text-[11.5px]">{l.adminEmail}</td>
                  <td className="text-[11px] font-semibold uppercase text-botanical">{l.action}</td>
                  <td className="text-[12px] text-forest/75">{l.details}</td>
                  <td className="text-[11px] text-forest/55">
                    {l.createdAt ? new Date(l.createdAt).toLocaleString() : ""}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
