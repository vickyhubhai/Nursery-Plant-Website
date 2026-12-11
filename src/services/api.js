import {
  blogPosts as fallbackBlogPosts,
  defaultSiteSettings,
  faqs as fallbackFaqs,
  plantCategories as fallbackCategories,
} from "@/data/content";

const DEFAULT_API_BASE_URL = "https://nursery-plant-backend.onrender.com/api";

function getApiBaseUrl() {
  const configured = import.meta.env.VITE_API_BASE_URL;
  const resolved =
    typeof configured === "string" && configured.trim() !== ""
      ? configured.trim().replace(/\/+$/, "")
      : DEFAULT_API_BASE_URL;

  // In the local Vite dev server, proxy the remote HTTPS backend via /api to avoid browser CORS blocks
  if (
    import.meta.env.DEV &&
    typeof window !== "undefined" &&
    (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") &&
    resolved.startsWith("https://")
  ) {
    return "/api";
  }

  return resolved;
}

export class ApiError extends Error {
  constructor(message, { status = 0, errors = null, data = null } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
    this.data = data;
  }
}

function buildUrl(endpoint, params = {}) {
  const base = getApiBaseUrl();
  const normalizedEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const url = new URL(`${base}${normalizedEndpoint}`, window.location.origin);

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      url.searchParams.set(key, String(value));
    }
  });

  return url.toString();
}

async function request(endpoint, { method = "GET", params, body, headers: customHeaders, signal } = {}) {
  const url = buildUrl(endpoint, params);
  const headers = {
    Accept: "application/json",
    ...(customHeaders || {}),
  };

  const options = {
    method,
    headers,
    signal,
  };

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(url, options);
  } catch (error) {
    if (error?.name === "AbortError") {
      throw error;
    }
    throw new ApiError("Unable to reach the Verdant studio server. Please check that the API is running.", {
      status: 0,
    });
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const message = payload?.error || `Request failed (${response.status}).`;
    throw new ApiError(message, {
      status: response.status,
      errors: payload?.errors || null,
      data: payload,
    });
  }

  return payload;
}

/**
 * Fetches the plant collection from the PHP/PostgreSQL API.
 */
export async function fetchProducts({ search = "", category = "all", sort = "curated", featured, page, limit, signal } = {}) {
  const payload = await request("/products.php", {
    params: {
      search: search.trim() || undefined,
      category: category && category !== "all" ? category : undefined,
      sort: sort && sort !== "curated" ? sort : undefined,
      featured: featured === undefined ? undefined : String(Boolean(featured)),
      page,
      limit,
    },
    signal,
  });

  return {
    plants: Array.isArray(payload?.data) ? payload.data : [],
    meta: payload?.meta || { total: 0, categories: [] },
  };
}

/**
 * Fetches studio services from the PHP/PostgreSQL API.
 */
export async function fetchServices({ limit, signal } = {}) {
  const payload = await request("/services.php", {
    params: { limit },
    signal,
  });

  return {
    services: Array.isArray(payload?.data) ? payload.data : [],
    meta: payload?.meta || { total: 0 },
  };
}

/**
 * Fetches a single plant by its slug.
 */
export async function fetchProductBySlug(slug, { signal } = {}) {
  if (!slug) return null;
  const payload = await request("/products.php", {
    params: { slug },
    signal,
  });
  return payload?.data || null;
}

/**
 * Fetches gallery photographs from the PHP/PostgreSQL API.
 */
export async function fetchGallery({ category = "all", limit, signal } = {}) {
  const payload = await request("/gallery.php", {
    params: {
      category: category && category !== "all" ? category : undefined,
      limit,
    },
    signal,
  });

  return {
    photos: Array.isArray(payload?.data) ? payload.data : [],
    meta: payload?.meta || { total: 0, categories: [] },
  };
}

/**
 * Submits a contact enquiry to the PHP/PostgreSQL API.
 */
export async function submitContactInquiry(
  { name, email, phone = "", subject, message, plantSlug, website = "" },
  { signal } = {}
) {
  return request("/contact.php", {
    method: "POST",
    body: {
      name,
      email,
      phone: phone || "",
      subject,
      message,
      plantSlug: plantSlug || null,
      website,
    },
    signal,
  });
}

export async function fetchCategories({ signal } = {}) {
  try {
    const payload = await request("/categories.php", { signal });
    if (Array.isArray(payload?.data) && payload.data.length > 0) {
      return payload.data;
    }
  } catch (err) {
    if (err?.name === "AbortError") throw err;
  }
  return fallbackCategories.filter((c) => c.id !== "all");
}

export async function fetchFaqs({ category = "all", search = "", signal } = {}) {
  try {
    const payload = await request("/faqs.php", {
      params: {
        category: category && category !== "all" ? category : undefined,
        search: search.trim() || undefined,
      },
      signal,
    });
    if (Array.isArray(payload?.data)) {
      return payload.data;
    }
  } catch (err) {
    if (err?.name === "AbortError") throw err;
  }
  const term = search.trim().toLowerCase();
  return fallbackFaqs.filter((f) => {
    const catMatch = category === "all" || f.category === category;
    if (!catMatch) return false;
    if (!term) return true;
    return `${f.question} ${f.answer}`.toLowerCase().includes(term);
  });
}

export async function fetchBlogPosts({ category = "all", search = "", signal } = {}) {
  try {
    const payload = await request("/blog.php", {
      params: {
        category: category && category !== "all" ? category : undefined,
        search: search.trim() || undefined,
      },
      signal,
    });
    if (Array.isArray(payload?.data)) {
      return payload.data;
    }
  } catch (err) {
    if (err?.name === "AbortError") throw err;
  }
  const term = search.trim().toLowerCase();
  return fallbackBlogPosts.filter((p) => {
    const catMatch = category === "all" || p.category === category;
    if (!catMatch) return false;
    if (!term) return true;
    return `${p.title} ${p.excerpt} ${p.category}`.toLowerCase().includes(term);
  });
}

