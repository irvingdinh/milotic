import {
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
  LinkSquare02Icon,
  MessageSearch01Icon,
  News01Icon,
  Note01Icon,
  NoteAddIcon,
  PenTool01Icon,
  QrCodeIcon,
  QuillWrite01Icon,
  Search01Icon,
  SearchAreaIcon,
  SourceCodeIcon,
  SparklesIcon,
  TextAlignJustifyLeftIcon,
  TextCheckIcon,
  TimeScheduleIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router";

import { fetchAiCommands } from "@/apps/ai/lib/api";
import { useAuth } from "@/apps/user/components/auth-provider";
import { cn } from "@/lib/utils";

type ItemGroup = "Quick Actions" | "Apps" | "AI" | "My Commands" | "Tools";

type CommandItem = {
  icon?: typeof Search01Icon;
  emoji?: string;
  label: string;
  description: string;
  path: string;
  group: ItemGroup;
  keywords?: string[];
};

const ITEMS: CommandItem[] = [
  {
    icon: NoteAddIcon,
    label: "New Paste",
    description: "Create a new encrypted paste",
    path: "/app/pastes",
    group: "Quick Actions",
    keywords: ["new", "create", "add", "paste", "share", "snippet"],
  },
  {
    icon: LinkSquare02Icon,
    label: "Shorten URL",
    description: "Shorten any URL to irv.sh/r/...",
    path: "/app/urls",
    group: "Quick Actions",
    keywords: ["new", "create", "add", "shorten", "link", "url"],
  },
  {
    icon: SparklesIcon,
    label: "Ask AI",
    description: "Ask anything, get an instant answer",
    path: "/app/ai/ask",
    group: "Quick Actions",
    keywords: ["new", "ask", "question", "chat", "ai", "quick"],
  },
  {
    icon: Note01Icon,
    label: "Pastes",
    description: "Encrypted text & code sharing",
    path: "/app/pastes",
    group: "Apps",
  },
  {
    icon: Link04Icon,
    label: "URLs",
    description: "Shorten any URL",
    path: "/app/urls",
    group: "Apps",
  },
  {
    icon: News01Icon,
    label: "Feed",
    description: "Curated links with TLDRs",
    path: "/app/feeds",
    group: "Apps",
  },
  {
    icon: MessageSearch01Icon,
    label: "Quick Ask AI",
    description: "Ask anything, get an AI-powered answer",
    path: "/app/ai/ask",
    group: "AI",
  },
  {
    icon: EditIcon,
    label: "Improve Writing",
    description: "Polish and improve your text with AI",
    path: "/app/ai/improve-writing",
    group: "AI",
  },
  {
    icon: TextCheckIcon,
    label: "Grammar Check",
    description: "Fix grammar, spelling & punctuation with AI",
    path: "/app/ai/grammar-check",
    group: "AI",
  },
  {
    icon: LanguageSquareIcon,
    label: "Translation",
    description: "Translate text between languages with AI",
    path: "/app/ai/translate",
    group: "AI",
  },
  {
    icon: BookOpen02Icon,
    label: "Synonym / Acronym",
    description: "Find synonyms or expand acronyms with AI",
    path: "/app/ai/synonym-acronym",
    group: "AI",
  },
  {
    icon: CommandIcon,
    label: "My AI Commands",
    description: "Create and run your own custom AI commands",
    path: "/app/ai/commands",
    group: "AI",
  },
  {
    icon: SourceCodeIcon,
    label: "JSON Formatter",
    description: "Format, validate & minify JSON",
    path: "/app/tools/json",
    group: "Tools",
  },
  {
    icon: EnergyIcon,
    label: "Base64",
    description: "Encode & decode Base64 strings",
    path: "/app/tools/base64",
    group: "Tools",
  },
  {
    icon: Clock01Icon,
    label: "Epoch Converter",
    description: "Unix timestamp to human-readable",
    path: "/app/tools/epoch",
    group: "Tools",
  },
  {
    icon: Key01Icon,
    label: "JWT Decoder",
    description: "Decode & inspect JSON Web Tokens",
    path: "/app/tools/jwt",
    group: "Tools",
  },
  {
    icon: DiceIcon,
    label: "UUID / ULID",
    description: "Generate UUIDs and ULIDs",
    path: "/app/tools/uuid",
    group: "Tools",
  },
  {
    icon: FileDiffIcon,
    label: "Diff",
    description: "Compare two texts side by side",
    path: "/app/tools/diff",
    group: "Tools",
  },
  {
    icon: FingerPrintIcon,
    label: "Hash Generator",
    description: "SHA-1, SHA-256, SHA-384, SHA-512",
    path: "/app/tools/hash",
    group: "Tools",
  },
  {
    icon: SearchAreaIcon,
    label: "Regex Tester",
    description: "Test patterns with live matching",
    path: "/app/tools/regex",
    group: "Tools",
  },
  {
    icon: QrCodeIcon,
    label: "QR Code",
    description: "Generate QR codes from text or URLs",
    path: "/app/tools/qr",
    group: "Tools",
  },
  {
    icon: TimeScheduleIcon,
    label: "Cron Builder",
    description: "Visual cron expression builder",
    path: "/app/tools/cron",
    group: "Tools",
  },
  {
    icon: ColorsIcon,
    label: "Color Converter",
    description: "Convert between HEX, RGB, HSL & OKLCH",
    path: "/app/tools/color",
    group: "Tools",
  },
  {
    icon: QuillWrite01Icon,
    label: "Markdown Preview",
    description: "Live preview for Markdown with GFM support",
    path: "/app/tools/markdown",
    group: "Tools",
  },
  {
    icon: TextAlignJustifyLeftIcon,
    label: "Lorem Ipsum",
    description: "Generate placeholder text for mockups",
    path: "/app/tools/lorem",
    group: "Tools",
  },
  {
    icon: FileImageIcon,
    label: "Image Compressor",
    description: "Compress & convert PNG, JPEG, WebP",
    path: "/app/tools/image",
    group: "Tools",
  },
  {
    icon: PenTool01Icon,
    label: "SVG Previewer",
    description: "Preview & optimize SVG markup",
    path: "/app/tools/svg",
    group: "Tools",
  },
  {
    icon: Image02Icon,
    label: "Placeholder Image",
    description: "Generate solid or gradient placeholder images",
    path: "/app/tools/placeholder",
    group: "Tools",
  },
];

const GROUP_ORDER: ItemGroup[] = [
  "Quick Actions",
  "Apps",
  "AI",
  "My Commands",
  "Tools",
];

function groupItems(items: CommandItem[]) {
  const groups: { label: string; items: CommandItem[] }[] = [];
  for (const group of GROUP_ORDER) {
    const matched = items.filter((i) => i.group === group);
    if (matched.length > 0) groups.push({ label: group, items: matched });
  }
  return groups;
}

export function CommandPalette({
  onNavigate,
  autoFocus = false,
  className,
}: {
  onNavigate?: () => void;
  autoFocus?: boolean;
  className?: string;
}) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const { data: commandsData } = useQuery({
    queryKey: ["ai-commands"],
    queryFn: fetchAiCommands,
    enabled: !!user,
    staleTime: 30_000,
  });

  const allItems = useMemo(() => {
    if (!commandsData?.data?.length) return ITEMS;
    const userCommands: CommandItem[] = commandsData.data.map((cmd) => ({
      emoji: cmd.icon || "⚡",
      label: cmd.name,
      description: "Custom AI command",
      path: `/app/ai/commands/${cmd.id}`,
      group: "My Commands" as const,
    }));
    return [...ITEMS, ...userCommands];
  }, [commandsData]);

  const filtered = useMemo(() => {
    if (!query.trim()) return allItems;
    const q = query.toLowerCase();
    return allItems.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.keywords?.some((kw) => kw.includes(q)),
    );
  }, [query, allItems]);

  const groups = useMemo(() => groupItems(filtered), [filtered]);

  // Reset selection when results change
  useEffect(() => {
    setSelectedIndex(0);
  }, [filtered]);

  // Scroll selected item into view
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const selected = list.querySelector("[data-selected=true]");
    if (selected) {
      selected.scrollIntoView({ block: "nearest" });
    }
  }, [selectedIndex]);

  const go = useCallback(
    (item: CommandItem) => {
      navigate(item.path);
      setQuery("");
      onNavigate?.();
    },
    [navigate, onNavigate],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => Math.min(prev + 1, filtered.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => Math.max(prev - 1, 0));
      } else if (e.key === "Enter") {
        e.preventDefault();
        const item = filtered[selectedIndex];
        if (item) go(item);
      }
    },
    [filtered, selectedIndex, go],
  );

  // Track flat index across groups
  let flatIndex = -1;

  return (
    <div className={cn("flex flex-col", className)}>
      <div className="relative">
        <HugeiconsIcon
          icon={Search01Icon}
          className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
        />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Search or type an action..."
          autoFocus={autoFocus}
          className="bg-input/50 placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/30 h-11 w-full rounded-2xl border border-transparent pr-3 pl-10 text-base transition-[color,box-shadow,background-color] outline-none focus-visible:ring-3 md:text-sm"
        />
      </div>

      <div
        ref={listRef}
        className="mt-2 max-h-[320px] overflow-y-auto overscroll-contain"
      >
        {filtered.length === 0 && (
          <p className="text-muted-foreground py-6 text-center text-sm">
            No results found.
          </p>
        )}

        {groups.map((group) => (
          <div key={group.label}>
            <p className="text-muted-foreground px-2 pt-3 pb-1 text-xs font-medium">
              {group.label}
            </p>
            {group.items.map((item) => {
              flatIndex++;
              const isSelected = flatIndex === selectedIndex;
              const idx = flatIndex; // capture for click handler

              return (
                <button
                  key={`${item.group}:${item.label}`}
                  data-selected={isSelected}
                  onClick={() => go(item)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left text-sm transition-colors outline-none",
                    isSelected ? "bg-accent text-accent-foreground" : "",
                  )}
                >
                  <div className="bg-muted flex size-8 shrink-0 items-center justify-center rounded-lg">
                    {item.emoji ? (
                      <span className="text-base leading-none">
                        {item.emoji}
                      </span>
                    ) : (
                      <HugeiconsIcon icon={item.icon!} className="size-4" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{item.label}</p>
                    <p className="text-muted-foreground truncate text-xs">
                      {item.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
