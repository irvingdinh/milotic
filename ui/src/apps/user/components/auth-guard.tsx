import { useEffect } from "react";
import { Outlet } from "react-router";

import { Container } from "@/apps/core/components/container.tsx";
import { useAuth } from "@/apps/user/components/auth-provider.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";

export const AuthGuard = () => {
  const { user, initializing, requestLoginDialog } = useAuth();

  useEffect(() => {
    if (!initializing && !user) {
      requestLoginDialog();
    }
  }, [initializing, user, requestLoginDialog]);

  if (initializing) {
    return (
      <Container>
        <div className="flex flex-col gap-4 py-8">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-96" />
          <Skeleton className="h-4 w-72" />
        </div>
      </Container>
    );
  }

  if (!user) {
    return (
      <Container>
        <div className="flex flex-col items-center justify-center gap-4 py-24 text-center">
          <p className="text-lg font-medium">Sign in to continue</p>
          <p className="text-muted-foreground text-sm">
            You need to be logged in to access this page.
          </p>
          <Button onClick={requestLoginDialog}>Log In</Button>
        </div>
      </Container>
    );
  }

  return <Outlet />;
};