export async function fetchBlogPostBySlug(slug, { signal } = {}) {
  if (!slug) return null;
  try {
    const payload = await request("/blog.php", { params: { slug }, signal });
    if (payload?.data) return payload.data;
  } catch (err) {
    if (err?.name === "AbortError") throw err;
  }
  return fallbackBlogPosts.find((p) => p.slug === slug) || null;
}

export async function fetchTestimonials({ signal } = {}) {
  try {
    const payload = await request("/testimonials.php", { signal });
    return Array.isArray(payload?.data) ? payload.data : [];
  } catch (err) {
    if (err?.name === "AbortError") throw err;
    return [];
  }
}

export async function submitTestimonial({ authorName, roleOrContext, quote, plantName = "", website = "" }, { signal } = {}) {
  return request("/testimonials.php", {
    method: "POST",
    body: { authorName, roleOrContext, quote, plantName, website },
    signal,
  });
}

export async function subscribeNewsletter({ email, name = "", website = "" }, { signal } = {}) {
  return request("/newsletter.php", {
    method: "POST",
    body: { email, name, website },
    signal,
  });
}

export async function fetchSiteSettings({ signal } = {}) {
  try {
    const payload = await request("/settings.php", { signal });
    if (payload?.data && typeof payload.data === "object") {
      return { ...defaultSiteSettings, ...payload.data };
    }
  } catch (err) {
    if (err?.name === "AbortError") throw err;
  }
  return defaultSiteSettings;
}

export async function uploadStudioImage(token, file, { signal } = {}) {
  const url = buildUrl("/upload.php");
  const formData = new FormData();
  formData.append("image", file);
  const response = await fetch(url, {
    method: "POST",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: formData,
    signal,
  });
  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }
  if (!response.ok) {
    throw new ApiError(payload?.error || `Upload failed (${response.status}).`, {
      status: response.status,
      data: payload,
    });
  }
  return payload?.data || null;
}

function dbAuthHeaders() {
  const token = getStoredAdminToken();
  return token ? { Authorization: `Bearer ${token}` } : undefined;
}

/**
 * Fetches PostgreSQL database storage, live table data, and every project file's storage size.
 */
export async function fetchDbStorage({ password, table, signal } = {}) {
  const payload = await request("/db.php", {
    method: "POST",
    headers: dbAuthHeaders(),
    body: { action: "inspect", password: password || "", table: table || undefined },
    signal,
  });
  return payload?.data || null;
}

/**
 * Inserts a new row into a public PostgreSQL table via /db.php.
 */
export async function createDbRow({ password, table, data, signal } = {}) {
  return request("/db.php", {
    method: "POST",
    headers: dbAuthHeaders(),
    body: { action: "create", password: password || "", table, data },
    signal,
  });
}

/**
 * Updates an existing row in a public PostgreSQL table via /db.php.
 */
export async function updateDbRow({ password, table, pkValue, data, signal } = {}) {
  return request("/db.php", {
    method: "POST",
    headers: dbAuthHeaders(),
    body: { action: "update", password: password || "", table, pkValue, data },
    signal,
  });
}

/**
 * Deletes a row from a public PostgreSQL table via /db.php.
 */
export async function deleteDbRow({ password, table, pkValue, signal } = {}) {
  return request("/db.php", {
    method: "POST",
    headers: dbAuthHeaders(),
    body: { action: "delete", password: password || "", table, pkValue },
    signal,
  });
}

const ADMIN_TOKEN_KEY = "verdant_admin_token";

export function getStoredAdminToken() {
  try {
    return window.localStorage.getItem(ADMIN_TOKEN_KEY) || window.sessionStorage.getItem(ADMIN_TOKEN_KEY) || "";
  } catch {
    return "";
  }
}

export function setStoredAdminToken(token, remember = false) {
  try {
    window.localStorage.removeItem(ADMIN_TOKEN_KEY);
    window.sessionStorage.removeItem(ADMIN_TOKEN_KEY);
    if (!token) return;
    if (remember) {
      window.localStorage.setItem(ADMIN_TOKEN_KEY, token);
    } else {
      window.sessionStorage.setItem(ADMIN_TOKEN_KEY, token);
    }
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function clearStoredAdminToken() {
  setStoredAdminToken("", false);
}

/**
 * Signs in to the Verdant Admin API and receives a signed Bearer token.
 */
export async function adminLogin({ email, password, remember = false, signal } = {}) {
  const payload = await request("/admin.php", {
    method: "POST",
    body: { action: "login", email, password, remember },
    signal,
  });
  return payload?.data || null;
}

/**
 * Verifies the stored admin Bearer token.
 */
export async function adminVerify(token, { signal } = {}) {
  const payload = await request("/admin.php", {
    method: "POST",
    body: { action: "verify" },
    headers: { Authorization: `Bearer ${token}` },
    signal,
  });
  return payload?.data || null;
}

/**
 * Fetches full admin analytics, plants, gallery, enquiries, and audit logs.
 */
export async function fetchAdminOverview(token, { signal } = {}) {
  const payload = await request("/admin.php", {
    method: "POST",
    body: { action: "overview" },
    headers: { Authorization: `Bearer ${token}` },
    signal,
  });
  return payload?.data || null;
}

/**
 * Dispatches an authenticated admin mutation (create_plant, update_plant, etc.).
 */
export async function adminAction(token, body, { signal } = {}) {
  return request("/admin.php", {
    method: "POST",
    body,
    headers: { Authorization: `Bearer ${token}` },
    signal,
  });
}
