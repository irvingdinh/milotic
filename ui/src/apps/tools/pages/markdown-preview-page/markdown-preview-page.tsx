import {
  CheckmarkCircleIcon,
  Copy01Icon,
  Delete02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useCallback, useRef, useState } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { Container } from "@/apps/core/components/container";
import {
  usePageBreadcrumb,
  usePageTitle,
} from "@/apps/core/components/page-metadata-provider";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const breadcrumbs = [
  { label: "Tools", href: "/app/tools/json" },
  { label: "Markdown Preview" },
];

const SAMPLE = `# Markdown Preview

Write or paste **Markdown** here and see the rendered output on the right.

## Features

- **Live preview** — updates as you type
- GitHub Flavored Markdown (GFM)
- Tables, task lists, strikethrough

### Code Block

\`\`\`js
function greet(name) {
  return \`Hello, \${name}!\`;
}
\`\`\`

### Table

| Feature | Status |
|---------|--------|
| Headings | Supported |
| Lists | Supported |
| Code blocks | Supported |
| Tables | Supported |

### Task List

- [x] Build the tool
- [x] Add live preview
- [ ] Ship it

> **Tip:** Use \`Cmd+K\` to open the command palette from any page.
`;

export const MarkdownPreviewPage = () => {
  usePageTitle("Markdown Preview");
  usePageBreadcrumb(breadcrumbs);

  const [input, setInput] = useState(SAMPLE);
  const [copied, setCopied] = useState<"md" | "html" | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  const handleCopyMarkdown = useCallback(async () => {
    if (!input.trim()) return;
    await navigator.clipboard.writeText(input);
    setCopied("md");
    setTimeout(() => setCopied(null), 2000);
  }, [input]);

  const handleCopyHtml = useCallback(async () => {
    const html = previewRef.current?.innerHTML;
    if (!html) return;
    await navigator.clipboard.writeText(html);
    setCopied("html");
    setTimeout(() => setCopied(null), 2000);
  }, []);

  const handleClear = useCallback(() => {
    setInput("");
    setCopied(null);
  }, []);

  const hasContent = input.trim().length > 0;

  return (
    <Container>
      <div className="flex flex-col gap-6 py-8">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-semibold">Markdown Preview</h2>
          <p className="text-muted-foreground text-sm">
            Write or paste Markdown and see the rendered output live.
          </p>
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopyMarkdown}
            disabled={!hasContent}
          >
            <HugeiconsIcon
              icon={copied === "md" ? CheckmarkCircleIcon : Copy01Icon}
              className="size-4"
            />
            {copied === "md" ? "Copied" : "Copy Markdown"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopyHtml}
            disabled={!hasContent}
          >
            <HugeiconsIcon
              icon={copied === "html" ? CheckmarkCircleIcon : Copy01Icon}
              className="size-4"
            />
            {copied === "html" ? "Copied" : "Copy HTML"}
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

        {/* Two-panel layout */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Input */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium">Markdown</label>
            <Textarea
              placeholder="Type or paste Markdown..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="min-h-[50vh] resize-y font-mono text-base md:text-sm"
              spellCheck={false}
            />
          </div>

          {/* Preview */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium">Preview</label>
            <div className="border-border min-h-[50vh] overflow-y-auto rounded-md border p-4">
              {hasContent ? (
                <div
                  ref={previewRef}
                  className="prose prose-sm dark:prose-invert max-w-none"
                >
                  <Markdown remarkPlugins={[remarkGfm]}>{input}</Markdown>
                </div>
              ) : (
                <p className="text-muted-foreground text-sm italic">
                  Preview will appear here...
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </Container>
  );
};
