import type { PaginationMeta } from "@/apps/core/lib/types";
import type { ApiPaste, ApiPasteListItem } from "@/apps/pastes/lib/types";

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
