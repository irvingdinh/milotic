import {
  CheckmarkCircleIcon,
  Copy01Icon,
  Delete02Icon,
  GitCompareIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { diffLines } from "diff";
import { useCallback, useMemo, useState } from "react";

import { Container } from "@/apps/core/components/container";
import {
  usePageBreadcrumb,
  usePageTitle,
} from "@/apps/core/components/page-metadata-provider";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const breadcrumbs = [
  { label: "Tools", href: "/app/tools/json" },
  { label: "Diff" },
];

interface DiffLine {
  type: "added" | "removed" | "unchanged";
  content: string;
  oldLineNum: number | null;
  newLineNum: number | null;
}

function computeDiff(original: string, modified: string): DiffLine[] {
  const changes = diffLines(original, modified);
  const lines: DiffLine[] = [];
  let oldLine = 1;
  let newLine = 1;

  for (const change of changes) {
    const content = change.value.endsWith("\n")
      ? change.value.slice(0, -1)
      : change.value;
    const splitLines = content.split("\n");

    for (const line of splitLines) {
      if (change.added) {
        lines.push({
          type: "added",
          content: line,
          oldLineNum: null,
          newLineNum: newLine++,
        });
      } else if (change.removed) {
        lines.push({
          type: "removed",
          content: line,
          oldLineNum: oldLine++,
          newLineNum: null,
        });
      } else {
        lines.push({
          type: "unchanged",
          content: line,
          oldLineNum: oldLine++,
          newLineNum: newLine++,
        });
      }
    }
  }

  return lines;
}

export const DiffPage = () => {
  usePageTitle("Diff Tool");
  usePageBreadcrumb(breadcrumbs);

  const [original, setOriginal] = useState("");
  const [modified, setModified] = useState("");
  const [hasCompared, setHasCompared] = useState(false);
  const [copied, setCopied] = useState(false);

  const diffResult = useMemo(() => {
    if (!hasCompared) return null;
    return computeDiff(original, modified);
  }, [hasCompared, original, modified]);

  const stats = useMemo(() => {
    if (!diffResult) return null;
    const added = diffResult.filter((l) => l.type === "added").length;
    const removed = diffResult.filter((l) => l.type === "removed").length;
    return { added, removed };
  }, [diffResult]);

  const handleCompare = useCallback(() => {
    setHasCompared(true);
    setCopied(false);
  }, []);

  const handleClear = useCallback(() => {
    setOriginal("");
    setModified("");
    setHasCompared(false);
    setCopied(false);
  }, []);

  const handleCopyDiff = useCallback(async () => {
    if (!diffResult) return;
    const text = diffResult
      .map((line) => {
        const prefix =
          line.type === "added" ? "+" : line.type === "removed" ? "-" : " ";
        return `${prefix} ${line.content}`;
      })
      .join("\n");
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [diffResult]);

  const hasContent = original.trim().length > 0 || modified.trim().length > 0;

  return (
    <Container>
      <div className="flex flex-col gap-6 py-8">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-semibold">Diff Tool</h2>
          <p className="text-muted-foreground text-sm">
            Compare two texts side by side and see the differences highlighted.
          </p>
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleCompare}
            disabled={!hasContent}
          >
            <HugeiconsIcon icon={GitCompareIcon} className="size-4" />
            Compare
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopyDiff}
            disabled={!diffResult}
          >
            <HugeiconsIcon
              icon={copied ? CheckmarkCircleIcon : Copy01Icon}
              className="size-4"
            />
            {copied ? "Copied" : "Copy Diff"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleClear}
            disabled={!hasContent && !hasCompared}
          >
            <HugeiconsIcon icon={Delete02Icon} className="size-4" />
            Clear
          </Button>
        </div>

        {/* Input panels */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium">Original</label>
            <Textarea
              placeholder="Paste the original text..."
              value={original}
              onChange={(e) => {
                setOriginal(e.target.value);
                setHasCompared(false);
              }}
              className="min-h-[25vh] resize-y font-mono text-base md:text-sm"
              spellCheck={false}
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium">Modified</label>
            <Textarea
              placeholder="Paste the modified text..."
              value={modified}
              onChange={(e) => {
                setModified(e.target.value);
                setHasCompared(false);
              }}
              className="min-h-[25vh] resize-y font-mono text-base md:text-sm"
              spellCheck={false}
            />
          </div>
        </div>

        {/* Stats */}
        {stats && (
          <div className="text-muted-foreground flex items-center gap-3 text-sm">
            {stats.added === 0 && stats.removed === 0 ? (
              <span>No differences found</span>
            ) : (
              <>
                <span className="text-emerald-600 dark:text-emerald-400">
                  +{stats.added} addition{stats.added !== 1 ? "s" : ""}
                </span>
                <span className="text-red-600 dark:text-red-400">
                  -{stats.removed} removal{stats.removed !== 1 ? "s" : ""}
                </span>
              </>
            )}
          </div>
        )}

        {/* Diff result */}
        {diffResult && (
          <div className="border-border overflow-x-auto rounded-md border">
            <table className="w-full border-collapse font-mono text-base md:text-sm">
              <tbody>
                {diffResult.map((line, i) => (
                  <tr
                    key={i}
                    className={
                      line.type === "added"
                        ? "bg-emerald-50 dark:bg-emerald-950/40"
                        : line.type === "removed"
                          ? "bg-red-50 dark:bg-red-950/40"
                          : ""
                    }
                  >
                    <td className="text-muted-foreground/50 w-[1%] border-r px-2 py-0.5 text-right whitespace-nowrap tabular-nums select-none">
                      {line.oldLineNum ?? ""}
                    </td>
                    <td className="text-muted-foreground/50 w-[1%] border-r px-2 py-0.5 text-right whitespace-nowrap tabular-nums select-none">
                      {line.newLineNum ?? ""}
                    </td>
                    <td className="w-[1%] px-2 py-0.5 select-none">
                      <span
                        className={
                          line.type === "added"
                            ? "text-emerald-600 dark:text-emerald-400"
                            : line.type === "removed"
                              ? "text-red-600 dark:text-red-400"
                              : "text-muted-foreground/30"
                        }
                      >
                        {line.type === "added"
                          ? "+"
                          : line.type === "removed"
                            ? "-"
                            : "\u00A0"}
                      </span>
                    </td>
                    <td className="px-2 py-0.5 whitespace-pre">
                      {line.content || "\u00A0"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Container>
  );
};
