import {
  CheckmarkCircleIcon,
  Clock01Icon,
  Copy01Icon,
  Delete02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { Container } from "@/apps/core/components/container";
import {
  usePageBreadcrumb,
  usePageTitle,
} from "@/apps/core/components/page-metadata-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const breadcrumbs = [
  { label: "Tools", href: "/app/tools/json" },
  { label: "Epoch Converter" },
];

interface ConversionRow {
  label: string;
  value: string;
}

function parseInput(input: string): Date | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (/^-?\d+$/.test(trimmed)) {
    const num = parseInt(trimmed, 10);
    const ms = Math.abs(num) > 9_999_999_999 ? num : num * 1000;
    const date = new Date(ms);
    return isNaN(date.getTime()) ? null : date;
  }

  const date = new Date(trimmed);
  return isNaN(date.getTime()) ? null : date;
}

function buildRows(date: Date): ConversionRow[] {
  const epochSeconds = Math.floor(date.getTime() / 1000);
  const epochMs = date.getTime();

  return [
    { label: "Unix (seconds)", value: String(epochSeconds) },
    { label: "Unix (milliseconds)", value: String(epochMs) },
    { label: "Local", value: date.toLocaleString() },
    { label: "UTC", value: date.toUTCString() },
    { label: "ISO 8601", value: date.toISOString() },
    { label: "Relative", value: getRelativeTime(date) },
  ];
}

function getRelativeTime(date: Date): string {
  const diff = Date.now() - date.getTime();
  const absDiff = Math.abs(diff);
  const future = diff < 0;

  const seconds = Math.floor(absDiff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  let text: string;
  if (seconds < 60) text = `${seconds}s`;
  else if (minutes < 60) text = `${minutes}m ${seconds % 60}s`;
  else if (hours < 24) text = `${hours}h ${minutes % 60}m`;
  else text = `${days}d ${hours % 24}h`;

  return future ? `in ${text}` : `${text} ago`;
}

export const EpochPage = () => {
  usePageTitle("Epoch Converter");
  usePageBreadcrumb(breadcrumbs);

  const [input, setInput] = useState("");
  const [now, setNow] = useState(() => Math.floor(Date.now() / 1000));
  const [copiedField, setCopiedField] = useState<string | null>(null);

  useEffect(() => {
    const timer = setInterval(
      () => setNow(Math.floor(Date.now() / 1000)),
      1000,
    );
    return () => clearInterval(timer);
  }, []);

  const parsed = useMemo(() => parseInput(input), [input]);
  const rows = useMemo(() => (parsed ? buildRows(parsed) : []), [parsed]);

  const handleNow = useCallback(() => {
    setInput(String(Math.floor(Date.now() / 1000)));
    setCopiedField(null);
  }, []);

  const handleClear = useCallback(() => {
    setInput("");
    setCopiedField(null);
  }, []);

  const handleCopy = useCallback(async (label: string, value: string) => {
    await navigator.clipboard.writeText(value);
    setCopiedField(label);
    setTimeout(() => setCopiedField(null), 2000);
  }, []);

  const handleCopyNow = useCallback(async () => {
    await navigator.clipboard.writeText(String(now));
    setCopiedField("now");
    setTimeout(() => setCopiedField(null), 2000);
  }, [now]);

  const hasContent = input.trim().length > 0;
  const hasError = hasContent && !parsed;

  return (
    <Container>
      <div className="flex flex-col gap-6 py-8">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-semibold">Epoch Converter</h2>
          <p className="text-muted-foreground text-sm">
            Convert between Unix timestamps and human-readable dates.
          </p>
        </div>

        {/* Live clock */}
        <div className="bg-muted/50 flex items-center justify-between rounded-lg border px-4 py-3">
          <div className="flex flex-col gap-0.5">
            <span className="text-muted-foreground text-xs font-medium">
              Current Epoch
            </span>
            <span className="font-mono text-lg tabular-nums">{now}</span>
          </div>
          <Button variant="ghost" size="sm" onClick={handleCopyNow}>
            <HugeiconsIcon
              icon={copiedField === "now" ? CheckmarkCircleIcon : Copy01Icon}
              className="size-4"
            />
            {copiedField === "now" ? "Copied" : "Copy"}
          </Button>
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={handleNow}>
            <HugeiconsIcon icon={Clock01Icon} className="size-4" />
            Now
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

        {/* Input */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium">Input</label>
          <Input
            placeholder="Unix timestamp or date string (e.g. 1712332800, 2025-04-05)"
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setCopiedField(null);
            }}
            className="font-mono"
            spellCheck={false}
          />
        </div>

        {/* Error */}
        {hasError && (
          <p className="text-destructive text-sm">
            Could not parse as a Unix timestamp or date string.
          </p>
        )}

        {/* Results */}
        {rows.length > 0 && (
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium">Result</label>
            <div className="divide-border divide-y rounded-lg border">
              {rows.map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-3 px-4 py-2.5"
                >
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-muted-foreground text-xs">
                      {row.label}
                    </span>
                    <span className="truncate font-mono text-sm">
                      {row.value}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 shrink-0"
                    onClick={() => handleCopy(row.label, row.value)}
                  >
                    <HugeiconsIcon
                      icon={
                        copiedField === row.label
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
