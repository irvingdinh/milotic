import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import { useSearchParams } from "react-router";

import { Container } from "@/apps/core/components/container";
import {
  usePageBreadcrumb,
  usePageTitle,
} from "@/apps/core/components/page-metadata-provider";
import {
  createFeed,
  deleteFeed,
  fetchFeeds,
  fetchOgMetadata,
  generateAiTldr,
} from "@/apps/feeds/lib/api";
import { useAuth } from "@/apps/user/components/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";

const breadcrumbs = [{ label: "Feed" }];

const WHITELISTED_EMAILS = ["irvingdinh@gmail.com"];

export const FeedsPage = () => {
  usePageTitle("Feed");
  usePageBreadcrumb(breadcrumbs);

  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();

  const isAuthor = !!user && WHITELISTED_EMAILS.includes(user.email ?? "");

  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [tldr, setTldr] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [isFetchingOg, setIsFetchingOg] = useState(false);
  const [isGeneratingTldr, setIsGeneratingTldr] = useState(false);

  const page = parseInt(searchParams.get("page") ?? "1", 10) || 1;
  const search = searchParams.get("search") ?? "";

  const feedsQuery = useQuery({
    queryKey: ["feeds", page, search],
    queryFn: () => fetchFeeds({ page, search: search || undefined }),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      createFeed({
        url,
        title,
        tldr,
        thumbnail_url: thumbnailUrl || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["feeds"] });
      setUrl("");
      setTitle("");
      setTldr("");
      setThumbnailUrl("");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteFeed,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["feeds"] });
    },
  });

  const handleFetchOg = async () => {
    if (!url.trim()) return;
    setIsFetchingOg(true);
    try {
      const res = await fetchOgMetadata(url);
      if (res.data.title && !title) setTitle(res.data.title);
      if (res.data.description && !tldr) setTldr(res.data.description);
      if (res.data.image && !thumbnailUrl) setThumbnailUrl(res.data.image);
    } catch {
      // Silently fail — user can fill in manually
    } finally {
      setIsFetchingOg(false);
    }
  };

  const handleGenerateTldr = async () => {
    if (!url.trim()) return;
    setIsGeneratingTldr(true);
    try {
      const res = await generateAiTldr(url);
      if (res.data.tldr) setTldr(res.data.tldr);
      queryClient.invalidateQueries({ queryKey: ["auth"] });
    } catch {
      // Silently fail — user can write manually
    } finally {
      setIsGeneratingTldr(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!url.trim() || !title.trim() || !tldr.trim()) return;
    createMutation.mutate();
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
        {/* Creation Form (whitelisted authors only) */}
        {isAuthor && (
          <>
            <div className="flex flex-col gap-4">
              <h2 className="text-lg font-semibold">Post a Link</h2>
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label className="text-muted-foreground text-xs">URL</Label>
                  <div className="flex gap-2">
                    <Input
                      type="url"
                      placeholder="https://..."
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      required
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={!url.trim() || isFetchingOg}
                      onClick={handleFetchOg}
                    >
                      {isFetchingOg ? "Fetching..." : "Fetch OG"}
                    </Button>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label className="text-muted-foreground text-xs">Title</Label>
                  <Input
                    placeholder="Article title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <Label className="text-muted-foreground text-xs">
                      TLDR
                    </Label>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-muted-foreground h-auto px-1.5 py-0.5 text-xs"
                      disabled={!url.trim() || isGeneratingTldr}
                      onClick={handleGenerateTldr}
                    >
                      {isGeneratingTldr ? "Generating..." : "AI Generate"}
                    </Button>
                  </div>
                  <Textarea
                    placeholder="A brief summary of the article..."
                    value={tldr}
                    onChange={(e) => setTldr(e.target.value)}
                    className="min-h-20 text-base md:text-sm"
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label className="text-muted-foreground text-xs">
                    Thumbnail URL (optional)
                  </Label>
                  <Input
                    type="url"
                    placeholder="https://..."
                    value={thumbnailUrl}
                    onChange={(e) => setThumbnailUrl(e.target.value)}
                  />
                </div>

                <div className="flex justify-end">
                  <Button type="submit" disabled={createMutation.isPending}>
                    {createMutation.isPending ? "Posting..." : "Post"}
                  </Button>
                </div>
              </form>

              {createMutation.isError && (
                <p className="text-destructive text-sm">
                  Failed to post link. Please try again.
                </p>
              )}
            </div>

            <Separator />
          </>
        )}

        {/* Feed List */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-4">
            <h2 className="text-lg font-semibold">Feed</h2>
            <Input
              placeholder="Search..."
              className="md:max-w-xs"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {feedsQuery.isLoading && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-64 w-full rounded-xl" />
              ))}
            </div>
          )}

          {feedsQuery.data && feedsQuery.data.data.length === 0 && (
            <p className="text-muted-foreground py-12 text-center text-sm">
              {search ? "No links match your search." : "No links yet."}
            </p>
          )}

          {feedsQuery.data && feedsQuery.data.data.length > 0 && (
            <>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {feedsQuery.data.data.map((item) => (
                  <a
                    key={item.id}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="border-border hover:bg-muted/50 group flex flex-col overflow-hidden rounded-xl border transition-colors"
                  >
                    {/* Thumbnail */}
                    {item.thumbnail_url ? (
                      <div className="bg-muted relative aspect-video w-full overflow-hidden">
                        <img
                          src={item.thumbnail_url}
                          alt=""
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                      </div>
                    ) : (
                      <div className="bg-muted flex aspect-video w-full items-center justify-center">
                        <span className="text-muted-foreground text-4xl">
                          &#9826;
                        </span>
                      </div>
                    )}

                    {/* Content */}
                    <div className="flex flex-1 flex-col gap-2 p-4">
                      <h3 className="line-clamp-2 text-sm leading-snug font-semibold group-hover:underline">
                        {item.title}
                      </h3>
                      <p className="text-muted-foreground line-clamp-3 flex-1 text-xs leading-relaxed">
                        {item.tldr}
                      </p>
                      <div className="text-muted-foreground mt-1 flex items-center justify-between text-[11px]">
                        <span>{item.author.name}</span>
                        <span>
                          {new Date(item.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    {/* Delete button for authors */}
                    {isAuthor && (
                      <div className="border-border border-t px-4 py-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            deleteMutation.mutate(item.id);
                          }}
                          className="text-muted-foreground hover:text-destructive text-xs transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </a>
                ))}
              </div>

              {/* Pagination */}
              {feedsQuery.data.meta.total_pages > 1 && (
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
                    Page {feedsQuery.data.meta.page} of{" "}
                    {feedsQuery.data.meta.total_pages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= feedsQuery.data.meta.total_pages}
                    onClick={() => setPage(page + 1)}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </Container>
  );
};
