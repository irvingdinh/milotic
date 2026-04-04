import { lazy, Suspense } from "react";
import { BrowserRouter, Outlet, Route, Routes } from "react-router";

import { AppLayout } from "@/components/app-layout";
import { AuthGuard } from "@/components/auth-guard.tsx";
import { PageMetadataProvider } from "@/components/page-metadata-provider.tsx";

const WelcomePage = lazy(() => import("./pages/welcome-page"));
const ProfileEditPage = lazy(() => import("./pages/profile-edit-page"));
const PastePage = lazy(() => import("./apps/pastes/pages/paste-page"));
const PastesPage = lazy(() => import("./apps/pastes/pages/pastes-page"));
const UrlPage = lazy(() => import("./apps/urls/pages/url-page"));
const UrlsPage = lazy(() => import("./apps/urls/pages/urls-page"));

const LayoutWrapper = () => (
  <PageMetadataProvider>
    <AppLayout>
      <Outlet />
    </AppLayout>
  </PageMetadataProvider>
);

export const Router = () => {
  return (
    <BrowserRouter>
      <Suspense>
        <Routes>
          <Route path="/r/:slug" element={<UrlPage />} />

          <Route element={<LayoutWrapper />}>
            <Route path="/" element={<WelcomePage />} />
            <Route path="/app/pastes" element={<PastesPage />} />
            <Route path="/app/pastes/:id" element={<PastePage />} />
            <Route path="/app/urls" element={<UrlsPage />} />

            <Route element={<AuthGuard />}>
              <Route path="/profile" element={<ProfileEditPage />} />
            </Route>
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};
