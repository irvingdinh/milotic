import {
  CheckmarkCircleIcon,
  Copy01Icon,
  Delete02Icon,
  Download01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { QRCodeCanvas } from "qrcode.react";
import { useCallback, useRef, useState } from "react";

import { Container } from "@/apps/core/components/container";
import {
  usePageBreadcrumb,
  usePageTitle,
} from "@/apps/core/components/page-metadata-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const breadcrumbs = [
  { label: "Tools", href: "/app/tools/json" },
  { label: "QR Code Generator" },
];

const SIZES = [
  { label: "S", value: 128 },
  { label: "M", value: 256 },
  { label: "L", value: 512 },
] as const;

export const QrCodePage = () => {
  usePageTitle("QR Code Generator");
  usePageBreadcrumb(breadcrumbs);

  const [input, setInput] = useState("");
  const [size, setSize] = useState(256);
  const [copied, setCopied] = useState(false);
  const canvasContainerRef = useRef<HTMLDivElement>(null);

  const hasContent = input.trim().length > 0;

  const getCanvas = useCallback((): HTMLCanvasElement | null => {
    return canvasContainerRef.current?.querySelector("canvas") ?? null;
  }, []);

  const handleDownload = useCallback(() => {
    const canvas = getCanvas();
    if (!canvas) return;

    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = "qr-code.png";
    a.click();
  }, [getCanvas]);

  const handleCopy = useCallback(async () => {
    const canvas = getCanvas();
    if (!canvas) return;

    canvas.toBlob(async (blob) => {
      if (!blob) return;
      await navigator.clipboard.write([
        new ClipboardItem({ "image/png": blob }),
      ]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }, "image/png");
  }, [getCanvas]);

  const handleClear = useCallback(() => {
    setInput("");
    setCopied(false);
  }, []);

  return (
    <Container>
      <div className="flex flex-col gap-6 py-8">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-semibold">QR Code Generator</h2>
          <p className="text-muted-foreground text-sm">
            Generate a QR code from any text or URL. All rendered client-side.
          </p>
        </div>

        {/* Input */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium">Input</label>
          <Input
            placeholder="Paste a URL or type text..."
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setCopied(false);
            }}
            className="font-mono text-base md:text-sm"
            spellCheck={false}
          />
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Size selector */}
          <div className="border-border flex rounded-md border">
            {SIZES.map((s) => (
              <button
                key={s.value}
                onClick={() => setSize(s.value)}
                className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                  size === s.value
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-muted text-muted-foreground"
                } first:rounded-l-md last:rounded-r-md`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={handleDownload}
            disabled={!hasContent}
          >
            <HugeiconsIcon icon={Download01Icon} className="size-4" />
            Download PNG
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
            {copied ? "Copied" : "Copy Image"}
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

        {/* QR Code */}
        {hasContent && (
          <div className="flex flex-col items-center gap-4">
            <div
              ref={canvasContainerRef}
              className="bg-background rounded-lg border p-4"
            >
              <QRCodeCanvas
                value={input.trim()}
                size={size}
                level="M"
                marginSize={2}
              />
            </div>
            <p className="text-muted-foreground text-xs">
              {size} x {size}px &middot; Error correction: M
            </p>
          </div>
        )}
      </div>
    </Container>
  );
};
