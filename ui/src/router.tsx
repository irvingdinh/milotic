import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router";

import { AppLayout } from "@/components/app-layout";

const WelcomePage = lazy(() => import("./pages/welcome-page"));

export const Router = () => {
  return (
    <BrowserRouter>
      <Suspense>
        <AppLayout>
          <Routes>
            <Route path="/" element={<WelcomePage />} />
          </Routes>
        </AppLayout>
      </Suspense>
    </BrowserRouter>
  );
};
