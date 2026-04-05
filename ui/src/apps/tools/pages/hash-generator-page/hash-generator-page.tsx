import {
  CheckmarkCircleIcon,
  Copy01Icon,
  Delete02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useCallback, useEffect, useState } from "react";

import { Container } from "@/apps/core/components/container";
import {
  usePageBreadcrumb,
  usePageTitle,
} from "@/apps/core/components/page-metadata-provider";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const breadcrumbs = [
  { label: "Tools", href: "/app/tools/json" },
  { label: "Hash Generator" },
];

const ALGORITHMS = ["SHA-1", "SHA-256", "SHA-384", "SHA-512"] as const;
type Algorithm = (typeof ALGORITHMS)[number];

interface HashResult {
  algorithm: Algorithm;
  hex: string;
}

async function computeHash(
  algorithm: Algorithm,
  data: ArrayBuffer,
): Promise<string> {
  const hashBuffer = await crypto.subtle.digest(algorithm, data);
  const hashArray = new Uint8Array(hashBuffer);
  return Array.from(hashArray, (b) => b.toString(16).padStart(2, "0")).join("");
}

async function computeAllHashes(text: string): Promise<HashResult[]> {
  const encoder = new TextEncoder();
  const data = encoder.encode(text).buffer;

  const results = await Promise.all(
    ALGORITHMS.map(async (algorithm) => ({
      algorithm,
      hex: await computeHash(algorithm, data),
    })),
  );

  return results;
}

export const HashGeneratorPage = () => {
  usePageTitle("Hash Generator");
  usePageBreadcrumb(breadcrumbs);

  const [input, setInput] = useState("");
  const [results, setResults] = useState<HashResult[]>([]);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  useEffect(() => {
    const trimmed = input.trim();
    if (!trimmed) return;

    let cancelled = false;
    computeAllHashes(trimmed).then((hashes) => {
      if (!cancelled) setResults(hashes);
    });

    return () => {
      cancelled = true;
    };
  }, [input]);

  const handleCopy = useCallback(async (algorithm: string, value: string) => {
    await navigator.clipboard.writeText(value);
    setCopiedField(algorithm);
    setTimeout(() => setCopiedField(null), 2000);
  }, []);

  const handleCopyAll = useCallback(async () => {
    if (results.length === 0) return;
    const text = results.map((r) => `${r.algorithm}: ${r.hex}`).join("\n");
    await navigator.clipboard.writeText(text);
    setCopiedField("all");
    setTimeout(() => setCopiedField(null), 2000);
  }, [results]);

  const handleClear = useCallback(() => {
    setInput("");
    setResults([]);
    setCopiedField(null);
  }, []);

  const hasContent = input.trim().length > 0;

  return (
    <Container>
      <div className="flex flex-col gap-6 py-8">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-semibold">Hash Generator</h2>
          <p className="text-muted-foreground text-sm">
            Generate SHA-1, SHA-256, SHA-384, and SHA-512 hashes. All computed
            client-side.
          </p>
        </div>

        {/* Input */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium">Input</label>
          <Textarea
            placeholder="Type or paste text to hash..."
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setCopiedField(null);
            }}
            className="min-h-[120px] font-mono text-base md:text-sm"
            spellCheck={false}
          />
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopyAll}
            disabled={results.length === 0}
          >
            <HugeiconsIcon
              icon={copiedField === "all" ? CheckmarkCircleIcon : Copy01Icon}
              className="size-4"
            />
            {copiedField === "all" ? "Copied" : "Copy All"}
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
        </div>

        {/* Results */}
        {hasContent && results.length > 0 && (
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium">Result</label>
            <div className="divide-border divide-y rounded-lg border">
              {results.map((result) => (
                <div
                  key={result.algorithm}
                  className="flex items-center justify-between gap-3 px-4 py-2.5"
                >
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-muted-foreground text-xs">
                      {result.algorithm}
                    </span>
                    <span className="truncate font-mono text-sm">
                      {result.hex}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 shrink-0"
                    onClick={() => handleCopy(result.algorithm, result.hex)}
                  >
                    <HugeiconsIcon
                      icon={
                        copiedField === result.algorithm
                          ? CheckmarkCircleIcon
                          : Copy01Icon
                      }
                      className="size-3.5"
                    />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Container>
  );
};
