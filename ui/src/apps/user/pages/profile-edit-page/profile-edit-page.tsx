import { EnergyIcon, Link01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router";

import { fetchAiCommands } from "@/apps/ai/lib/api";
import { Container } from "@/apps/core/components/container";
import {
  usePageBreadcrumb,
  usePageTitle,
} from "@/apps/core/components/page-metadata-provider";
import { fetchPastes } from "@/apps/pastes/lib/api";
import { fetchUrls } from "@/apps/urls/lib/api";
import { useAuth } from "@/apps/user/components/auth-provider";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const breadcrumbs = [{ label: "Profile" }];

const TABS = ["Pastes", "URLs", "AI Commands"] as const;
type Tab = (typeof TABS)[number];

export const ProfileEditPage = () => {
  usePageTitle("Profile");
  usePageBreadcrumb(breadcrumbs);

  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>("Pastes");

  const pastesQuery = useQuery({
    queryKey: ["pastes", 1, ""],
    queryFn: () => fetchPastes({ page: 1 }),
    enabled: !!user,
  });

  const urlsQuery = useQuery({
    queryKey: ["urls", 1, ""],
    queryFn: () => fetchUrls({ page: 1 }),
    enabled: !!user,
  });

  const commandsQuery = useQuery({
    queryKey: ["ai-commands"],
    queryFn: fetchAiCommands,
    enabled: !!user,
  });

  if (!user) return null;

  const initials = (user.name ?? "U").slice(0, 2).toUpperCase();
  const memberSince = new Date(user.created_at).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const tabCounts: Record<Tab, number | undefined> = {
    Pastes: pastesQuery.data?.meta.total,
    URLs: urlsQuery.data?.meta.total,
    "AI Commands": commandsQuery.data?.data.length,
  };

  return (
    <Container>
      <div className="flex flex-col gap-8 py-8">
        {/* Profile Header */}
        <div className="flex items-center gap-4">
          <Avatar className="size-16 rounded-xl">
            <AvatarFallback className="rounded-xl text-lg">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-xl font-semibold">{user.name}</h1>
            <p className="text-muted-foreground truncate text-sm">
              {user.email}
            </p>
            <div className="text-muted-foreground mt-1 flex items-center gap-3 text-xs">
              <span>Member since {memberSince}</span>
              <span>·</span>
              <span className="flex items-center gap-1">
                <HugeiconsIcon icon={EnergyIcon} className="size-3" />
                {user.credits.toLocaleString()} credit
                {user.credits !== 1 ? "s" : ""}
              </span>
            </div>
          </div>
        </div>

        <Separator />

        {/* Tabs */}
        <div className="flex flex-col gap-6">
          <div className="border-border flex gap-1 border-b">
            {TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "-mb-px border-b-2 px-4 py-2 text-sm font-medium transition-colors",
                  activeTab === tab
                    ? "border-foreground text-foreground"
                    : "text-muted-foreground hover:text-foreground border-transparent",
                )}
              >
                {tab}
                {tabCounts[tab] !== undefined && (
                  <span className="text-muted-foreground ml-1.5 text-xs">
                    {tabCounts[tab]}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Pastes Tab */}
          {activeTab === "Pastes" && (
            <TabContent
              loading={pastesQuery.isLoading}
              empty={pastesQuery.data?.data.length === 0}
              emptyMessage="No pastes yet."
              viewAllHref="/app/pastes"
              total={pastesQuery.data?.meta.total}
            >
              {pastesQuery.data?.data.map((item) => (
                <Link
                  key={item.id}
                  to={`/app/pastes/${item.id}`}
                  className="border-border hover:bg-muted/50 flex items-center justify-between gap-4 rounded-lg border p-3 transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{item.title}</p>
                    <div className="mt-1 flex gap-1.5">
                      {item.is_encrypted && (
                        <Badge variant="secondary" className="text-[10px]">
                          Encrypted
                        </Badge>
                      )}
                      {item.burn_after_reading && (
                        <Badge variant="destructive" className="text-[10px]">
                          Burns
                        </Badge>
                      )}
                      {item.expires_at && (
                        <Badge variant="outline" className="text-[10px]">
                          Expires
                        </Badge>
                      )}
                    </div>
                  </div>
                  <p className="text-muted-foreground shrink-0 text-xs">
                    {new Date(item.created_at).toLocaleDateString()}
                  </p>
                </Link>
              ))}
            </TabContent>
          )}

          {/* URLs Tab */}
          {activeTab === "URLs" && (
            <TabContent
              loading={urlsQuery.isLoading}
              empty={urlsQuery.data?.data.length === 0}
              emptyMessage="No URLs yet."
              viewAllHref="/app/urls"
              total={urlsQuery.data?.meta.total}
            >
              {urlsQuery.data?.data.map((item) => (
                <div
                  key={item.id}
                  className="border-border flex items-center justify-between gap-4 rounded-lg border p-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-sm">/r/{item.slug}</p>
                    <p className="text-muted-foreground mt-0.5 flex items-center gap-1 truncate text-xs">
                      <HugeiconsIcon icon={Link01Icon} className="size-3" />
                      {item.url}
                    </p>
                  </div>
                  <p className="text-muted-foreground shrink-0 text-xs">
                    {new Date(item.created_at).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </TabContent>
          )}

          {/* AI Commands Tab */}
          {activeTab === "AI Commands" && (
            <TabContent
              loading={commandsQuery.isLoading}
              empty={commandsQuery.data?.data.length === 0}
              emptyMessage="No AI commands yet."
              viewAllHref="/app/ai/commands"
            >
              {commandsQuery.data?.data.map((cmd) => (
                <Link
                  key={cmd.id}
                  to={`/app/ai/commands/${cmd.id}`}
                  className="border-border hover:bg-muted/50 flex items-center gap-3 rounded-lg border p-3 transition-colors"
                >
                  <div className="bg-muted flex size-9 shrink-0 items-center justify-center rounded-lg text-lg">
                    {cmd.icon || "\u{1F916}"}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{cmd.name}</p>
                    <p className="text-muted-foreground mt-0.5 line-clamp-1 text-xs">
                      {cmd.system_prompt}
                    </p>
                  </div>
                  <p className="text-muted-foreground shrink-0 text-xs">
                    {new Date(cmd.created_at).toLocaleDateString()}
                  </p>
                </Link>
              ))}
            </TabContent>
          )}
        </div>
      </div>
    </Container>
  );
};

function TabContent({
  loading,
  empty,
  emptyMessage,
  viewAllHref,
  total,
  children,
}: {
  loading: boolean;
  empty: boolean;
  emptyMessage: string;
  viewAllHref: string;
  total?: number;
  children: React.ReactNode;
}) {
  if (loading) {
    return (
      <div className="flex flex-col gap-3">
        <Skeleton className="h-14 w-full rounded-lg" />
        <Skeleton className="h-14 w-full rounded-lg" />
        <Skeleton className="h-14 w-full rounded-lg" />
      </div>
    );
  }

  if (empty) {
    return (
      <p className="text-muted-foreground py-8 text-center text-sm">
        {emptyMessage}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {children}
      {total !== undefined && total > 20 && (
        <Link
          to={viewAllHref}
          className="text-muted-foreground hover:text-foreground pt-2 text-center text-sm transition-colors"
        >
          View all {total} items
        </Link>
      )}
    </div>
  );
}
