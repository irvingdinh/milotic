import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router";

import { AppLayout } from "@/components/app-layout";
import { AuthGuard } from "@/components/auth-guard.tsx";
import { PageMetadataProvider } from "@/components/page-metadata-provider.tsx";

const WelcomePage = lazy(() => import("./pages/welcome-page"));
const ProfileEditPage = lazy(() => import("./pages/profile-edit-page"));

export const Router = () => {
  return (
    <BrowserRouter>
      <Suspense>
        <PageMetadataProvider>
          <AppLayout>
            <Routes>
              <Route path="/" element={<WelcomePage />} />

              <Route element={<AuthGuard />}>
                <Route path="/profile" element={<ProfileEditPage />} />
              </Route>
            </Routes>
          </AppLayout>
        </PageMetadataProvider>
      </Suspense>
    </BrowserRouter>
  );
};
