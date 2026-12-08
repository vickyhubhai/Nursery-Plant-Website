const DEFAULT_API_BASE_URL = "https://nursery-plant-backend.onrender.com/api";

function getApiBaseUrl() {
  const configured = process.env.REACT_APP_API_URL;
  if (typeof configured === "string" && configured.trim() !== "") {
    return configured.trim().replace(/\/+$/, "");
  }
  return DEFAULT_API_BASE_URL;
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

async function request(endpoint, { method = "GET", params, body, signal } = {}) {
  const url = buildUrl(endpoint, params);
  const headers = {
    Accept: "application/json",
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
export async function fetchProducts({ search = "", category = "all", sort = "curated", featured, signal } = {}) {
  const payload = await request("/products.php", {
    params: {
      search: search.trim() || undefined,
      category: category && category !== "all" ? category : undefined,
      sort: sort && sort !== "curated" ? sort : undefined,
      featured: featured === undefined ? undefined : String(Boolean(featured)),
    },
    signal,
  });

  return {
    plants: Array.isArray(payload?.data) ? payload.data : [],
    meta: payload?.meta || { total: 0, categories: [] },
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
export async function submitContactInquiry({ name, email, subject, message, plantSlug }, { signal } = {}) {
  return request("/contact.php", {
    method: "POST",
    body: {
      name,
      email,
      subject,
      message,
      plantSlug: plantSlug || null,
    },
    signal,
  });
}

/**
 * Fetches PostgreSQL database storage, live table data, and every project file's storage size.
 */
export async function fetchDbStorage({ password, signal } = {}) {
  const payload = await request("/db.php", {
    method: "POST",
    body: { action: "inspect", password: password || "" },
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
    body: { action: "delete", password: password || "", table, pkValue },
    signal,
  });
}
