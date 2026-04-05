import {
  CheckmarkCircleIcon,
  Copy01Icon,
  Delete02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useCallback, useMemo, useState } from "react";

import { Container } from "@/apps/core/components/container";
import {
  usePageBreadcrumb,
  usePageTitle,
} from "@/apps/core/components/page-metadata-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const breadcrumbs = [
  { label: "Tools", href: "/app/tools/json" },
  { label: "Regex Tester" },
];

type Flag = "g" | "i" | "m" | "s";

const FLAGS: { key: Flag; label: string; description: string }[] = [
  { key: "g", label: "g", description: "Global" },
  { key: "i", label: "i", description: "Case insensitive" },
  { key: "m", label: "m", description: "Multiline" },
  { key: "s", label: "s", description: "Dotall" },
];

interface MatchInfo {
  fullMatch: string;
  index: number;
  groups: string[];
}

function computeMatches(
  pattern: string,
  flags: Set<Flag>,
  testString: string,
): { matches: MatchInfo[]; error: string | null } {
  if (!pattern || !testString) return { matches: [], error: null };

  try {
    const flagStr = Array.from(flags).join("");
    const globalFlags = flagStr.includes("g") ? flagStr : `g${flagStr}`;
    const regex = new RegExp(pattern, globalFlags);

    const matches: MatchInfo[] = [];
    let match: RegExpExecArray | null;
    const seen = new Set<number>();

    while ((match = regex.exec(testString)) !== null) {
      if (seen.has(match.index)) break;
      seen.add(match.index);

      matches.push({
        fullMatch: match[0],
        index: match.index,
        groups: match.slice(1),
      });

      if (match[0].length === 0) {
        regex.lastIndex++;
      }
    }

    return { matches, error: null };
  } catch (e) {
    return { matches: [], error: (e as Error).message };
  }
}

function buildHighlightedSegments(
  testString: string,
  matches: MatchInfo[],
): { text: string; highlighted: boolean }[] {
  if (matches.length === 0) return [{ text: testString, highlighted: false }];

  const segments: { text: string; highlighted: boolean }[] = [];
  let cursor = 0;

  for (const m of matches) {
    if (m.index > cursor) {
      segments.push({
        text: testString.slice(cursor, m.index),
        highlighted: false,
      });
    }
    if (m.fullMatch.length > 0) {
      segments.push({ text: m.fullMatch, highlighted: true });
    }
    cursor = m.index + m.fullMatch.length;
  }

  if (cursor < testString.length) {
    segments.push({ text: testString.slice(cursor), highlighted: false });
  }

  return segments;
}

