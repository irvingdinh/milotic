import {
  ArrowDown01Icon,
  ArrowUp01Icon,
  CheckmarkCircleIcon,
  Copy01Icon,
  Delete02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useCallback, useState } from "react";

import { Container } from "@/apps/core/components/container";
import {
  usePageBreadcrumb,
  usePageTitle,
} from "@/apps/core/components/page-metadata-provider";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const breadcrumbs = [
  { label: "Tools", href: "/app/tools/json" },
  { label: "Base64" },
];

function tryEncode(
  input: string,
): { ok: true; result: string } | { ok: false; error: string } {
  try {
    const encoded = btoa(
      new TextEncoder()
        .encode(input)
        .reduce((acc, byte) => acc + String.fromCharCode(byte), ""),
    );
    return { ok: true, result: encoded };
  } catch {
    return {
      ok: false,
      error: "Failed to encode — input contains invalid characters",
    };
  }
}

function tryDecode(
  input: string,
): { ok: true; result: string } | { ok: false; error: string } {
  try {
    const binaryStr = atob(input.trim());
    const bytes = Uint8Array.from(binaryStr, (c) => c.charCodeAt(0));
    const decoded = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    return { ok: true, result: decoded };
  } catch {
    return { ok: false, error: "Invalid Base64 string" };
  }
}

export const Base64Page = () => {
  usePageTitle("Base64 Encode / Decode");
  usePageBreadcrumb(breadcrumbs);

  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleInputChange = useCallback((value: string) => {
    setInput(value);
    setOutput("");
    setError(null);
    setCopied(false);
  }, []);

  const handleEncode = useCallback(() => {
    if (!input.trim()) return;
    const result = tryEncode(input);
    if (result.ok) {
      setOutput(result.result);
      setError(null);
    } else {
      setOutput("");
      setError(result.error);
    }
    setCopied(false);
  }, [input]);

  const handleDecode = useCallback(() => {
    if (!input.trim()) return;
    const result = tryDecode(input);
    if (result.ok) {
      setOutput(result.result);
      setError(null);
    } else {
      setOutput("");
      setError(result.error);
    }
    setCopied(false);
  }, [input]);

  const handleCopy = useCallback(async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [output]);

  const handleClear = useCallback(() => {
    setInput("");
    setOutput("");
    setError(null);
    setCopied(false);
  }, []);

  const hasContent = input.trim().length > 0;

  return (
    <Container>
      <div className="flex flex-col gap-6 py-8">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-semibold">Base64 Encode / Decode</h2>
          <p className="text-muted-foreground text-sm">
            Encode text to Base64 or decode Base64 back to text. Supports UTF-8.
          </p>
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleEncode}
            disabled={!hasContent}
          >
            <HugeiconsIcon icon={ArrowUp01Icon} className="size-4" />
            Encode
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleDecode}
            disabled={!hasContent}
          >
            <HugeiconsIcon icon={ArrowDown01Icon} className="size-4" />
            Decode
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopy}
            disabled={!output}
          >
            <HugeiconsIcon
              icon={copied ? CheckmarkCircleIcon : Copy01Icon}
              className="size-4"
            />
            {copied ? "Copied" : "Copy Result"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleClear}
            disabled={!hasContent && !output}
          >
            <HugeiconsIcon icon={Delete02Icon} className="size-4" />
            Clear
          </Button>
        </div>

        {/* Error */}
        {error && <p className="text-destructive text-sm">{error}</p>}

        {/* Input */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium">Input</label>
          <Textarea
            placeholder="Paste text to encode, or Base64 to decode..."
            value={input}
            onChange={(e) => handleInputChange(e.target.value)}
            className="min-h-[30vh] resize-y font-mono text-base md:text-sm"
            spellCheck={false}
          />
        </div>

        {/* Output */}
        {output && (
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium">Result</label>
            <Textarea
              value={output}
              readOnly
              className="bg-muted/50 min-h-[30vh] resize-y font-mono text-base md:text-sm"
              spellCheck={false}
            />
          </div>
        )}
      </div>
    </Container>
  );
};
