import { useQuery } from "@tanstack/react-query";
import { logEvent } from "firebase/analytics";
import { useEffect, useRef } from "react";
import { useParams } from "react-router";

import { resolveSlug } from "@/apps/urls/lib/api";
import { analytics } from "@/apps/user/lib/firebase";

export const UrlPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const analyticsLogged = useRef(false);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["url", slug],
    queryFn: () => resolveSlug(slug!),
    enabled: !!slug,
    retry: false,
  });

  useEffect(() => {
    if (!data?.data || analyticsLogged.current) return;
    analyticsLogged.current = true;

    logEvent(analytics, "url_visited", {
      slug: data.data.slug,
      destination: data.data.url,
    });

    const timeout = setTimeout(() => {
      window.location.href = data.data.url;
    }, 2000);

    return () => clearTimeout(timeout);
  }, [data]);

  return (
    <div className="bg-background flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-md text-center">
        <p className="text-muted-foreground mb-8 text-sm font-medium tracking-wider uppercase">
          irv.sh
        </p>

        {isLoading && (
          <div className="flex flex-col items-center gap-4">
            <div className="border-primary h-6 w-6 animate-spin rounded-full border-2 border-t-transparent" />
            <p className="text-muted-foreground text-sm">Loading...</p>
          </div>
        )}

        {isError && (
          <div className="flex flex-col items-center gap-4">
            <p className="text-lg font-medium">Link not found</p>
            <p className="text-muted-foreground text-sm">
              This short link does not exist or has been removed.
            </p>
          </div>
        )}

        {data?.data && (
          <div className="flex flex-col items-center gap-4">
            <div className="border-primary h-6 w-6 animate-spin rounded-full border-2 border-t-transparent" />
            <p className="text-sm font-medium">Redirecting...</p>
            <p className="text-muted-foreground max-w-sm truncate text-xs">
              {data.data.url}
            </p>
            <a
              href={data.data.url}
              className="text-primary mt-4 text-xs underline"
            >
              Click here if not redirected
            </a>
          </div>
        )}
      </div>
    </div>
  );
};
