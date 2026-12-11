import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { CtaButton, TextLink } from "@/components/Button";
import { CheckIcon, CloseIcon, LeafIcon } from "@/components/Icons";
import { botanicalEase, Reveal, SectionTag } from "@/components/Motion";
import { PageIntro } from "@/components/PageIntro";
import { PageMeta } from "@/components/PageMeta";
import {
  createDbRow,
  deleteDbRow,
  fetchDbStorage,
  getStoredAdminToken,
  updateDbRow,
} from "@/services/api";
import { cn } from "@/utils/cn";

const sortOptions = [
  { id: "size-desc", label: "Largest first" },
  { id: "size-asc", label: "Smallest first" },
  { id: "path-asc", label: "Path, A–Z" },
  { id: "path-desc", label: "Path, Z–A" },
];

function formatBytesClient(bytes) {
  if (!Number.isFinite(bytes) || bytes < 1024) return `${bytes || 0} B`;
  const units = ["KB", "MB", "GB", "TB"];
  let value = bytes / 1024;
  let idx = 0;
  while (value >= 1024 && idx < units.length - 1) {
    value /= 1024;
    idx += 1;
  }
  return `${value.toFixed(2)} ${units[idx]}`;
}

function formatCell(value) {
  if (value === null || value === undefined) return "NULL";
  if (typeof value === "boolean") return value ? "true" : "false";
  if (Array.isArray(value) || typeof value === "object") {
    return JSON.stringify(value);
  }
  return String(value);
}

function isJsonColumn(colMeta) {
  const type = (colMeta?.dataType || "").toLowerCase();
  const udt = (colMeta?.udtName || "").toLowerCase();
  return type === "jsonb" || type === "json" || udt === "jsonb" || udt === "json";
}

function isBooleanColumn(colMeta) {
  const type = (colMeta?.dataType || "").toLowerCase();
  const udt = (colMeta?.udtName || "").toLowerCase();
  return type === "boolean" || udt === "bool";
}

function isIntegerColumn(colMeta) {
  const type = (colMeta?.dataType || "").toLowerCase();
  return type === "integer" || type === "bigint" || type === "smallint";
}

function buildInitialDraft(tableData, sourceRow = null, mode = "create") {
  const draft = {};
  const metaList = tableData?.columnMeta || [];
  metaList.forEach((col) => {
    if (mode === "create" && col.isAuto) return;

    const raw = sourceRow ? sourceRow[col.name] : undefined;

    if (isBooleanColumn(col)) {
      draft[col.name] = typeof raw === "boolean" ? raw : raw === "true";
      return;
    }

    if (isJsonColumn(col)) {
      if (raw !== undefined && raw !== null) {
        draft[col.name] = typeof raw === "string" ? raw : JSON.stringify(raw, null, 2);
      } else {
        draft[col.name] = "[]";
      }
      return;
    }

    if (raw === null || raw === undefined) {
      if (mode === "create" && col.name === "ratio") {
        draft[col.name] = "landscape";
      } else {
        draft[col.name] = "";
      }
      return;
    }

    draft[col.name] = String(raw);
  });
  return draft;
}