export const RegexTesterPage = () => {
  usePageTitle("Regex Tester");
  usePageBreadcrumb(breadcrumbs);

  const [pattern, setPattern] = useState("");
  const [flags, setFlags] = useState<Set<Flag>>(new Set(["g"]));
  const [testString, setTestString] = useState("");
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const { matches, error } = useMemo(
    () => computeMatches(pattern, flags, testString),
    [pattern, flags, testString],
  );

  const segments = useMemo(
    () => buildHighlightedSegments(testString, matches),
    [testString, matches],
  );

  const toggleFlag = useCallback((flag: Flag) => {
    setFlags((prev) => {
      const next = new Set(prev);
      if (next.has(flag)) {
        next.delete(flag);
      } else {
        next.add(flag);
      }
      return next;
    });
  }, []);

  const handleCopyMatches = useCallback(async () => {
    if (matches.length === 0) return;
    const text = matches.map((m) => m.fullMatch).join("\n");
    await navigator.clipboard.writeText(text);
    setCopiedField("matches");
    setTimeout(() => setCopiedField(null), 2000);
  }, [matches]);

  const handleClear = useCallback(() => {
    setPattern("");
    setTestString("");
    setCopiedField(null);
  }, []);

  const hasContent = pattern.length > 0 || testString.length > 0;

  return (
    <Container>
      <div className="flex flex-col gap-6 py-8">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-semibold">Regex Tester</h2>
          <p className="text-muted-foreground text-sm">
            Write a pattern, test against sample text, see matches highlighted
            live.
          </p>
        </div>

        {/* Pattern + Flags */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium">Pattern</label>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative min-w-0 flex-1">
              <span className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 font-mono text-sm">
                /
              </span>
              <Input
                value={pattern}
                onChange={(e) => setPattern(e.target.value)}
                placeholder="Enter regex pattern..."
                className="pr-3 pl-6 font-mono text-base md:text-sm"
                spellCheck={false}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
              />
              <span className="text-muted-foreground pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 font-mono text-sm">
                /{Array.from(flags).join("")}
              </span>
            </div>
            <div className="flex gap-1">
              {FLAGS.map((f) => (
                <Button
                  key={f.key}
                  variant={flags.has(f.key) ? "default" : "outline"}
                  size="sm"
                  className="h-9 w-9 font-mono text-xs"
                  onClick={() => toggleFlag(f.key)}
                  title={f.description}
                >
                  {f.label}
                </Button>
              ))}
            </div>
          </div>
          {error && <p className="text-destructive text-sm">{error}</p>}
        </div>

        {/* Test String */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium">Test String</label>
          <Textarea
            placeholder="Paste or type text to test against..."
            value={testString}
            onChange={(e) => setTestString(e.target.value)}
            className="min-h-[120px] font-mono text-base md:text-sm"
            spellCheck={false}
          />
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopyMatches}
            disabled={matches.length === 0}
          >
            <HugeiconsIcon
              icon={
                copiedField === "matches" ? CheckmarkCircleIcon : Copy01Icon
              }
              className="size-4"
            />
            {copiedField === "matches" ? "Copied" : "Copy Matches"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleClear}
            disabled={!hasContent}
          >
            <HugeiconsIcon icon={Delete02Icon} className="size-4" />
            Clear
          </Button>
          {pattern && testString && !error && (
            <span className="text-muted-foreground ml-auto text-sm tabular-nums">
              {matches.length === 0
                ? "No matches"
                : `${matches.length} match${matches.length === 1 ? "" : "es"}`}
            </span>
          )}
        </div>

        {/* Highlighted Preview */}
        {pattern && testString && !error && matches.length > 0 && (
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium">Highlighted</label>
            <div className="bg-input/50 min-h-[80px] rounded-lg border p-4 font-mono text-sm leading-relaxed break-all whitespace-pre-wrap">
              {segments.map((seg, i) =>
                seg.highlighted ? (
                  <mark
                    key={i}
                    className="rounded-sm bg-yellow-200 px-0.5 text-yellow-900 dark:bg-yellow-800 dark:text-yellow-100"
                  >
                    {seg.text}
                  </mark>
                ) : (
                  <span key={i}>{seg.text}</span>
                ),
              )}
            </div>
          </div>
        )}

        {/* Match Details */}
        {pattern && testString && !error && matches.length > 0 && (
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium">Match Details</label>
            <div className="divide-border divide-y rounded-lg border">
              {matches.map((m, i) => (
                <div key={i} className="flex flex-col gap-1 px-4 py-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="bg-muted text-muted-foreground shrink-0 rounded px-1.5 py-0.5 font-mono text-xs">
                        #{i + 1}
                      </span>
                      <span className="truncate font-mono text-sm">
                        {m.fullMatch}
                      </span>
                    </div>
                    <span className="text-muted-foreground shrink-0 text-xs tabular-nums">
                      index {m.index}
                    </span>
                  </div>
                  {m.groups.length > 0 && (
                    <div className="flex flex-wrap gap-2 pl-8">
                      {m.groups.map((g, gi) => (
                        <span
                          key={gi}
                          className="bg-muted rounded px-1.5 py-0.5 font-mono text-xs"
                        >
                          ${gi + 1}: {g ?? "undefined"}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Container>
  );
};
