import { lazy, Suspense } from "react";
import { BrowserRouter, Outlet, Route, Routes } from "react-router";

import { AppLayout } from "@/apps/core/components/app-layout";
import { PageMetadataProvider } from "@/apps/core/components/page-metadata-provider.tsx";
import { AuthGuard } from "@/apps/user/components/auth-guard.tsx";

const WelcomePage = lazy(() => import("./apps/core/pages/welcome-page"));
const ProfileEditPage = lazy(
  () => import("./apps/user/pages/profile-edit-page"),
);
const PastePage = lazy(() => import("./apps/pastes/pages/paste-page"));
const PastesPage = lazy(() => import("./apps/pastes/pages/pastes-page"));
const UrlPage = lazy(() => import("./apps/urls/pages/url-page"));
const UrlsPage = lazy(() => import("./apps/urls/pages/urls-page"));
const FeedPage = lazy(() => import("./apps/feeds/pages/feed-page"));
const FeedsPage = lazy(() => import("./apps/feeds/pages/feeds-page"));
const JsonFormatterPage = lazy(
  () => import("./apps/tools/pages/json-formatter-page"),
);
const Base64Page = lazy(() => import("./apps/tools/pages/base64-page"));
const EpochPage = lazy(() => import("./apps/tools/pages/epoch-page"));
const JwtDecoderPage = lazy(
  () => import("./apps/tools/pages/jwt-decoder-page"),
);
const UuidGeneratorPage = lazy(
  () => import("./apps/tools/pages/uuid-generator-page"),
);
const DiffPage = lazy(() => import("./apps/tools/pages/diff-page"));
const HashGeneratorPage = lazy(
  () => import("./apps/tools/pages/hash-generator-page"),
);
const RegexTesterPage = lazy(
  () => import("./apps/tools/pages/regex-tester-page"),
);
const QrCodePage = lazy(() => import("./apps/tools/pages/qr-code-page"));
const CronPage = lazy(() => import("./apps/tools/pages/cron-page"));
const ColorConverterPage = lazy(
  () => import("./apps/tools/pages/color-converter-page"),
);
const MarkdownPreviewPage = lazy(
  () => import("./apps/tools/pages/markdown-preview-page"),
);
const LoremIpsumPage = lazy(
  () => import("./apps/tools/pages/lorem-ipsum-page"),
);
const ImageCompressorPage = lazy(
  () => import("./apps/tools/pages/image-compressor-page"),
);
const SvgPreviewerPage = lazy(
  () => import("./apps/tools/pages/svg-previewer-page"),
);
const PlaceholderImagePage = lazy(
  () => import("./apps/tools/pages/placeholder-image-page"),
);
const QuickAskPage = lazy(() => import("./apps/ai/pages/quick-ask-page"));
const ImproveWritingPage = lazy(
  () => import("./apps/ai/pages/improve-writing-page"),
);
const GrammarCheckPage = lazy(
  () => import("./apps/ai/pages/grammar-check-page"),
);
const TranslationPage = lazy(() => import("./apps/ai/pages/translation-page"));
const SynonymAcronymPage = lazy(
  () => import("./apps/ai/pages/synonym-acronym-page"),
);
const AiCommandsPage = lazy(() => import("./apps/ai/pages/ai-commands-page"));
const AiCommandPage = lazy(() => import("./apps/ai/pages/ai-command-page"));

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
            <Route path="/app/feeds" element={<FeedsPage />} />
            <Route path="/app/feeds/:id" element={<FeedPage />} />
            <Route path="/app/tools/json" element={<JsonFormatterPage />} />
            <Route path="/app/tools/base64" element={<Base64Page />} />
            <Route path="/app/tools/epoch" element={<EpochPage />} />
            <Route path="/app/tools/jwt" element={<JwtDecoderPage />} />
            <Route path="/app/tools/uuid" element={<UuidGeneratorPage />} />
            <Route path="/app/tools/diff" element={<DiffPage />} />
            <Route path="/app/tools/hash" element={<HashGeneratorPage />} />
            <Route path="/app/tools/regex" element={<RegexTesterPage />} />
            <Route path="/app/tools/qr" element={<QrCodePage />} />
            <Route path="/app/tools/cron" element={<CronPage />} />
            <Route path="/app/tools/color" element={<ColorConverterPage />} />
            <Route
              path="/app/tools/markdown"
              element={<MarkdownPreviewPage />}
            />
            <Route path="/app/tools/lorem" element={<LoremIpsumPage />} />
            <Route path="/app/tools/image" element={<ImageCompressorPage />} />
            <Route path="/app/tools/svg" element={<SvgPreviewerPage />} />
            <Route
              path="/app/tools/placeholder"
              element={<PlaceholderImagePage />}
            />
            <Route path="/app/ai/ask" element={<QuickAskPage />} />
            <Route
              path="/app/ai/improve-writing"
              element={<ImproveWritingPage />}
            />
            <Route
              path="/app/ai/grammar-check"
              element={<GrammarCheckPage />}
            />
            <Route path="/app/ai/translate" element={<TranslationPage />} />
            <Route
              path="/app/ai/synonym-acronym"
              element={<SynonymAcronymPage />}
            />
            <Route path="/app/ai/commands" element={<AiCommandsPage />} />
            <Route path="/app/ai/commands/:id" element={<AiCommandPage />} />

            <Route element={<AuthGuard />}>
              <Route path="/profile" element={<ProfileEditPage />} />
            </Route>
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};
