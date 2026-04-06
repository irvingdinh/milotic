import { ArrowRight01Icon, News01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";

import { CommandPalette } from "@/apps/core/components/command-palette";
import { Container } from "@/apps/core/components/container.tsx";
import { fetchFeeds } from "@/apps/feeds/lib/api";
import { Kbd } from "@/components/ui/kbd.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";

function extractDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export const WelcomePage = () => {
  const feedsQuery = useQuery({
    queryKey: ["feeds", 1, ""],
    queryFn: () => fetchFeeds({ page: 1 }),
    staleTime: 60_000,
  });

  const feedItems = feedsQuery.data?.data.slice(0, 9) ?? [];

  return (
    <Container>
      <div className="flex flex-col items-center py-8">
        {/* Hero */}
        <div className="w-full max-w-lg text-center">
          <h1 className="text-2xl font-semibold tracking-tight">irv.sh</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Quick-access tools. No install required.
          </p>
        </div>

        {/* Command Palette — the hero element */}
        <div className="mt-6 w-full max-w-lg">
          <CommandPalette className="bg-popover ring-border rounded-2xl p-3 shadow-sm ring-1" />

          <p className="text-muted-foreground mt-3 hidden text-center text-xs md:block">
            Use{" "}
            <Kbd>
              <span className="text-xs">&#8984;</span>K
            </Kbd>{" "}
            anywhere to open this palette
          </p>
        </div>

        {/* Curated Feed */}
        {feedsQuery.isLoading && (
          <div className="mt-10 w-full max-w-3xl">
            <p className="text-muted-foreground mb-3 text-xs font-medium">
              Curated Feed
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-48 w-full rounded-xl" />
              ))}
            </div>
          </div>
        )}

        {feedItems.length > 0 && (
          <div className="mt-10 w-full max-w-3xl">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-muted-foreground text-xs font-medium">
                Curated Feed
              </p>
              <Link
                to="/app/feeds"
                className="text-muted-foreground hover:text-foreground flex items-center gap-1 text-xs transition-colors"
              >
                View all
                <HugeiconsIcon icon={ArrowRight01Icon} className="size-3" />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {feedItems.map((item) => (
                <Link
                  key={item.id}
                  to={`/app/feeds/${item.id}`}
                  className="border-border hover:bg-muted/50 group flex flex-col overflow-hidden rounded-xl border transition-colors"
                >
                  {item.thumbnail_url ? (
                    <div className="bg-muted relative aspect-[2/1] w-full overflow-hidden">
                      <img
                        src={item.thumbnail_url}
                        alt=""
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    </div>
                  ) : (
                    <div className="bg-muted flex aspect-[2/1] w-full items-center justify-center">
                      <HugeiconsIcon
                        icon={News01Icon}
                        className="text-muted-foreground size-6"
                      />
                    </div>
                  )}

                  <div className="flex flex-1 flex-col gap-1.5 p-3">
                    <h3 className="line-clamp-2 text-sm leading-snug font-semibold group-hover:underline">
                      {item.title}
                    </h3>
                    <p className="text-muted-foreground line-clamp-2 flex-1 text-xs leading-relaxed">
                      {item.tldr}
                    </p>
                    <div className="text-muted-foreground mt-1 flex items-center gap-1.5 text-[11px]">
                      <span>{extractDomain(item.url)}</span>
                      <span>&middot;</span>
                      <span>
                        {new Date(item.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </Container>
  );
};
