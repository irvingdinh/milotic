import type {
  ApiPaste,
  ApiPasteListItem,
  ApiUrl,
  ApiUser,
  PaginationMeta,
} from "@/lib/types";

export async function fetchAuth(): Promise<{ data: ApiUser | null }> {
  const res = await fetch("/api/auth");
  return res.json();
}

export async function postLogin(
  idToken: string,
): Promise<{ data: ApiUser | null }> {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken }),
  });
  if (!res.ok) throw new Error("Login failed");
  return res.json();
}

export async function postLogout(): Promise<{ data: null }> {
  const res = await fetch("/api/auth/logout", { method: "POST" });
  return res.json();
}

export async function createUrl(url: string): Promise<{ data: ApiUrl }> {
  const res = await fetch("/api/apps/urls", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });
  if (!res.ok) throw new Error("Failed to create URL");
  return res.json();
}

export async function fetchUrls(params: {
  page?: number;
  search?: string;
}): Promise<{ data: ApiUrl[]; meta: PaginationMeta }> {
  const searchParams = new URLSearchParams();
  if (params.page) searchParams.set("page", String(params.page));
  if (params.search) searchParams.set("search", params.search);
  const res = await fetch(`/api/apps/urls?${searchParams.toString()}`);
  return res.json();
}

export async function resolveSlug(slug: string): Promise<{ data: ApiUrl }> {
  const res = await fetch(`/api/apps/urls/${slug}`);
  if (!res.ok) throw new Error("URL not found");
  return res.json();
}

export async function createPaste(data: {
  title?: string;
  body: string;
  is_encrypted?: boolean;
  encryption_metadata?: string;
  expires_at?: string;
  burn_after_reading?: boolean;
}): Promise<{ data: { paste: ApiPaste; short_url: { slug: string } } }> {
  const res = await fetch("/api/apps/pastes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to create paste");
  return res.json();
}

export async function fetchPastes(params: {
  page?: number;
  search?: string;
}): Promise<{ data: ApiPasteListItem[]; meta: PaginationMeta }> {
  const searchParams = new URLSearchParams();
  if (params.page) searchParams.set("page", String(params.page));
  if (params.search) searchParams.set("search", params.search);
  const res = await fetch(`/api/apps/pastes?${searchParams.toString()}`);
  return res.json();
}

export async function fetchPaste(id: string): Promise<{ data: ApiPaste }> {
  const res = await fetch(`/api/apps/pastes/${id}`);
  if (!res.ok) throw new Error("Paste not found");
  return res.json();
}
