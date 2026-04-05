import { useAnonymousUsage } from "@/apps/ai/lib/use-anonymous-usage";
import { useAuth } from "@/apps/user/components/auth-provider.tsx";
import { SidebarMenu, SidebarMenuItem } from "@/components/ui/sidebar.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";

import { AppSidebarFooterAuthenticated } from "./app-sidebar-footer-authenticated.tsx";
import { AppSidebarFooterCredits } from "./app-sidebar-footer-credits.tsx";
import { AppSidebarFooterFreeTries } from "./app-sidebar-footer-free-tries.tsx";
import { AppSidebarFooterUnauthenticated } from "./app-sidebar-footer-unauthenticated.tsx";

export const AppSidebarFooter = () => {
  const { user, initializing } = useAuth();
  const { remaining, total } = useAnonymousUsage();

  return (
    <SidebarMenu>
      {user ? (
        <SidebarMenuItem>
          <AppSidebarFooterCredits credits={user.credits} />
        </SidebarMenuItem>
      ) : (
        !initializing && (
          <SidebarMenuItem>
            <AppSidebarFooterFreeTries remaining={remaining} total={total} />
          </SidebarMenuItem>
        )
      )}
      <SidebarMenuItem>
        {initializing ? (
          <Skeleton className="h-12 w-full rounded-lg" />
        ) : user ? (
          <AppSidebarFooterAuthenticated />
        ) : (
          <AppSidebarFooterUnauthenticated />
        )}
      </SidebarMenuItem>
    </SidebarMenu>
  );
};
