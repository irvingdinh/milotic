import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { logEvent } from "firebase/analytics";
import { type FormEvent, useState } from "react";
import { useSearchParams } from "react-router";

import { Container } from "@/apps/core/components/container";
import {
  usePageBreadcrumb,
  usePageTitle,
} from "@/apps/core/components/page-metadata-provider";
import { createUrl, fetchUrls } from "@/apps/urls/lib/api";
import { useAuth } from "@/apps/user/components/auth-provider";
import { analytics } from "@/apps/user/lib/firebase";
import { ShareButton } from "@/components/share-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

import { UrlResultCard } from "../../components/url-result-card";

const breadcrumbs = [{ label: "URLs" }];

export const UrlsPage = () => {
  usePageTitle("URLs");
  usePageBreadcrumb(breadcrumbs);

  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const [urlInput, setUrlInput] = useState("");
  const [lastCreatedSlug, setLastCreatedSlug] = useState<string | null>(null);

  const page = parseInt(searchParams.get("page") ?? "1", 10) || 1;
  const search = searchParams.get("search") ?? "";

  const createMutation = useMutation({
    mutationFn: createUrl,
    onSuccess: (res) => {
      setLastCreatedSlug(res.data.slug);
      setUrlInput("");
      logEvent(analytics, "url_created", { slug: res.data.slug });
      queryClient.invalidateQueries({ queryKey: ["urls"] });
    },
  });

  const urlsQuery = useQuery({
    queryKey: ["urls", page, search],
    queryFn: () => fetchUrls({ page, search: search || undefined }),
    enabled: !!user,
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) return;
    setLastCreatedSlug(null);
    createMutation.mutate(urlInput.trim());
  };

  const setPage = (p: number) => {
    setSearchParams((prev) => {
      prev.set("page", String(p));
      return prev;
    });
  };

  const setSearch = (value: string) => {
    setSearchParams((prev) => {
      if (value) {
        prev.set("search", value);
      } else {
        prev.delete("search");
      }
      prev.set("page", "1");
      return prev;
    });
  };

  return (
    <Container>
      <div className="flex flex-col gap-8 py-8">
        {/* Creation Form */}
        <div className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold">Shorten a URL</h2>
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-2 md:flex-row"
          >
            <Input
              type="url"
              placeholder="https://example.com/very/long/url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              required
            />
            <Button
              type="submit"
              disabled={createMutation.isPending}
              className="md:w-auto"
            >
              {createMutation.isPending ? "Shortening..." : "Shorten"}
            </Button>
          </form>

          {createMutation.isError && (
            <p className="text-destructive text-sm">
              Failed to shorten URL. Please check the URL and try again.
            </p>
          )}

          {lastCreatedSlug && <UrlResultCard slug={lastCreatedSlug} />}
        </div>

        {/* URL List (authenticated only) */}
        {user && (
          <>
            <Separator />

            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-4">
                <h2 className="text-lg font-semibold">Your URLs</h2>
                <Input
                  placeholder="Search by slug..."
                  className="md:max-w-xs"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              {urlsQuery.isLoading && (
                <div className="flex flex-col gap-3">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </div>
              )}

              {urlsQuery.data && urlsQuery.data.data.length === 0 && (
                <p className="text-muted-foreground py-8 text-center text-sm">
                  {search
                    ? "No URLs match your search."
                    : "You haven't created any URLs yet."}
                </p>
              )}

              {urlsQuery.data && urlsQuery.data.data.length > 0 && (
                <div className="flex flex-col gap-2">
                  {urlsQuery.data.data.map((item) => (
                    <div
                      key={item.id}
                      className="border-border flex items-center justify-between gap-4 rounded-lg border p-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-mono text-sm">/r/{item.slug}</p>
                        <p className="text-muted-foreground truncate text-xs">
                          {item.url}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <p className="text-muted-foreground text-xs">
                          {new Date(item.created_at).toLocaleDateString()}
                        </p>
                        <ShareButton
                          url={`${window.location.origin}/r/${item.slug}`}
                        />
                      </div>
                    </div>
                  ))}

                  {/* Pagination */}
                  {urlsQuery.data.meta.total_pages > 1 && (
                    <div className="flex items-center justify-between pt-4">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={page <= 1}
                        onClick={() => setPage(page - 1)}
                      >
                        Previous
                      </Button>
                      <span className="text-muted-foreground text-sm">
                        Page {urlsQuery.data.meta.page} of{" "}
                        {urlsQuery.data.meta.total_pages}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={page >= urlsQuery.data.meta.total_pages}
                        onClick={() => setPage(page + 1)}
                      >
                        Next
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </Container>
  );
};
