import {
  Cancel01Icon,
  Copy01Icon,
  Delete02Icon,
  SentIcon,
  SparklesIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useRef, useState } from "react";

import { streamTranslation } from "@/apps/ai/lib/api";
import { useAnonymousUsage } from "@/apps/ai/lib/use-anonymous-usage";
import { Container } from "@/apps/core/components/container";
import {
  usePageBreadcrumb,
  usePageTitle,
} from "@/apps/core/components/page-metadata-provider";
import { useAuth } from "@/apps/user/components/auth-provider";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const breadcrumbs = [
  { label: "AI", href: "/app/ai/ask" },
  { label: "Translation" },
];

const LANGUAGES = [
  "English",
  "Spanish",
  "French",
  "German",
  "Italian",
  "Portuguese",
  "Dutch",
  "Russian",
  "Chinese (Simplified)",
  "Chinese (Traditional)",
  "Japanese",
  "Korean",
  "Arabic",
  "Hindi",
  "Thai",
  "Vietnamese",
  "Indonesian",
  "Turkish",
  "Polish",
  "Swedish",
];

export const TranslationPage = () => {
  usePageTitle("AI Translation");
  usePageBreadcrumb(breadcrumbs);

  const { user, requestLoginDialog } = useAuth();
  const { remaining } = useAnonymousUsage();
  const queryClient = useQueryClient();

  const [input, setInput] = useState("");
  const [targetLanguage, setTargetLanguage] = useState("English");
  const [result, setResult] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const noCredits = !!user && user.credits <= 0;

  const handleTranslate = useCallback(async () => {
    if (noCredits) return;
    if (!user && remaining <= 0) {
      requestLoginDialog();
      return;
    }
    if (!input.trim() || streaming) return;

    setResult("");
    setError(null);
    setStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      await streamTranslation(
        input.trim(),
        targetLanguage,
        (chunk) => setResult((prev) => prev + chunk),
        (err) => setError(err),
        controller.signal,
      );
      queryClient.invalidateQueries({
        queryKey: [user ? "auth" : "anonymous-usage"],
      });
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        setError((err as Error).message);
      }
    } finally {
      setStreaming(false);
      abortRef.current = null;
    }
  }, [
    input,
    targetLanguage,
    streaming,
    user,
    remaining,
    noCredits,
    requestLoginDialog,
    queryClient,
  ]);

  const handleStop = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const handleCopy = useCallback(async () => {
    await navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [result]);

  const handleClear = useCallback(() => {
    abortRef.current?.abort();
    setInput("");
    setResult("");
    setError(null);
  }, []);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        handleTranslate();
      }
    },
    [handleTranslate],
  );

  return (
    <Container>
      <div className="py-6">
        <div className="mx-auto max-w-2xl space-y-4">
          {/* Language selector */}
          <div className="flex items-center gap-3">
            <span className="text-muted-foreground text-sm">Translate to</span>
            <Select
              value={targetLanguage}
              onValueChange={setTargetLanguage}
              disabled={streaming}
            >
              <SelectTrigger className="w-52">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LANGUAGES.map((lang) => (
                  <SelectItem key={lang} value={lang}>
                    {lang}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Input */}
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Paste your text here to translate..."
            className="min-h-36"
            disabled={streaming}
          />

          {/* Actions */}
          <div className="flex items-center gap-2">
            {!streaming ? (
              <Button
                onClick={handleTranslate}
                disabled={!input.trim() || noCredits}
                size="sm"
              >
                <HugeiconsIcon icon={SentIcon} className="size-4" />
                {user
                  ? noCredits
                    ? "No credits"
                    : "Translate \u00b7 1 credit"
                  : remaining > 0
                    ? "Translate \u00b7 free"
                    : "Sign in to use"}
              </Button>
            ) : (
              <Button onClick={handleStop} variant="outline" size="sm">
                <HugeiconsIcon icon={Cancel01Icon} className="size-4" />
                Stop
              </Button>
            )}

            {result && !streaming && (
              <Button onClick={handleCopy} variant="outline" size="sm">
                <HugeiconsIcon icon={Copy01Icon} className="size-4" />
                {copied ? "Copied" : "Copy"}
              </Button>
            )}

            {(input || result) && (
              <Button onClick={handleClear} variant="outline" size="sm">
                <HugeiconsIcon icon={Delete02Icon} className="size-4" />
                Clear
              </Button>
            )}
          </div>

          {/* Hint */}
          {!result && !streaming && !error && (
            <p className="text-muted-foreground text-xs">
              <kbd className="bg-muted rounded px-1.5 py-0.5 font-mono text-xs">
                {navigator.platform?.includes("Mac") ? "\u2318" : "Ctrl"}+Enter
              </kbd>{" "}
              to send
            </p>
          )}

          {/* Zero credits */}
          {noCredits && !error && (
            <p className="text-muted-foreground text-sm">
              Your credits will refill to 100 at midnight UTC.
            </p>
          )}

          {/* Error */}
          {error && (
            <div className="bg-destructive/10 text-destructive rounded-xl px-4 py-3 text-sm">
              {error}
            </div>
          )}

          {/* Result */}
          {(result || streaming) && (
            <div className="bg-muted/50 rounded-2xl px-5 py-4">
              <div className="mb-2 flex items-center gap-1.5">
                <HugeiconsIcon
                  icon={SparklesIcon}
                  className="text-muted-foreground size-3.5"
                />
                <span className="text-muted-foreground text-xs font-medium">
                  Translated
                </span>
              </div>
              <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap">
                {result || " "}
              </div>
              {streaming && (
                <span className="bg-foreground mt-1 inline-block h-4 w-1.5 animate-pulse rounded-sm" />
              )}
            </div>
          )}
        </div>
      </div>
    </Container>
  );
};
