import { useAuth } from "@/apps/user/components/auth-provider.tsx";
import { SidebarMenu, SidebarMenuItem } from "@/components/ui/sidebar.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";

import { AppSidebarFooterAuthenticated } from "./app-sidebar-footer-authenticated.tsx";
import { AppSidebarFooterCredits } from "./app-sidebar-footer-credits.tsx";
import { AppSidebarFooterUnauthenticated } from "./app-sidebar-footer-unauthenticated.tsx";

export const AppSidebarFooter = () => {
  const { user, initializing } = useAuth();

  return (
    <SidebarMenu>
      {user && (
        <SidebarMenuItem>
          <AppSidebarFooterCredits credits={user.credits} />
        </SidebarMenuItem>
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
