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
import { Textarea } from "@/components/ui/textarea";

const breadcrumbs = [
  { label: "Tools", href: "/app/tools/json" },
  { label: "JWT Decoder" },
];

interface DecodedJwt {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  signature: string;
}

function base64UrlDecode(str: string): string {
  let base64 = str.replace(/-/g, "+").replace(/_/g, "/");
  const pad = base64.length % 4;
  if (pad) base64 += "=".repeat(4 - pad);
  return atob(base64);
}

function tryDecodeJwt(
  token: string,
): { ok: true; result: DecodedJwt } | { ok: false; error: string } {
  const trimmed = token.trim();
  const parts = trimmed.split(".");
  if (parts.length !== 3) {
    return {
      ok: false,
      error: "Invalid JWT — expected 3 parts separated by dots",
    };
  }

  try {
    const header = JSON.parse(base64UrlDecode(parts[0]));
    const payload = JSON.parse(base64UrlDecode(parts[1]));
    return { ok: true, result: { header, payload, signature: parts[2] } };
  } catch {
    return {
      ok: false,
      error: "Invalid JWT — could not decode header or payload",
    };
  }
}

function formatTimeClaim(value: unknown): string | null {
  if (typeof value !== "number") return null;
  const date = new Date(value * 1000);
  if (isNaN(date.getTime())) return null;
  return `${date.toLocaleString()} (${date.toISOString()})`;
}

function getExpiryStatus(payload: Record<string, unknown>): {
  label: string;
  variant: "valid" | "expired" | "none";
} {
  const exp = payload.exp;
  if (typeof exp !== "number")
    return { label: "No expiry claim", variant: "none" };
  const now = Date.now() / 1000;
  if (now >= exp) return { label: "Token is expired", variant: "expired" };
  return { label: "Token is valid", variant: "valid" };
}

const TIME_CLAIMS = new Set(["exp", "iat", "nbf", "auth_time"]);

export const JwtDecoderPage = () => {
  usePageTitle("JWT Decoder");
  usePageBreadcrumb(breadcrumbs);

  const [input, setInput] = useState("");
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const decoded = useMemo(() => {
    if (!input.trim()) return null;
    return tryDecodeJwt(input);
  }, [input]);

  const expiryStatus = useMemo(() => {
    if (!decoded || !decoded.ok) return null;
    return getExpiryStatus(decoded.result.payload);
  }, [decoded]);

  const handleClear = useCallback(() => {
    setInput("");
    setCopiedField(null);
  }, []);

  const handleCopy = useCallback(async (label: string, value: string) => {
    await navigator.clipboard.writeText(value);
    setCopiedField(label);
    setTimeout(() => setCopiedField(null), 2000);
  }, []);

  const hasContent = input.trim().length > 0;

  return (
    <Container>
      <div className="flex flex-col gap-6 py-8">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-semibold">JWT Decoder</h2>
          <p className="text-muted-foreground text-sm">
            Paste a JSON Web Token to decode its header, payload, and signature.
          </p>
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap gap-2">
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
          <label className="text-sm font-medium">Token</label>
          <Textarea
            placeholder="Paste your JWT here (eyJhbGciOi...)"
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setCopiedField(null);
            }}
            className="min-h-[120px] resize-y font-mono text-base md:text-sm"
            spellCheck={false}
          />
        </div>

        {/* Error */}
        {decoded && !decoded.ok && (
          <p className="text-destructive text-sm">{decoded.error}</p>
        )}

        {/* Results */}
        {decoded && decoded.ok && (
          <>
            {/* Expiry status */}
            {expiryStatus && expiryStatus.variant !== "none" && (
              <div
                className={`flex items-center justify-between rounded-lg border px-4 py-3 ${
                  expiryStatus.variant === "expired"
                    ? "border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950"
                    : "border-green-200 bg-green-50 dark:border-green-900 dark:bg-green-950"
                }`}
              >
                <span
                  className={`text-sm font-medium ${
                    expiryStatus.variant === "expired"
                      ? "text-red-700 dark:text-red-400"
                      : "text-green-700 dark:text-green-400"
                  }`}
                >
                  {expiryStatus.label}
                </span>
                {typeof decoded.result.payload.exp === "number" && (
                  <span
                    className={`text-xs ${
                      expiryStatus.variant === "expired"
                        ? "text-red-600 dark:text-red-500"
                        : "text-green-600 dark:text-green-500"
                    }`}
                  >
                    {new Date(
                      (decoded.result.payload.exp as number) * 1000,
                    ).toLocaleString()}
                  </span>
                )}
              </div>
            )}

            {/* Header */}
            <Section
              label="Header"
              content={JSON.stringify(decoded.result.header, null, 2)}
              copiedField={copiedField}
              onCopy={handleCopy}
            />

            {/* Payload */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Payload</label>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    handleCopy(
                      "payload",
                      JSON.stringify(decoded.result.payload, null, 2),
                    )
                  }
                >
                  <HugeiconsIcon
                    icon={
                      copiedField === "payload"
                        ? CheckmarkCircleIcon
                        : Copy01Icon
                    }
                    className="size-3.5"
                  />
                  {copiedField === "payload" ? "Copied" : "Copy"}
                </Button>
              </div>
              <div className="divide-border divide-y rounded-lg border">
                {Object.entries(decoded.result.payload).map(([key, value]) => (
                  <div
                    key={key}
                    className="flex items-start justify-between gap-3 px-4 py-2.5"
                  >
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <span className="text-muted-foreground text-xs font-medium">
                        {key}
                      </span>
                      <span className="font-mono text-sm break-all">
                        {typeof value === "object"
                          ? JSON.stringify(value)
                          : String(value)}
                      </span>
                      {TIME_CLAIMS.has(key) && formatTimeClaim(value) && (
                        <span className="text-muted-foreground text-xs">
                          {formatTimeClaim(value)}
                        </span>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8 shrink-0"
                      onClick={() =>
                        handleCopy(
                          key,
                          typeof value === "object"
                            ? JSON.stringify(value)
                            : String(value),
                        )
                      }
                    >
                      <HugeiconsIcon
                        icon={
                          copiedField === key ? CheckmarkCircleIcon : Copy01Icon
                        }
                        className="size-3.5"
                      />
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            {/* Signature */}
            <Section
              label="Signature"
              content={decoded.result.signature}
              copiedField={copiedField}
              onCopy={handleCopy}
            />
          </>
        )}
      </div>
    </Container>
  );
};

function Section({
  label,
  content,
  copiedField,
  onCopy,
}: {
  label: string;
  content: string;
  copiedField: string | null;
  onCopy: (label: string, value: string) => void;
}) {
  const key = label.toLowerCase();
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium">{label}</label>
        <Button variant="ghost" size="sm" onClick={() => onCopy(key, content)}>
          <HugeiconsIcon
            icon={copiedField === key ? CheckmarkCircleIcon : Copy01Icon}
            className="size-3.5"
          />
          {copiedField === key ? "Copied" : "Copy"}
        </Button>
      </div>
      <pre className="bg-muted/50 overflow-x-auto rounded-lg border p-4 font-mono text-sm">
        {content}
      </pre>
    </div>
  );
}
