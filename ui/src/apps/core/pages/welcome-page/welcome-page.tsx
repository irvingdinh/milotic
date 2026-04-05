import {
  ArrowRight01Icon,
  BookOpen02Icon,
  Clock01Icon,
  ColorsIcon,
  CommandIcon,
  DiceIcon,
  EditIcon,
  EnergyIcon,
  FileDiffIcon,
  FileImageIcon,
  FingerPrintIcon,
  Image02Icon,
  Key01Icon,
  LanguageSquareIcon,
  Link04Icon,
  MessageSearch01Icon,
  News01Icon,
  Note01Icon,
  PenTool01Icon,
  QrCodeIcon,
  QuillWrite01Icon,
  SearchAreaIcon,
  SourceCodeIcon,
  TextAlignJustifyLeftIcon,
  TextCheckIcon,
  TimeScheduleIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";

import { CommandPalette } from "@/apps/core/components/command-palette";
import { Container } from "@/apps/core/components/container.tsx";
import { fetchFeeds } from "@/apps/feeds/lib/api";
import { Kbd } from "@/components/ui/kbd.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";

function extractDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

const QUICK_ACCESS = [
  {
    icon: Note01Icon,
    label: "Pastes",
    path: "/app/pastes",
  },
  {
    icon: Link04Icon,
    label: "URLs",
    path: "/app/urls",
  },
  {
    icon: News01Icon,
    label: "Feed",
    path: "/app/feeds",
  },
  {
    icon: MessageSearch01Icon,
    label: "Ask AI",
    path: "/app/ai/ask",
  },
  {
    icon: EditIcon,
    label: "Improve",
    path: "/app/ai/improve-writing",
  },
  {
    icon: TextCheckIcon,
    label: "Grammar",
    path: "/app/ai/grammar-check",
  },
  {
    icon: LanguageSquareIcon,
    label: "Translate",
    path: "/app/ai/translate",
  },
  {
    icon: BookOpen02Icon,
    label: "Synonym",
    path: "/app/ai/synonym-acronym",
  },
  {
    icon: CommandIcon,
    label: "Commands",
    path: "/app/ai/commands",
  },
  {
    icon: SourceCodeIcon,
    label: "JSON",
    path: "/app/tools/json",
  },
  {
    icon: EnergyIcon,
    label: "Base64",
    path: "/app/tools/base64",
  },
  {
    icon: Clock01Icon,
    label: "Epoch",
    path: "/app/tools/epoch",
  },
  {
    icon: Key01Icon,
    label: "JWT",
    path: "/app/tools/jwt",
  },
  {
    icon: DiceIcon,
    label: "UUID",
    path: "/app/tools/uuid",
  },
  {
    icon: FileDiffIcon,
    label: "Diff",
    path: "/app/tools/diff",
  },
  {
    icon: FingerPrintIcon,
    label: "Hash",
    path: "/app/tools/hash",
  },
  {
    icon: SearchAreaIcon,
    label: "Regex",
    path: "/app/tools/regex",
  },
  {
    icon: QrCodeIcon,
    label: "QR Code",
    path: "/app/tools/qr",
  },
  {
    icon: TimeScheduleIcon,
    label: "Cron",
    path: "/app/tools/cron",
  },
  {
    icon: ColorsIcon,
    label: "Color",
    path: "/app/tools/color",
  },
  {
    icon: QuillWrite01Icon,
    label: "Markdown",
    path: "/app/tools/markdown",
  },
  {
    icon: TextAlignJustifyLeftIcon,
    label: "Lorem",
    path: "/app/tools/lorem",
  },
  {
    icon: FileImageIcon,
    label: "Image",
    path: "/app/tools/image",
  },
  {
    icon: PenTool01Icon,
    label: "SVG",
    path: "/app/tools/svg",
  },
  {
    icon: Image02Icon,
    label: "Placeholder",
    path: "/app/tools/placeholder",
  },
];

export const WelcomePage = () => {
  const feedsQuery = useQuery({
    queryKey: ["feeds", 1, ""],
    queryFn: () => fetchFeeds({ page: 1 }),
    staleTime: 60_000,
  });

  const feedItems = feedsQuery.data?.data.slice(0, 6) ?? [];

  return (
    <Container>
      <div className="flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center py-8">
        {/* Hero */}
        <div className="w-full max-w-lg text-center">
          <h1 className="text-2xl font-semibold tracking-tight">irv.sh</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Quick-access tools. No install required.
          </p>
        </div>

        {/* Command Palette — the hero element */}
        <div className="mt-6 w-full max-w-lg">
          <CommandPalette className="bg-popover ring-border rounded-2xl p-3 shadow-sm ring-1" />

          <p className="text-muted-foreground mt-3 hidden text-center text-xs md:block">
            Use{" "}
            <Kbd>
              <span className="text-xs">&#8984;</span>K
            </Kbd>{" "}
            anywhere to open this palette
          </p>
        </div>

        {/* Quick Access Grid */}
        <div className="mt-10 w-full max-w-lg">
          <p className="text-muted-foreground mb-3 text-xs font-medium">
            Quick Access
          </p>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {QUICK_ACCESS.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className="hover:bg-accent flex flex-col items-center gap-1.5 rounded-xl p-3 transition-colors"
              >
                <div className="bg-muted flex size-9 items-center justify-center rounded-lg">
                  <HugeiconsIcon icon={item.icon} className="size-4" />
                </div>
                <span className="text-xs">{item.label}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Curated Feed */}
        {feedsQuery.isLoading && (
          <div className="mt-10 w-full max-w-3xl">
            <p className="text-muted-foreground mb-3 text-xs font-medium">
              Curated Feed
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-48 w-full rounded-xl" />
              ))}
            </div>
          </div>
        )}

        {feedItems.length > 0 && (
          <div className="mt-10 w-full max-w-3xl">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-muted-foreground text-xs font-medium">
                Curated Feed
              </p>
              <Link
                to="/app/feeds"
                className="text-muted-foreground hover:text-foreground flex items-center gap-1 text-xs transition-colors"
              >
                View all
                <HugeiconsIcon icon={ArrowRight01Icon} className="size-3" />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {feedItems.map((item) => (
                <a
                  key={item.id}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border-border hover:bg-muted/50 group flex flex-col overflow-hidden rounded-xl border transition-colors"
                >
                  {item.thumbnail_url ? (
                    <div className="bg-muted relative aspect-[2/1] w-full overflow-hidden">
                      <img
                        src={item.thumbnail_url}
                        alt=""
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    </div>
                  ) : (
                    <div className="bg-muted flex aspect-[2/1] w-full items-center justify-center">
                      <HugeiconsIcon
                        icon={News01Icon}
                        className="text-muted-foreground size-6"
                      />
                    </div>
                  )}

                  <div className="flex flex-1 flex-col gap-1.5 p-3">
                    <h3 className="line-clamp-2 text-sm leading-snug font-semibold group-hover:underline">
                      {item.title}
                    </h3>
                    <p className="text-muted-foreground line-clamp-2 flex-1 text-xs leading-relaxed">
                      {item.tldr}
                    </p>
                    <div className="text-muted-foreground mt-1 flex items-center gap-1.5 text-[11px]">
                      <span>{extractDomain(item.url)}</span>
                      <span>&middot;</span>
                      <span>
                        {new Date(item.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </Container>
  );
};
