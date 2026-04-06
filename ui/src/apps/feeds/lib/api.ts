import type { PaginationMeta } from "@/apps/core/lib/types";
import type { ApiFeedItem, ApiOgMetadata } from "@/apps/feeds/lib/types";

export async function fetchFeed(id: string): Promise<{ data: ApiFeedItem }> {
  const res = await fetch(`/api/apps/feeds/${id}`);
  if (!res.ok) throw new Error("Feed item not found");
  return res.json();
}

export async function fetchFeeds(params: {
  page?: number;
  search?: string;
}): Promise<{ data: ApiFeedItem[]; meta: PaginationMeta }> {
  const searchParams = new URLSearchParams();
  if (params.page) searchParams.set("page", String(params.page));
  if (params.search) searchParams.set("search", params.search);
  const res = await fetch(`/api/apps/feeds?${searchParams.toString()}`);
  return res.json();
}

export async function createFeed(data: {
  url: string;
  title: string;
  tldr: string;
  thumbnail_url?: string;
}): Promise<{ data: ApiFeedItem }> {
  const res = await fetch("/api/apps/feeds", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to create feed item");
  return res.json();
}

export async function deleteFeed(id: string): Promise<void> {
  const res = await fetch(`/api/apps/feeds/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete feed item");
}

export async function fetchOgMetadata(
  url: string,
): Promise<{ data: ApiOgMetadata }> {
  const res = await fetch(`/api/apps/feeds/og?url=${encodeURIComponent(url)}`);
  if (!res.ok) throw new Error("Failed to fetch OG metadata");
  return res.json();
}

export async function generateAiTldr(
  url: string,
): Promise<{ data: { tldr: string } }> {
  const res = await fetch("/api/apps/feeds/ai-tldr", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || "Failed to generate TLDR");
  }
  return res.json();
}
