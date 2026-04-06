import {
  ArrowUpRight01Icon,
  Calendar03Icon,
  News01Icon,
  UserIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { Link, useParams } from "react-router";

import { Container } from "@/apps/core/components/container";
import {
  usePageBreadcrumb,
  usePageTitle,
} from "@/apps/core/components/page-metadata-provider";
import { fetchFeed } from "@/apps/feeds/lib/api";
import { ShareButton } from "@/components/share-button";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

function extractDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export const FeedPage = () => {
  const { id } = useParams<{ id: string }>();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["feed", id],
    queryFn: () => fetchFeed(id!),
    enabled: !!id,
    retry: false,
  });

  const item = data?.data;

  const itemTitle = item?.title ?? "Feed";
  usePageTitle(itemTitle);
  const breadcrumbs = useMemo(
    () => [{ label: "Feed", href: "/app/feeds" }, { label: itemTitle }],
    [itemTitle],
  );
  usePageBreadcrumb(breadcrumbs);

  if (isLoading) {
    return (
      <Container>
        <div className="mx-auto flex max-w-2xl flex-col gap-6 py-8">
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="aspect-video w-full rounded-xl" />
          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        </div>
      </Container>
    );
  }

  if (isError || !item) {
    return (
      <Container>
        <div className="flex flex-col items-center gap-4 py-24">
          <p className="text-muted-foreground text-sm">
            Feed item not found or has been removed.
          </p>
          <Link to="/app/feeds">
            <Button variant="outline" size="sm">
              Back to Feed
            </Button>
          </Link>
        </div>
      </Container>
    );
  }

  const pageUrl = `${window.location.origin}/app/feeds/${item.id}`;

  return (
    <Container>
      <article className="mx-auto flex max-w-2xl flex-col gap-6 py-8">
        {/* Header */}
        <div className="flex flex-col gap-4">
          <h1 className="text-xl leading-tight font-bold md:text-2xl">
            {item.title}
          </h1>

          <div className="text-muted-foreground flex flex-wrap items-center gap-3 text-xs">
            <span className="flex items-center gap-1">
              <HugeiconsIcon icon={UserIcon} size={12} strokeWidth={2} />
              {item.author.name}
            </span>
            <span className="text-border">&middot;</span>
            <span className="flex items-center gap-1">
              <HugeiconsIcon icon={Calendar03Icon} size={12} strokeWidth={2} />
              {new Date(item.created_at).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </span>
            <span className="text-border">&middot;</span>
            <span>{extractDomain(item.url)}</span>
          </div>
        </div>

        {/* Thumbnail */}
        {item.thumbnail_url ? (
          <div className="bg-muted overflow-hidden rounded-xl">
            <img
              src={item.thumbnail_url}
              alt=""
              className="aspect-video w-full object-cover"
            />
          </div>
        ) : (
          <div className="bg-muted flex aspect-video w-full items-center justify-center rounded-xl">
            <HugeiconsIcon
              icon={News01Icon}
              className="text-muted-foreground size-10"
            />
          </div>
        )}

        {/* TLDR */}
        <div className="flex flex-col gap-2">
          <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
            TLDR
          </p>
          <p className="text-foreground text-sm leading-relaxed">{item.tldr}</p>
        </div>

        {/* Actions */}
        <div className="border-border flex flex-wrap items-center gap-2 border-t pt-4">
          <a href={item.url} target="_blank" rel="noopener noreferrer">
            <Button variant="default" size="sm">
              Read Original
              <HugeiconsIcon
                icon={ArrowUpRight01Icon}
                size={14}
                strokeWidth={2}
              />
            </Button>
          </a>
          <ShareButton url={pageUrl} title={item.title} />
        </div>
      </article>
    </Container>
  );
};
