import {
  CheckmarkCircleIcon,
  Copy01Icon,
  Delete02Icon,
  Download01Icon,
  SparklesIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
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
  { label: "SVG Previewer" },
];

const SAMPLE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
  <!-- A simple geometric composition -->
  <defs>
    <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#6366f1" />
      <stop offset="100%" stop-color="#ec4899" />
    </linearGradient>
  </defs>

  <rect width="200" height="200" rx="24" fill="url(#grad)" />

  <circle cx="100" cy="85" r="35" fill="none" stroke="white" stroke-width="3" opacity="0.9" />

  <polygon points="100,125 75,165 125,165" fill="none" stroke="white" stroke-width="3" opacity="0.9" />

  <text x="100" y="190" text-anchor="middle" fill="white" font-size="10" font-family="system-ui" opacity="0.6">
    SVG Preview
  </text>
</svg>`;

// Security: strip dangerous elements and attributes from SVG markup
function sanitizeSvg(raw: string): string {
  const parser = new DOMParser();
  const doc = parser.parseFromString(raw, "image/svg+xml");

  // Check for parse errors
  const parseError = doc.querySelector("parsererror");
  if (parseError) return raw; // Return as-is; preview will show nothing

  // Remove script elements
  doc.querySelectorAll("script").forEach((el) => el.remove());

  // Remove event handler attributes from all elements
  const allElements = doc.querySelectorAll("*");
  allElements.forEach((el) => {
    const attrs = Array.from(el.attributes);
    for (const attr of attrs) {
      if (attr.name.startsWith("on")) {
        el.removeAttribute(attr.name);
      }
      // Remove javascript: URLs
      if (
        ["href", "xlink:href", "src"].includes(attr.name) &&
        attr.value.trim().toLowerCase().startsWith("javascript:")
      ) {
        el.removeAttribute(attr.name);
      }
    }
  });

  const serializer = new XMLSerializer();
  return serializer.serializeToString(doc.documentElement);
}

// Basic SVG optimization: strip comments, processing instructions, metadata, whitespace
function optimizeSvg(raw: string): string {
  let result = raw;

  // Remove XML processing instructions
  result = result.replace(/<\?xml[^?]*\?>\s*/g, "");

  // Remove XML comments
  result = result.replace(/<!--[\s\S]*?-->/g, "");

  // Remove <metadata>...</metadata> blocks
  result = result.replace(/<metadata[\s\S]*?<\/metadata>/gi, "");

  // Remove <title>...</title> blocks
  result = result.replace(/<title[\s\S]*?<\/title>/gi, "");

  // Remove <desc>...</desc> blocks
  result = result.replace(/<desc[\s\S]*?<\/desc>/gi, "");

  // Collapse multiple whitespace between tags into single space
  result = result.replace(/>\s+</g, "> <");

  // Trim leading/trailing whitespace per line, remove empty lines
  result = result
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .join("\n");

  // Remove trailing whitespace in self-closing tags
  result = result.replace(/\s+\/>/g, " />");

  return result.trim();
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const units = ["B", "KB", "MB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${units[i]}`;
}

function extractSvgInfo(svg: string): {
  viewBox: string | null;
  width: string | null;
  height: string | null;
} {
  const viewBoxMatch = svg.match(/viewBox=["']([^"']+)["']/);
  const widthMatch = svg.match(/<svg[^>]*\bwidth=["']([^"']+)["']/);
  const heightMatch = svg.match(/<svg[^>]*\bheight=["']([^"']+)["']/);
  return {
    viewBox: viewBoxMatch?.[1] ?? null,
    width: widthMatch?.[1] ?? null,
    height: heightMatch?.[1] ?? null,
  };
}