export default function DbStatusPage() {
  const reduce = useReducedMotion();

  const [unlockedPassword, setUnlockedPassword] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState("");
  const [unlocking, setUnlocking] = useState(false);
  const passwordRef = useRef(null);

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [actionNotice, setActionNotice] = useState("");

  const [activeTable, setActiveTable] = useState("");
  const [loadingTable, setLoadingTable] = useState(false);
  const [rowQuery, setRowQuery] = useState("");

  // Row editor modal state (create | update)
  const [editorState, setEditorState] = useState(null); // { mode: 'create'|'update', tableData, pkValue, draft }
  const [editorError, setEditorError] = useState("");
  const [savingRow, setSavingRow] = useState(false);

  // Delete confirmation modal state
  const [deleteTarget, setDeleteTarget] = useState(null); // { tableName, pkColumn, pkValue, label }
  const [deleteError, setDeleteError] = useState("");
  const [deletingRow, setDeletingRow] = useState(false);

  const [folder, setFolder] = useState("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("size-desc");

  const isLocked = !unlockedPassword;

  // Auto-unlock /db when already signed in as Studio Admin via /admin/login
  useEffect(() => {
    const adminToken = getStoredAdminToken();
    if (adminToken && !unlockedPassword && !data) {
      loadStorage("__admin_token__", { isInitialUnlock: true });
    }
  }, []);

  useEffect(() => {
    if (!isLocked) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timer = window.setTimeout(() => {
      passwordRef.current?.focus();
    }, 50);

    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
    };
  }, [isLocked]);

  useEffect(() => {
    if (!editorState && !deleteTarget) return;
    const onKey = (event) => {
      if (event.key === "Escape") {
        if (!savingRow) setEditorState(null);
        if (!deletingRow) setDeleteTarget(null);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [editorState, deleteTarget, savingRow, deletingRow]);

  const loadStorage = async (pass, { isInitialUnlock = false, silent = false, table = activeTable } = {}) => {
    if (isInitialUnlock) {
      setUnlocking(true);
      setAuthError("");
    } else if (!silent) {
      setLoading(true);
      setError("");
    }

    try {
      const result = await fetchDbStorage({ password: pass, table: table || undefined });
      setData(result);
      setUnlockedPassword(pass);
      setPasswordInput("");
      const availableTables = result?.database?.tableData || [];
      setActiveTable((current) => {
        if (table && availableTables.some((t) => t.name === table)) return table;
        if (current && availableTables.some((t) => t.name === current)) return current;
        return result?.database?.activeTable || availableTables[0]?.name || "";
      });
    } catch (err) {
      if (err?.status === 401) {
        setUnlockedPassword("");
        setData(null);
        setAuthError(err?.message || "Incorrect password. Please try again.");
        window.setTimeout(() => passwordRef.current?.focus(), 40);
      } else if (isInitialUnlock) {
        setAuthError(err?.message || "Unable to reach the studio database endpoint.");
      } else {
        setError(err?.message || "Unable to load database and file storage details.");
      }
    } finally {
      setUnlocking(false);
      setLoading(false);
    }
  };

  const handleSelectTableTab = async (tbl) => {
    setActiveTable(tbl.name);
    setRowQuery("");
    if (tbl.loaded === false && unlockedPassword) {
      setLoadingTable(true);
      try {
        await loadStorage(unlockedPassword, { silent: true, table: tbl.name });
      } finally {
        setLoadingTable(false);
      }
    }
  };

  const handleUnlockSubmit = (event) => {
    event.preventDefault();
    const trimmed = passwordInput.trim();
    if (!trimmed) {
      setAuthError("Please enter the database password.");
      passwordRef.current?.focus();
      return;
    }
    loadStorage(trimmed, { isInitialUnlock: true });
  };

  const handleLock = () => {
    setUnlockedPassword("");
    setData(null);
    setPasswordInput("");
    setAuthError("");
    setError("");
    setActionNotice("");
    setActiveTable("");
    setRowQuery("");
    setEditorState(null);
    setDeleteTarget(null);
  };

  const openCreateModal = (tableData, templateRow = null) => {
    setEditorError("");
    setEditorState({
      mode: "create",
      tableData,
      pkValue: null,
      draft: buildInitialDraft(tableData, templateRow, "create"),
    });
  };

  const openEditModal = (tableData, row) => {
    const pkCol = tableData.primaryKey || "id";
    setEditorError("");
    setEditorState({
      mode: "update",
      tableData,
      pkValue: row[pkCol],
      draft: buildInitialDraft(tableData, row, "update"),
    });
  };

  const handleEditorFieldChange = (colName, value) => {
    setEditorState((prev) =>
      prev
        ? {
            ...prev,
            draft: {
              ...prev.draft,
              [colName]: value,
            },
          }
        : prev
    );
    if (editorError) setEditorError("");
  };

  const handleSaveRow = async (event) => {
    event.preventDefault();
    if (!editorState) return;

    const { mode, tableData, pkValue, draft } = editorState;
    const payloadData = {};

    for (const col of tableData.columnMeta || []) {
      if (mode === "create" && col.isAuto) continue;
      if (mode === "update" && (col.name === tableData.primaryKey || col.name === "created_at")) continue;

      const rawValue = draft[col.name];
      if (isJsonColumn(col)) {
        try {
          payloadData[col.name] = JSON.parse((rawValue || "[]").trim());
        } catch {
          setEditorError(`"${col.name}" must be valid JSON (e.g. ["Tag 1", "Tag 2"]).`);
          return;
        }
      } else {
        payloadData[col.name] = rawValue;
      }
    }

    setSavingRow(true);
    setEditorError("");

    try {
      const response =
        mode === "create"
          ? await createDbRow({
              password: unlockedPassword,
              table: tableData.name,
              data: payloadData,
            })
          : await updateDbRow({
              password: unlockedPassword,
              table: tableData.name,
              pkValue,
              data: payloadData,
            });

      setEditorState(null);
      setActionNotice(response?.message || "Database updated.");
      await loadStorage(unlockedPassword, { silent: true });
    } catch (err) {
      if (err?.status === 401) {
        handleLock();
        setAuthError(err.message);
        return;
      }
      setEditorError(err?.message || "Failed to save changes.");
    } finally {
      setSavingRow(false);
    }
  };

  const openDeleteModal = (tableData, row) => {
    const pkCol = tableData.primaryKey || "id";
    const label = row.name || row.caption || row.subject || row.slug || `#${row[pkCol]}`;
    setDeleteError("");
    setDeleteTarget({
      tableName: tableData.name,
      pkColumn: pkCol,
      pkValue: row[pkCol],
      label: String(label),
    });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeletingRow(true);
    setDeleteError("");

    try {
      const response = await deleteDbRow({
        password: unlockedPassword,
        table: deleteTarget.tableName,
        pkValue: deleteTarget.pkValue,
      });
      setDeleteTarget(null);
      setActionNotice(response?.message || "Record deleted.");
      await loadStorage(unlockedPassword, { silent: true });
    } catch (err) {
      if (err?.status === 401) {
        handleLock();
        setAuthError(err.message);
        return;
      }
      setDeleteError(err?.message || "Unable to delete this record.");
    } finally {
      setDeletingRow(false);
    }
  };

  const database = data?.database;
  const files = data?.files;

  const selectedTableData = useMemo(() => {
    const list = database?.tableData || [];
    return list.find((item) => item.name === activeTable) || list[0] || null;
  }, [database?.tableData, activeTable]);

  const filteredTableRows = useMemo(() => {
    if (!selectedTableData) return [];
    const term = rowQuery.trim().toLowerCase();
    if (!term) return selectedTableData.rows;
    return selectedTableData.rows.filter((row) =>
      Object.values(row).some((val) => formatCell(val).toLowerCase().includes(term))
    );
  }, [selectedTableData, rowQuery]);

  const filteredFiles = useMemo(() => {
    const items = files?.items || [];
    const term = query.trim().toLowerCase();

    const matched = items.filter((item) => {
      if (folder !== "all" && item.folder !== folder) return false;
      if (!term) return true;
      return (
        item.path.toLowerCase().includes(term) ||
        item.extension.toLowerCase().includes(term) ||
        item.folder.toLowerCase().includes(term)
      );
    });

    const sorted = [...matched];
    if (sort === "size-desc") sorted.sort((a, b) => b.bytes - a.bytes || a.path.localeCompare(b.path));
    if (sort === "size-asc") sorted.sort((a, b) => a.bytes - b.bytes || a.path.localeCompare(b.path));
    if (sort === "path-asc") sorted.sort((a, b) => a.path.localeCompare(b.path));
    if (sort === "path-desc") sorted.sort((a, b) => b.path.localeCompare(a.path));
    return sorted;
  }, [files?.items, folder, query, sort]);

  const filteredBytes = useMemo(
    () => filteredFiles.reduce((sum, item) => sum + (item.bytes || 0), 0),
    [filteredFiles]
  );

  return (
    <>
      <PageMeta title="Database Monitoring — Verdant Studio" path="/db" noIndex />
      {/* Password unlock modal */}
      <AnimatePresence>
        {isLocked && (
          <motion.div
            className="fixed inset-0 z-[110] flex items-center justify-center bg-forest/75 px-4 backdrop-blur-md"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduce ? undefined : { opacity: 0 }}
            transition={{ duration: 0.25 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="db-unlock-title"
          >
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? undefined : { opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.35, ease: botanicalEase }}
              className="glass-surface w-full max-w-md p-6 sm:p-8"
            >
              <div className="flex items-start justify-between gap-4 border-b border-forest/12 pb-4">
                <div>
                  <span className="eyebrow text-[8px] text-botanical/70">Protected Studio Route</span>
                  <h2 id="db-unlock-title" className="mt-1.5 font-serif text-2xl leading-none text-forest">
                    Unlock PostgreSQL Inspector
                  </h2>
                </div>
                <LeafIcon className="h-6 w-6 shrink-0 text-botanical/60" />
              </div>

              <p className="mt-4 text-[12px] leading-relaxed text-forest/60">
                Enter the studio access password to inspect PostgreSQL database storage, manage
                live table records, and audit every project file.
              </p>

              <form onSubmit={handleUnlockSubmit} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="db-password-input"
                    className="mb-1.5 block text-[8.5px] font-semibold uppercase tracking-[0.16em] text-forest/55"
                  >
                    Password <span className="text-botanical">*</span>
                  </label>
                  <div className="relative">
                    <input
                      ref={passwordRef}
                      id="db-password-input"
                      type={showPassword ? "text" : "password"}
                      value={passwordInput}
                      onChange={(event) => {
                        setPasswordInput(event.target.value);
                        if (authError) setAuthError("");
                      }}
                      placeholder="Enter access password…"
                      autoComplete="current-password"
                      aria-invalid={Boolean(authError)}
                      aria-describedby={authError ? "db-password-error" : undefined}
                      className={cn(
                        "h-11 w-full border-b bg-transparent pr-16 text-[13px] text-forest outline-none transition-colors placeholder:text-[11.5px] placeholder:text-forest/30 focus:border-botanical",
                        authError ? "border-earth" : "border-forest/25"
                      )}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-0 top-1/2 -translate-y-1/2 px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-forest/50 transition-colors hover:text-forest"
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                  {authError && (
                    <p id="db-password-error" role="alert" className="mt-2 text-[11px] text-earth">
                      {authError}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <Link
                    to="/"
                    className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-forest/50 underline underline-offset-4 transition-colors hover:text-forest"
                  >
                    Back to Home
                  </Link>
                  <button
                    type="submit"
                    disabled={unlocking}
                    className="rounded-full bg-forest px-6 py-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-cream transition-colors hover:bg-botanical disabled:opacity-50"
                  >
                    {unlocking ? "Verifying…" : "Unlock database"}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add / Edit row modal */}
      <AnimatePresence>
        {editorState && (
          <motion.div
            className="fixed inset-0 z-[115] flex items-center justify-center bg-forest/70 px-4 py-6 backdrop-blur-sm"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduce ? undefined : { opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="db-editor-title"
          >
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 14, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? undefined : { opacity: 0, y: 10 }}
              transition={{ duration: 0.25, ease: botanicalEase }}
              className="glass-surface flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden"
            >
              <div className="flex items-center justify-between gap-4 border-b border-forest/12 px-6 py-4">
                <div>
                  <span className="eyebrow text-[8px] text-botanical/70">
                    {editorState.tableData.name}
                  </span>
                  <h3 id="db-editor-title" className="mt-1 font-serif text-2xl leading-none text-forest">
                    {editorState.mode === "create"
                      ? `Add record to ${editorState.tableData.name}`
                      : `Update #${editorState.pkValue} in ${editorState.tableData.name}`}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => !savingRow && setEditorState(null)}
                  aria-label="Close editor"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-forest/15 text-forest/60 hover:bg-forest hover:text-cream"
                >
                  <CloseIcon className="h-3.5 w-3.5" />
                </button>
              </div>

              <form onSubmit={handleSaveRow} className="flex min-h-0 flex-1 flex-col">
                <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
                  {editorError && (
                    <div role="alert" className="border border-earth/35 bg-earth/10 px-4 py-3 text-[11.5px] text-earth">
                      {editorError}
                    </div>
                  )}

                  {(editorState.tableData.columnMeta || []).map((col) => {
                    const isReadOnly =
                      (editorState.mode === "create" && col.isAuto) ||
                      (editorState.mode === "update" &&
                        (col.name === editorState.tableData.primaryKey || col.name === "created_at"));

                    if (editorState.mode === "create" && col.isAuto) {
                      return null;
                    }

                    const value = editorState.draft[col.name];

                    if (isBooleanColumn(col)) {
                      return (
                        <div key={col.name} className="flex items-center justify-between border-b border-forest/10 pb-3">
                          <div>
                            <label htmlFor={`field-${col.name}`} className="text-[10px] font-semibold uppercase tracking-[0.14em] text-forest">
                              {col.name}
                            </label>
                            <p className="text-[10px] text-forest/45">boolean</p>
                          </div>
                          <input
                            id={`field-${col.name}`}
                            type="checkbox"
                            checked={Boolean(value)}
                            disabled={isReadOnly}
                            onChange={(event) => handleEditorFieldChange(col.name, event.target.checked)}
                            className="h-4 w-4 accent-botanical"
                          />
                        </div>
                      );
                    }

                    const isLongText =
                      col.dataType === "text" ||
                      isJsonColumn(col) ||
                      ["description", "blurb", "care_note", "message", "alt"].includes(col.name);

                    return (
                      <div key={col.name}>
                        <label
                          htmlFor={`field-${col.name}`}
                          className="mb-1 flex items-center justify-between text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/65"
                        >
                          <span>
                            {col.name}
                            {!col.nullable && !col.hasDefault && <span className="ml-1 text-botanical">*</span>}
                          </span>
                          <span className="font-normal lowercase tracking-normal text-forest/40">
                            {col.udtName || col.dataType}
                            {col.nullable ? " · optional" : ""}
                          </span>
                        </label>

                        {col.name === "ratio" ? (
                          <select
                            id={`field-${col.name}`}
                            value={value ?? "landscape"}
                            disabled={isReadOnly}
                            onChange={(event) => handleEditorFieldChange(col.name, event.target.value)}
                            className="h-10 w-full border border-forest/20 bg-cream px-3 text-[12.5px] text-forest outline-none focus:border-botanical"
                          >
                            <option value="landscape">landscape</option>
                            <option value="portrait">portrait</option>
                            <option value="square">square</option>
                          </select>
                        ) : isLongText ? (
                          <textarea
                            id={`field-${col.name}`}
                            rows={isJsonColumn(col) ? 4 : 3}
                            value={value ?? ""}
                            disabled={isReadOnly}
                            onChange={(event) => handleEditorFieldChange(col.name, event.target.value)}
                            placeholder={isJsonColumn(col) ? '["Item 1", "Item 2"]' : `Enter ${col.name}…`}
                            className={cn(
                              "w-full border border-forest/20 bg-cream px-3 py-2 text-[12.5px] text-forest outline-none focus:border-botanical disabled:opacity-55",
                              isJsonColumn(col) && "font-mono text-[11.5px]"
                            )}
                          />
                        ) : (
                          <input
                            id={`field-${col.name}`}
                            type={isIntegerColumn(col) ? "number" : "text"}
                            value={value ?? ""}
                            disabled={isReadOnly}
                            onChange={(event) => handleEditorFieldChange(col.name, event.target.value)}
                            placeholder={`Enter ${col.name}…`}
                            className="h-10 w-full border border-forest/20 bg-cream px-3 text-[12.5px] text-forest outline-none focus:border-botanical disabled:opacity-55"
                          />
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-end gap-3 border-t border-forest/12 bg-cream px-6 py-4">
                  <button
                    type="button"
                    disabled={savingRow}
                    onClick={() => setEditorState(null)}
                    className="rounded-full border border-forest/20 px-5 py-2 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-forest/70 hover:border-forest hover:text-forest"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingRow}
                    className="rounded-full bg-forest px-6 py-2 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-cream transition-colors hover:bg-botanical disabled:opacity-50"
                  >
                    {savingRow
                      ? "Saving…"
                      : editorState.mode === "create"
                        ? "Add record"
                        : "Save changes"}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete confirmation modal */}
      <AnimatePresence>
        {deleteTarget && (
          <motion.div
            className="fixed inset-0 z-[115] flex items-center justify-center bg-forest/70 px-4 backdrop-blur-sm"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduce ? undefined : { opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="db-delete-title"
          >
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 12, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? undefined : { opacity: 0, y: 8 }}
              transition={{ duration: 0.25, ease: botanicalEase }}
              className="glass-surface w-full max-w-md p-6"
            >
              <span className="eyebrow text-[8px] text-earth">Confirm Deletion</span>
              <h3 id="db-delete-title" className="mt-1.5 font-serif text-2xl text-forest">
                Delete from {deleteTarget.tableName}?
              </h3>
              <p className="mt-3 text-[12px] leading-relaxed text-forest/65">
                You are about to permanently remove{" "}
                <strong className="font-semibold text-forest">{deleteTarget.label}</strong> (
                {deleteTarget.pkColumn}: {String(deleteTarget.pkValue)}). This cannot be undone.
              </p>

              {deleteError && (
                <p role="alert" className="mt-3 border border-earth/30 bg-earth/10 px-3 py-2 text-[11px] text-earth">
                  {deleteError}
                </p>
              )}

              <div className="mt-6 flex items-center justify-end gap-3">
                <button
                  type="button"
                  disabled={deletingRow}
                  onClick={() => setDeleteTarget(null)}
                  className="rounded-full border border-forest/20 px-5 py-2 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-forest/70 hover:border-forest hover:text-forest"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deletingRow}
                  onClick={handleConfirmDelete}
                  className="rounded-full bg-earth px-5 py-2 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-cream transition-opacity hover:opacity-90 disabled:opacity-50"
                >
                  {deletingRow ? "Deleting…" : "Delete record"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <PageIntro
        eyebrow="Studio storage"
        index="DB"
        crumbs={[{ label: "Home", to: "/" }, { label: "Storage & Database" }]}
        title={[
          <>Database &amp;</>,
          <>
            file <span className="italic-accent text-botanical">inventory.</span>
          </>,
        ]}
        description="Live PostgreSQL database capacity, full CRUD record management, and the exact size of every file across the Verdant Botanical Atelier workspace."
        meta={["Password protected", "Add · Update · Delete", "Every workspace file"]}
        image="/images/gallery-greenhouse.webp"
        imageAlt="Botanical greenhouse shelves neatly arranged under soft daylight"
        caption="Live storage & data management"
      />

      <section aria-label="Database and file storage metrics" className="bg-ivory pb-20 sm:pb-24">
        <div className="container-edge">
          <div className="flex flex-wrap items-center justify-between gap-4 border-y border-forest/12 py-4">
            <p className="text-[10px] uppercase tracking-[0.16em] text-forest/50">
              {data?.generatedAt
                ? `Last inspected: ${new Date(data.generatedAt).toLocaleString()}`
                : "Locked — enter password to inspect PostgreSQL & workspace storage"}
            </p>
            <div className="flex items-center gap-2.5">
              {!isLocked && (
                <>
                  <button
                    type="button"
                    onClick={() => loadStorage(unlockedPassword)}
                    disabled={loading}
                    className="rounded-full border border-forest/20 px-4 py-2 text-[9px] font-semibold uppercase tracking-[0.14em] text-forest transition-colors hover:border-forest hover:bg-forest hover:text-cream disabled:opacity-45"
                  >
                    {loading ? "Refreshing…" : "Refresh data"}
                  </button>
                  <button
                    type="button"
                    onClick={handleLock}
                    className="rounded-full border border-earth/30 px-4 py-2 text-[9px] font-semibold uppercase tracking-[0.14em] text-earth transition-colors hover:bg-earth hover:text-cream"
                  >
                    Lock
                  </button>
                </>
              )}
            </div>
          </div>

          {actionNotice && (
            <div
              role="status"
              className="mt-5 flex items-center justify-between gap-4 border border-botanical/25 bg-sage/20 px-4 py-3 text-[12px] text-forest"
            >
              <span className="flex items-center gap-2">
                <CheckIcon className="h-4 w-4 text-botanical" />
                {actionNotice}
              </span>
              <button
                type="button"
                onClick={() => setActionNotice("")}
                aria-label="Dismiss notification"
                className="text-forest/50 hover:text-forest"
              >
                <CloseIcon className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {isLocked ? (
            <div className="mt-10 border border-forest/12 bg-cream p-12 text-center">
              <LeafIcon className="mx-auto h-8 w-8 text-botanical/50" />
              <p className="mt-4 font-serif text-2xl italic text-forest/75">
                This database view is locked.
              </p>
              <p className="mt-2 text-[11.5px] text-forest/50">
                Enter the studio password in the prompt to view and manage PostgreSQL records.
              </p>
            </div>
          ) : loading ? (
            <div aria-busy="true" aria-label="Loading storage telemetry" className="mt-8 space-y-8">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-32 animate-pulse rounded-[3px] border border-forest/10 bg-sage-soft/45 motion-reduce:animate-none"
                  />
                ))}
              </div>
              <div className="h-56 animate-pulse rounded-[3px] border border-forest/10 bg-sage-soft/35 motion-reduce:animate-none" />
              <div className="h-80 animate-pulse rounded-[3px] border border-forest/10 bg-sage-soft/35 motion-reduce:animate-none" />
            </div>
          ) : error ? (
            <div role="alert" className="mt-10 border border-earth/25 bg-cream p-10 text-center">
              <LeafIcon className="mx-auto h-8 w-8 text-earth/60" />
              <p className="mt-4 font-serif text-2xl italic text-forest">
                Unable to reach the storage endpoint.
              </p>
              <p className="mx-auto mt-2 max-w-[52ch] text-[12px] text-forest/55">{error}</p>
              <button
                type="button"
                onClick={() => loadStorage(unlockedPassword)}
                className="mt-5 rounded-full bg-forest px-5 py-2.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-cream transition-colors hover:bg-botanical"
              >
                Try again
              </button>
            </div>
          ) : (
            <>
              {/* Summary metrics */}
              <div className="mt-8 grid gap-px overflow-hidden rounded-sm border border-forest/12 bg-forest/12 sm:grid-cols-2 lg:grid-cols-4">
                <div className="bg-cream p-6">
                  <span className="eyebrow text-[8px] text-forest/45">Total database size</span>
                  <p className="mt-2 font-serif text-3xl text-forest">
                    {database?.connected ? database.totalPretty : "Offline"}
                  </p>
                  <p className="mt-1.5 text-[11px] text-forest/55">
                    {database?.connected
                      ? `${database.name} · ${database.activeConnections ?? 1} active conn.`
                      : "PostgreSQL connection unavailable"}
                  </p>
                </div>

                <div className="bg-cream p-6">
                  <span className="eyebrow text-[8px] text-forest/45">Tables &amp; indexes</span>
                  <p className="mt-2 font-serif text-3xl text-forest">
                    {database?.connected ? database.tablesPretty : "—"}
                  </p>
                  <p className="mt-1.5 text-[11px] text-forest/55">
                    {database?.connected
                      ? `${database.tableCount} tables · ${database.totalRows.toLocaleString()} rows`
                      : "Connect database to inspect tables"}
                  </p>
                </div>

                <div className="bg-cream p-6">
                  <span className="eyebrow text-[8px] text-forest/45">Total project files</span>
                  <p className="mt-2 font-serif text-3xl text-forest">{files?.totalPretty || "0 B"}</p>
                  <p className="mt-1.5 text-[11px] text-forest/55">
                    {(files?.totalCount || 0).toLocaleString()} files · {(files?.totalBytes || 0).toLocaleString()} bytes
                  </p>
                </div>

                <div className="bg-cream p-6">
                  <span className="eyebrow text-[8px] text-forest/45">Combined footprint</span>
                  <p className="mt-2 font-serif text-3xl text-forest">
                    {formatBytesClient((database?.totalBytes || 0) + (files?.totalBytes || 0))}
                  </p>
                  <p className="mt-1.5 text-[11px] text-forest/55">
                    Excludes {(files?.excludedDirectories || ["node_modules", ".git"]).join(" & ")}
                  </p>
                </div>
              </div>

              {/* PostgreSQL tables */}
              <Reveal className="mt-12">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <SectionTag index="01" className="mb-3">
                      PostgreSQL Storage
                    </SectionTag>
                    <h2 className="serif-display text-[clamp(1.8rem,3.4vw,2.6rem)] text-forest">
                      Database <span className="italic-accent text-botanical">tables.</span>
                    </h2>
                  </div>
                  {database?.version && (
                    <p className="max-w-[52ch] text-[10px] text-forest/45">{database.version}</p>
                  )}
                </div>

                {!database?.connected ? (
                  <div role="alert" className="mt-5 border border-earth/30 bg-earth/10 p-5">
                    <p className="text-[12px] font-semibold text-earth">
                      PostgreSQL could not be queried.
                    </p>
                    <p className="mt-1 text-[11px] text-forest/65">{database?.error}</p>
                  </div>
                ) : database.tables.length === 0 ? (
                  <div className="mt-5 border border-forest/12 bg-cream p-6 text-[12px] text-forest/60">
                    Connected to <strong>{database.name}</strong> ({database.totalPretty}), but no
                    public tables exist yet. Run <code>backend/init_db.php</code> or{" "}
                    <code>backend/schema.sql</code> to create and seed them.
                  </div>
                ) : (
                  <div className="mt-5 overflow-x-auto border border-forest/12 bg-cream">
                    <table className="w-full min-w-[640px] border-collapse text-left">
                      <thead>
                        <tr className="border-b border-forest/12 text-[8.5px] font-semibold uppercase tracking-[0.16em] text-forest/45">
                          <th className="px-4 py-3.5">Table</th>
                          <th className="px-4 py-3.5 text-right">Rows</th>
                          <th className="px-4 py-3.5 text-right">Heap Size</th>
                          <th className="px-4 py-3.5 text-right">Indexes</th>
                          <th className="px-4 py-3.5 text-right">Total Size</th>
                          <th className="px-4 py-3.5">Share</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-forest/10 text-[12.5px] text-forest">
                        {database.tables.map((table) => {
                          const share =
                            database.tablesBytes > 0
                              ? Math.round((table.totalBytes / database.tablesBytes) * 100)
                              : 0;
                          return (
                            <tr key={`${table.schema}.${table.name}`} className="transition-colors hover:bg-ivory/70">
                              <td className="px-4 py-3.5 font-medium">
                                <span className="text-forest/40">{table.schema}.</span>
                                {table.name}
                              </td>
                              <td className="px-4 py-3.5 text-right tabular-nums">
                                {table.rows.toLocaleString()}
                              </td>
                              <td className="px-4 py-3.5 text-right tabular-nums text-forest/70">
                                {table.tablePretty}
                              </td>
                              <td className="px-4 py-3.5 text-right tabular-nums text-forest/70">
                                {table.indexPretty}
                              </td>
                              <td className="px-4 py-3.5 text-right font-medium tabular-nums">
                                {table.totalPretty}
                                <span className="ml-1.5 text-[10px] text-forest/40">
                                  ({table.totalBytes.toLocaleString()} B)
                                </span>
                              </td>
                              <td className="w-36 px-4 py-3.5">
                                <div className="flex items-center gap-2">
                                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-forest/10">
                                    <div
                                      className="h-full rounded-full bg-botanical"
                                      style={{ width: `${Math.max(share, 4)}%` }}
                                    />
                                  </div>
                                  <span className="w-8 text-right text-[10px] tabular-nums text-forest/50">
                                    {share}%
                                  </span>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </Reveal>

              {/* Live PostgreSQL table records with Add / Update / Duplicate / Delete */}
              {database?.connected && (database?.tableData?.length || 0) > 0 && (
                <Reveal className="mt-14">
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <SectionTag index="02" className="mb-3">
                        PostgreSQL Records
                      </SectionTag>
                      <h2 className="serif-display text-[clamp(1.8rem,3.4vw,2.6rem)] text-forest">
                        Data in <span className="italic-accent text-botanical">database.</span>
                      </h2>
                    </div>
                    {selectedTableData && (
                      <div className="flex flex-wrap items-center gap-3">
                        <p className="text-[10.5px] text-forest/50">
                          Showing {filteredTableRows.length} of {selectedTableData.totalRows} rows in{" "}
                          <strong className="font-semibold text-forest">{selectedTableData.name}</strong>
                        </p>
                        {selectedTableData.readOnly ? (
                          <span className="rounded-full border border-forest/20 px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-forest/55">
                            Protected Audit / Auth Table (Read-Only)
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => openCreateModal(selectedTableData)}
                            className="rounded-full bg-forest px-4 py-2 text-[9px] font-semibold uppercase tracking-[0.14em] text-cream transition-colors hover:bg-botanical"
                          >
                            + Add row
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="no-scrollbar -mx-1 mt-5 flex items-center gap-1.5 overflow-x-auto px-1 pb-1">
                    {database.tableData.map((tbl) => {
                      const active = selectedTableData?.name === tbl.name;
                      return (
                        <button
                          key={tbl.name}
                          type="button"
                          onClick={() => handleSelectTableTab(tbl)}
                          aria-pressed={active}
                          className={cn(
                            "shrink-0 rounded-full border px-3.5 py-2 text-[9px] font-semibold uppercase tracking-[0.12em] transition-colors",
                            active
                              ? "border-forest bg-forest text-cream"
                              : "border-forest/15 text-forest/60 hover:border-forest/40 hover:text-forest"
                          )}
                        >
                          {tbl.name} ({tbl.totalRows})
                        </button>
                      );
                    })}
                  </div>

                  {selectedTableData && (
                    <>
                      <div className="mt-4 flex items-center justify-between gap-4 border-y border-forest/12 py-3.5">
                        <div className="relative w-full sm:max-w-[360px]">
                          <label htmlFor="db-row-search" className="sr-only">
                            Filter rows in {selectedTableData.name}
                          </label>
                          <input
                            id="db-row-search"
                            type="search"
                            value={rowQuery}
                            onChange={(event) => setRowQuery(event.target.value)}
                            placeholder={`Search records in ${selectedTableData.name}…`}
                            className="h-9 w-full border-b border-forest/20 bg-transparent pr-8 text-[12.5px] text-forest outline-none transition-colors placeholder:text-[11px] placeholder:text-forest/30 focus:border-botanical"
                          />
                          {rowQuery && (
                            <button
                              type="button"
                              onClick={() => setRowQuery("")}
                              aria-label="Clear table row search"
                              className="absolute right-0 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-forest/45 hover:bg-sage/25 hover:text-forest"
                            >
                              <CloseIcon className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                        <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-forest/40">
                          {selectedTableData.columns.length} columns · PK: {selectedTableData.primaryKey || "id"}
                        </span>
                      </div>

                      <div className="mt-4 max-h-[540px] overflow-auto border border-forest/12 bg-cream">
                        {loadingTable ? (
                          <div className="py-12 text-center text-[12px] text-forest/55">
                            Loading rows from <strong>{selectedTableData.name}</strong>…
                          </div>
                        ) : filteredTableRows.length === 0 ? (
                          <div className="py-12 text-center text-[12px] text-forest/55">
                            No rows found in <strong>{selectedTableData.name}</strong>.
                          </div>
                        ) : (
                          <table className="w-full border-collapse text-left">
                            <thead className="sticky top-0 z-10 bg-ivory">
                              <tr className="border-b border-forest/15 text-[8.5px] font-semibold uppercase tracking-[0.14em] text-forest/55">
                                <th className="whitespace-nowrap px-3.5 py-3">Actions</th>
                                {selectedTableData.columns.map((col) => (
                                  <th key={col} className="whitespace-nowrap px-3.5 py-3">
                                    {col}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-forest/10 text-[11.5px] text-forest">
                              {filteredTableRows.map((row, rowIdx) => (
                                <tr key={row[selectedTableData.primaryKey || "id"] ?? rowIdx} className="align-top transition-colors hover:bg-ivory/60">
                                  <td className="whitespace-nowrap px-3.5 py-2.5">
                                    {selectedTableData.readOnly ? (
                                      <span className="text-[9px] uppercase tracking-[0.1em] text-forest/40">
                                        Read-only
                                      </span>
                                    ) : (
                                      <div className="flex items-center gap-1.5">
                                        <button
                                          type="button"
                                          onClick={() => openEditModal(selectedTableData, row)}
                                          className="rounded-full border border-forest/20 px-2.5 py-1 text-[8.5px] font-semibold uppercase tracking-[0.1em] text-forest transition-colors hover:border-forest hover:bg-forest hover:text-cream"
                                        >
                                          Edit
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => openCreateModal(selectedTableData, row)}
                                          title="Duplicate row into Add form"
                                          className="rounded-full border border-botanical/30 px-2.5 py-1 text-[8.5px] font-semibold uppercase tracking-[0.1em] text-botanical transition-colors hover:bg-botanical hover:text-cream"
                                        >
                                          Copy
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => openDeleteModal(selectedTableData, row)}
                                          className="rounded-full border border-earth/30 px-2.5 py-1 text-[8.5px] font-semibold uppercase tracking-[0.1em] text-earth transition-colors hover:bg-earth hover:text-cream"
                                        >
                                          Delete
                                        </button>
                                      </div>
                                    )}
                                  </td>
                                  {selectedTableData.columns.map((col) => {
                                    const formatted = formatCell(row[col]);
                                    const isNull = row[col] === null || row[col] === undefined;
                                    return (
                                      <td
                                        key={col}
                                        title={formatted}
                                        className={cn(
                                          "max-w-[260px] truncate px-3.5 py-2.5",
                                          isNull && "italic text-forest/35"
                                        )}
                                      >
                                        {formatted}
                                      </td>
                                    );
                                  })}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        )}
                      </div>
                    </>
                  )}
                </Reveal>
              )}

              {/* Schema Relationships & Recent Activity */}
              {(database?.relationships?.length > 0 || database?.recentLogs?.length > 0) && (
                <Reveal className="mt-14">
                  <div className="row g-4">
                    <div className="col-12 col-lg-5">
                      <div className="border border-forest/12 bg-cream p-5">
                        <SectionTag index="FK" className="mb-3">
                          Foreign Key Relationships
                        </SectionTag>
                        {database?.relationships?.length ? (
                          <ul className="space-y-2 text-[12px] text-forest/75">
                            {database.relationships.map((fk, idx) => (
                              <li key={idx} className="border-b border-forest/10 pb-2">
                                <strong>{fk.sourceTable}.{fk.sourceColumn}</strong> →{" "}
                                <strong>{fk.targetTable}.{fk.targetColumn}</strong>{" "}
                                <span className="text-[10px] uppercase text-botanical">({fk.deleteRule})</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-[12px] text-forest/55">No foreign key constraints recorded.</p>
                        )}
                      </div>
                    </div>
                    <div className="col-12 col-lg-7">
                      <div className="border border-forest/12 bg-cream p-5">
                        <SectionTag index="LOG" className="mb-3">
                          Recent Administrative &amp; DB Activity
                        </SectionTag>
                        {database?.recentLogs?.length ? (
                          <ul className="space-y-2 text-[11.5px] text-forest/75">
                            {database.recentLogs.slice(0, 8).map((log) => (
                              <li key={log.id} className="flex items-center justify-between gap-3 border-b border-forest/10 pb-2">
                                <span>
                                  <strong className="text-botanical">{log.action}</strong> — {log.details || log.entity_type}
                                </span>
                                <span className="shrink-0 text-[10px] text-forest/45">
                                  {log.created_at ? new Date(log.created_at).toLocaleString() : ""}
                                </span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-[12px] text-forest/55">No recent activity logged.</p>
                        )}
                      </div>
                    </div>
                  </div>
                </Reveal>
              )}

              {/* Every project file */}
              <Reveal className="mt-14">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <SectionTag index="03" className="mb-3">
                      Workspace Files
                    </SectionTag>
                    <h2 className="serif-display text-[clamp(1.8rem,3.4vw,2.6rem)] text-forest">
                      Each &amp; every <span className="italic-accent text-botanical">file.</span>
                    </h2>
                  </div>
                  <p className="text-[10.5px] text-forest/50">
                    Showing {filteredFiles.length} of {files?.totalCount || 0} files ·{" "}
                    <strong className="font-semibold text-forest">{formatBytesClient(filteredBytes)}</strong>
                  </p>
                </div>

                {/* Folder filter chips */}
                <div className="no-scrollbar -mx-1 mt-5 flex items-center gap-1.5 overflow-x-auto px-1 pb-1">
                  <button
                    type="button"
                    onClick={() => setFolder("all")}
                    aria-pressed={folder === "all"}
                    className={cn(
                      "shrink-0 rounded-full border px-3.5 py-2 text-[9px] font-semibold uppercase tracking-[0.12em] transition-colors",
                      folder === "all"
                        ? "border-forest bg-forest text-cream"
                        : "border-forest/15 text-forest/60 hover:border-forest/40 hover:text-forest"
                    )}
                  >
                    All ({files?.totalCount || 0}) · {files?.totalPretty}
                  </button>
                  {(files?.folders || []).map((item) => {
                    const active = folder === item.name;
                    return (
                      <button
                        key={item.name}
                        type="button"
                        onClick={() => setFolder(item.name)}
                        aria-pressed={active}
                        className={cn(
                          "shrink-0 rounded-full border px-3.5 py-2 text-[9px] font-semibold uppercase tracking-[0.12em] transition-colors",
                          active
                            ? "border-forest bg-forest text-cream"
                            : "border-forest/15 text-forest/60 hover:border-forest/40 hover:text-forest"
                        )}
                      >
                        {item.name} ({item.count}) · {item.pretty}
                      </button>
                    );
                  })}
                </div>

                {/* Search & sort */}
                <div className="mt-4 flex flex-col gap-4 border-y border-forest/12 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="relative w-full sm:max-w-[360px]">
                    <label htmlFor="file-search" className="sr-only">
                      Search files by path or extension
                    </label>
                    <input
                      id="file-search"
                      type="search"
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      placeholder="Filter by file path, folder or extension…"
                      className="h-10 w-full border-b border-forest/20 bg-transparent pr-8 text-[12.5px] text-forest outline-none transition-colors placeholder:text-[11px] placeholder:text-forest/30 focus:border-botanical"
                    />
                    {query && (
                      <button
                        type="button"
                        onClick={() => setQuery("")}
                        aria-label="Clear file search"
                        className="absolute right-0 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-forest/45 hover:bg-sage/25 hover:text-forest"
                      >
                        <CloseIcon className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-4">
                    <label htmlFor="file-sort" className="sr-only">
                      Sort files
                    </label>
                    <select
                      id="file-sort"
                      value={sort}
                      onChange={(event) => setSort(event.target.value)}
                      className="h-9 border-b border-forest/20 bg-transparent pr-4 text-[9px] font-semibold uppercase tracking-[0.12em] text-forest/65 outline-none focus:border-botanical"
                    >
                      {sortOptions.map((option) => (
                        <option key={option.id} value={option.id}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* File table */}
                <div className="mt-5 overflow-x-auto border border-forest/12 bg-cream">
                  {filteredFiles.length === 0 ? (
                    <div className="py-12 text-center text-[12px] text-forest/55">
                      No files match your filter.
                    </div>
                  ) : (
                    <table className="w-full min-w-[680px] border-collapse text-left">
                      <thead>
                        <tr className="border-b border-forest/12 text-[8.5px] font-semibold uppercase tracking-[0.16em] text-forest/45">
                          <th className="px-4 py-3.5">#</th>
                          <th className="px-4 py-3.5">File path</th>
                          <th className="px-4 py-3.5">Folder</th>
                          <th className="px-4 py-3.5">Type</th>
                          <th className="px-4 py-3.5 text-right">Bytes</th>
                          <th className="px-4 py-3.5 text-right">Size</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-forest/10 text-[12px] text-forest">
                        {filteredFiles.map((file, index) => (
                          <tr key={file.path} className="transition-colors hover:bg-ivory/70">
                            <td className="px-4 py-2.5 text-[10px] tabular-nums text-forest/35">
                              {String(index + 1).padStart(2, "0")}
                            </td>
                            <td className="px-4 py-2.5 font-mono text-[11.5px] text-forest">
                              {file.path}
                            </td>
                            <td className="px-4 py-2.5 text-[10px] uppercase tracking-[0.12em] text-forest/55">
                              {file.folder}
                            </td>
                            <td className="px-4 py-2.5">
                              <span className="rounded-full border border-forest/15 px-2 py-0.5 text-[9px] uppercase tracking-[0.1em] text-forest/60">
                                {file.extension}
                              </span>
                            </td>
                            <td className="px-4 py-2.5 text-right tabular-nums text-forest/55">
                              {file.bytes.toLocaleString()}
                            </td>
                            <td className="px-4 py-2.5 text-right font-medium tabular-nums">
                              {file.pretty}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </Reveal>
            </>
          )}

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-forest/12 pt-6">
            <TextLink to="/products">Explore the plant collection</TextLink>
            <CtaButton to="/contact" variant="outline">
              Contact the studio
            </CtaButton>
          </div>
        </div>
      </section>
    </>
  );
}
