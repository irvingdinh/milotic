import {
  AlertCircleIcon,
  CheckmarkCircleIcon,
  Copy01Icon,
  Delete02Icon,
  MinimizeScreenIcon,
  SourceCodeIcon,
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
  { label: "JSON Formatter" },
];

type ValidationResult =
  | { valid: true }
  | { valid: false; message: string; position?: number };

function validateJson(input: string): ValidationResult {
  if (!input.trim()) return { valid: true };
  try {
    JSON.parse(input);
    return { valid: true };
  } catch (e) {
    const msg = e instanceof SyntaxError ? e.message : "Invalid JSON";
    const posMatch = msg.match(/position (\d+)/);
    return {
      valid: false,
      message: msg,
      position: posMatch ? parseInt(posMatch[1], 10) : undefined,
    };
  }
}

export const JsonFormatterPage = () => {
  usePageTitle("JSON Formatter");
  usePageBreadcrumb(breadcrumbs);

  const [input, setInput] = useState("");
  const [copied, setCopied] = useState(false);
  const [validation, setValidation] = useState<ValidationResult>({
    valid: true,
  });

  const handleInputChange = useCallback((value: string) => {
    setInput(value);
    setValidation(validateJson(value));
    setCopied(false);
  }, []);

  const handleFormat = useCallback(() => {
    if (!input.trim()) return;
    try {
      const parsed = JSON.parse(input);
      const formatted = JSON.stringify(parsed, null, 2);
      setInput(formatted);
      setValidation({ valid: true });
    } catch (e) {
      setValidation(
        e instanceof SyntaxError
          ? { valid: false, message: e.message }
          : { valid: false, message: "Invalid JSON" },
      );
    }
  }, [input]);

  const handleMinify = useCallback(() => {
    if (!input.trim()) return;
    try {
      const parsed = JSON.parse(input);
      const minified = JSON.stringify(parsed);
      setInput(minified);
      setValidation({ valid: true });
    } catch (e) {
      setValidation(
        e instanceof SyntaxError
          ? { valid: false, message: e.message }
          : { valid: false, message: "Invalid JSON" },
      );
    }
  }, [input]);

  const handleCopy = useCallback(async () => {
    if (!input.trim()) return;
    await navigator.clipboard.writeText(input);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [input]);

  const handleClear = useCallback(() => {
    setInput("");
    setValidation({ valid: true });
    setCopied(false);
  }, []);

  const hasContent = input.trim().length > 0;

  return (
    <Container>
      <div className="flex flex-col gap-6 py-8">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-semibold">JSON Formatter</h2>
          <p className="text-muted-foreground text-sm">
            Paste JSON to format, minify, or validate.
          </p>
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleFormat}
            disabled={!hasContent}
          >
            <HugeiconsIcon icon={SourceCodeIcon} className="size-4" />
            Format
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleMinify}
            disabled={!hasContent}
          >
            <HugeiconsIcon icon={MinimizeScreenIcon} className="size-4" />
            Minify
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopy}
            disabled={!hasContent}
          >
            <HugeiconsIcon
              icon={copied ? CheckmarkCircleIcon : Copy01Icon}
              className="size-4"
            />
            {copied ? "Copied" : "Copy"}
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

        {/* Validation status */}
        {hasContent && (
          <div
            className={`flex items-center gap-2 text-sm ${
              validation.valid
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-destructive"
            }`}
          >
            <HugeiconsIcon
              icon={validation.valid ? CheckmarkCircleIcon : AlertCircleIcon}
              className="size-4 shrink-0"
            />
            <span>{validation.valid ? "Valid JSON" : validation.message}</span>
          </div>
        )}

        {/* Editor */}
        <Textarea
          placeholder='{"paste": "your JSON here"}'
          value={input}
          onChange={(e) => handleInputChange(e.target.value)}
          className="min-h-[60vh] resize-y font-mono text-base md:text-sm"
          spellCheck={false}
        />
      </div>
    </Container>
  );
};