export const SvgPreviewerPage = () => {
  usePageTitle("SVG Previewer");
  usePageBreadcrumb(breadcrumbs);

  const [input, setInput] = useState(SAMPLE);
  const [copied, setCopied] = useState<"svg" | "optimized" | null>(null);

  const sanitized = useMemo(
    () => (input.trim() ? sanitizeSvg(input) : ""),
    [input],
  );
  const optimized = useMemo(
    () => (input.trim() ? optimizeSvg(input) : ""),
    [input],
  );
  const svgInfo = useMemo(
    () => (input.trim() ? extractSvgInfo(input) : null),
    [input],
  );

  const originalSize = new TextEncoder().encode(input).byteLength;
  const optimizedSize = new TextEncoder().encode(optimized).byteLength;
  const savings =
    originalSize > 0 ? Math.round((1 - optimizedSize / originalSize) * 100) : 0;

  const hasContent = input.trim().length > 0;
  const isSvg = hasContent && input.trim().startsWith("<");

  const handleCopySvg = useCallback(async () => {
    if (!input.trim()) return;
    await navigator.clipboard.writeText(input);
    setCopied("svg");
    setTimeout(() => setCopied(null), 2000);
  }, [input]);

  const handleCopyOptimized = useCallback(async () => {
    if (!optimized) return;
    await navigator.clipboard.writeText(optimized);
    setCopied("optimized");
    setTimeout(() => setCopied(null), 2000);
  }, [optimized]);

  const handleDownload = useCallback(() => {
    if (!optimized) return;
    const blob = new Blob([optimized], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "optimized.svg";
    a.click();
    URL.revokeObjectURL(url);
  }, [optimized]);

  const handleClear = useCallback(() => {
    setInput("");
    setCopied(null);
  }, []);

  return (
    <Container>
      <div className="flex flex-col gap-6 py-8">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-semibold">SVG Previewer</h2>
          <p className="text-muted-foreground text-sm">
            Paste SVG markup to preview and optimize. Strips comments, metadata
            & whitespace.
          </p>
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopySvg}
            disabled={!hasContent}
          >
            <HugeiconsIcon
              icon={copied === "svg" ? CheckmarkCircleIcon : Copy01Icon}
              className="size-4"
            />
            {copied === "svg" ? "Copied" : "Copy SVG"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopyOptimized}
            disabled={!hasContent}
          >
            <HugeiconsIcon
              icon={copied === "optimized" ? CheckmarkCircleIcon : SparklesIcon}
              className="size-4"
            />
            {copied === "optimized" ? "Copied" : "Copy Optimized"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleDownload}
            disabled={!hasContent}
          >
            <HugeiconsIcon icon={Download01Icon} className="size-4" />
            Download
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

        {/* Stats bar */}
        {hasContent && isSvg && (
          <div className="bg-muted/50 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-lg px-4 py-3 text-sm">
            <div>
              <span className="text-muted-foreground">Original:</span>{" "}
              <span className="font-medium">{formatBytes(originalSize)}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Optimized:</span>{" "}
              <span className="font-medium">{formatBytes(optimizedSize)}</span>
            </div>
            <div>
              {savings > 0 ? (
                <span className="font-medium text-green-600 dark:text-green-400">
                  {savings}% smaller
                </span>
              ) : (
                <span className="text-muted-foreground font-medium">
                  No savings
                </span>
              )}
            </div>
            {svgInfo?.viewBox && (
              <div>
                <span className="text-muted-foreground">viewBox:</span>{" "}
                <span className="font-mono text-xs">{svgInfo.viewBox}</span>
              </div>
            )}
            {svgInfo?.width && svgInfo?.height && (
              <div>
                <span className="text-muted-foreground">Size:</span>{" "}
                <span className="font-mono text-xs">
                  {svgInfo.width} &times; {svgInfo.height}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Two-panel layout */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Input */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium">SVG Markup</label>
            <Textarea
              placeholder="Paste SVG markup here..."
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                setCopied(null);
              }}
              className="min-h-[50vh] resize-y font-mono text-base md:text-sm"
              spellCheck={false}
            />
          </div>

          {/* Preview */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium">Preview</label>
            <div
              className="border-border flex min-h-[50vh] items-center justify-center overflow-hidden rounded-md border bg-[repeating-conic-gradient(#80808015_0%_25%,transparent_0%_50%)] p-4"
              style={{ backgroundSize: "16px 16px" }}
            >
              {isSvg ? (
                <div
                  className="flex max-h-[60vh] max-w-full items-center justify-center [&>svg]:max-h-[60vh] [&>svg]:max-w-full"
                  dangerouslySetInnerHTML={{ __html: sanitized }}
                />
              ) : (
                <p className="text-muted-foreground text-sm italic">
                  {hasContent
                    ? "Input doesn't look like SVG markup."
                    : "Preview will appear here..."}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </Container>
  );
};
