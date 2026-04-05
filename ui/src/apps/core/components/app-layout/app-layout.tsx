import type { ReactNode } from "react";

import { AppHeader } from "@/apps/core/components/app-layout/app-header.tsx";
import { AppSidebar } from "@/apps/core/components/app-layout/app-sidebar.tsx";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar.tsx";

export const AppLayout = ({ children }: { children: ReactNode }) => {
  return (
    <SidebarProvider>
      <AppSidebar />

      <SidebarInset>
        <AppHeader />

        {children}
      </SidebarInset>
    </SidebarProvider>
  );
};
