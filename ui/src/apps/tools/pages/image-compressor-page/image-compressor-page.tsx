import {
  CheckmarkCircleIcon,
  Copy01Icon,
  Delete02Icon,
  Download01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useCallback, useRef, useState } from "react";

import { Container } from "@/apps/core/components/container";
import {
  usePageBreadcrumb,
  usePageTitle,
} from "@/apps/core/components/page-metadata-provider";
import { Button } from "@/components/ui/button";

const breadcrumbs = [
  { label: "Tools", href: "/app/tools/json" },
  { label: "Image Compressor" },
];

type OutputFormat = "image/png" | "image/jpeg" | "image/webp";

const FORMATS: { label: string; value: OutputFormat; ext: string }[] = [
  { label: "PNG", value: "image/png", ext: "png" },
  { label: "JPEG", value: "image/jpeg", ext: "jpg" },
  { label: "WebP", value: "image/webp", ext: "webp" },
];

const QUALITY_PRESETS = [
  { label: "Low", value: 0.3 },
  { label: "Medium", value: 0.6 },
  { label: "High", value: 0.8 },
  { label: "Max", value: 1.0 },
];

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${units[i]}`;
}

type ImageState = {
  file: File;
  url: string;
  width: number;
  height: number;
};

type OutputState = {
  blob: Blob;
  url: string;
  width: number;
  height: number;
};

export const ImageCompressorPage = () => {
  usePageTitle("Image Compressor");
  usePageBreadcrumb(breadcrumbs);

  const [source, setSource] = useState<ImageState | null>(null);
  const [output, setOutput] = useState<OutputState | null>(null);
  const [format, setFormat] = useState<OutputFormat>("image/webp");
  const [quality, setQuality] = useState(0.8);
  const [copied, setCopied] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [processing, setProcessing] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const supportsQuality = format !== "image/png";

  const processImage = useCallback(
    (img: HTMLImageElement, file: File) => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);

      setProcessing(true);
      canvas.toBlob(
        (blob) => {
          setProcessing(false);
          if (!blob) return;

          // Revoke previous output URL
          setOutput((prev) => {
            if (prev) URL.revokeObjectURL(prev.url);
            return null;
          });

          const url = URL.createObjectURL(blob);
          setSource({
            file,
            url: URL.createObjectURL(file),
            width: img.naturalWidth,
            height: img.naturalHeight,
          });
          setOutput({
            blob,
            url,
            width: img.naturalWidth,
            height: img.naturalHeight,
          });
        },
        format,
        supportsQuality ? quality : undefined,
      );
    },
    [format, quality, supportsQuality],
  );

  const loadFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith("image/")) return;

      // Revoke previous source URL
      setSource((prev) => {
        if (prev) URL.revokeObjectURL(prev.url);
        return null;
      });
      setOutput((prev) => {
        if (prev) URL.revokeObjectURL(prev.url);
        return null;
      });
      setCopied(false);

      const img = new Image();
      img.onload = () => processImage(img, file);
      img.src = URL.createObjectURL(file);
    },
    [processImage],
  );

  const reprocess = useCallback(() => {
    if (!source) return;
    const img = new Image();
    img.onload = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);

      setProcessing(true);
      canvas.toBlob(
        (blob) => {
          setProcessing(false);
          if (!blob) return;

          setOutput((prev) => {
            if (prev) URL.revokeObjectURL(prev.url);
            return null;
          });

          const url = URL.createObjectURL(blob);
          setOutput({
            blob,
            url,
            width: img.naturalWidth,
            height: img.naturalHeight,
          });
        },
        format,
        format !== "image/png" ? quality : undefined,
      );
    };
    img.src = source.url;
  }, [source, format, quality]);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) loadFile(file);
    },
    [loadFile],
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) loadFile(file);
      // Reset so the same file can be selected again
      e.target.value = "";
    },
    [loadFile],
  );

  const handleDownload = useCallback(() => {
    if (!output) return;
    const ext = FORMATS.find((f) => f.value === format)?.ext ?? "png";
    const a = document.createElement("a");
    a.href = output.url;
    a.download = `compressed.${ext}`;
    a.click();
  }, [output, format]);

  const handleCopy = useCallback(async () => {
    if (!output) return;
    try {
      await navigator.clipboard.write([
        new ClipboardItem({ [format]: output.blob }),
      ]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Some browsers only support image/png for clipboard
      if (format !== "image/png") {
        const canvas = canvasRef.current;
        if (!canvas) return;
        canvas.toBlob(async (pngBlob) => {
          if (!pngBlob) return;
          await navigator.clipboard.write([
            new ClipboardItem({ "image/png": pngBlob }),
          ]);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        }, "image/png");
      }
    }
  }, [output, format]);

  const handleClear = useCallback(() => {
    setSource((prev) => {
      if (prev) URL.revokeObjectURL(prev.url);
      return null;
    });
    setOutput((prev) => {
      if (prev) URL.revokeObjectURL(prev.url);
      return null;
    });
    setCopied(false);
  }, []);

  const savings =
    source && output
      ? Math.round((1 - output.blob.size / source.file.size) * 100)
      : 0;

  return (
    <Container>
      <div className="flex flex-col gap-6 py-8">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-semibold">Image Compressor</h2>
          <p className="text-muted-foreground text-sm">
            Compress and convert images between PNG, JPEG & WebP. Everything
            runs client-side.
          </p>
        </div>

        {/* Hidden canvas for processing */}
        <canvas ref={canvasRef} className="hidden" />

        {/* Drop zone / file picker */}
        {!source && (
          <button
            type="button"
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`flex min-h-[200px] cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed transition-colors ${
              dragOver
                ? "border-primary bg-primary/5"
                : "border-border hover:border-primary/50 hover:bg-muted/50"
            }`}
          >
            <div className="bg-muted flex size-12 items-center justify-center rounded-full">
              <svg
                className="text-muted-foreground size-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
                />
              </svg>
            </div>
            <div className="text-center">
              <p className="text-sm font-medium">
                Drop an image here or click to browse
              </p>
              <p className="text-muted-foreground mt-1 text-xs">
                PNG, JPEG, WebP, GIF, BMP, SVG
              </p>
            </div>
          </button>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileInput}
          className="hidden"
        />

        {/* Controls */}
        {source && (
          <div className="flex flex-wrap items-center gap-2">
            {/* Format selector */}
            <div className="border-border flex rounded-md border">
              {FORMATS.map((f) => (
                <button
                  key={f.value}
                  onClick={() => {
                    setFormat(f.value);
                    setCopied(false);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                    format === f.value
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-muted text-muted-foreground"
                  } first:rounded-l-md last:rounded-r-md`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* Quality selector */}
            <div className="border-border flex rounded-md border">
              {QUALITY_PRESETS.map((q) => (
                <button
                  key={q.value}
                  onClick={() => {
                    setQuality(q.value);
                    setCopied(false);
                  }}
                  disabled={!supportsQuality}
                  className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                    quality === q.value && supportsQuality
                      ? "bg-primary text-primary-foreground"
                      : !supportsQuality
                        ? "text-muted-foreground/40 cursor-not-allowed"
                        : "hover:bg-muted text-muted-foreground"
                  } first:rounded-l-md last:rounded-r-md`}
                >
                  {q.label}
                </button>
              ))}
            </div>

            <Button variant="outline" size="sm" onClick={reprocess}>
              Convert
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={handleDownload}
              disabled={!output || processing}
            >
              <HugeiconsIcon icon={Download01Icon} className="size-4" />
              Download
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopy}
              disabled={!output || processing}
            >
              <HugeiconsIcon
                icon={copied ? CheckmarkCircleIcon : Copy01Icon}
                className="size-4"
              />
              {copied ? "Copied" : "Copy"}
            </Button>
            <Button variant="outline" size="sm" onClick={handleClear}>
              <HugeiconsIcon icon={Delete02Icon} className="size-4" />
              Clear
            </Button>
          </div>
        )}

        {/* Preview + Stats */}
        {source && output && (
          <div className="flex flex-col gap-4">
            {/* Stats bar */}
            <div className="bg-muted/50 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-lg px-4 py-3 text-sm">
              <div>
                <span className="text-muted-foreground">Original:</span>{" "}
                <span className="font-medium">
                  {formatBytes(source.file.size)}
                </span>
                <span className="text-muted-foreground ml-1 text-xs">
                  ({source.width}&times;{source.height})
                </span>
              </div>
              <div>
                <span className="text-muted-foreground">Output:</span>{" "}
                <span className="font-medium">
                  {formatBytes(output.blob.size)}
                </span>
              </div>
              <div>
                {savings > 0 ? (
                  <span className="font-medium text-green-600 dark:text-green-400">
                    {savings}% smaller
                  </span>
                ) : savings < 0 ? (
                  <span className="font-medium text-red-600 dark:text-red-400">
                    {Math.abs(savings)}% larger
                  </span>
                ) : (
                  <span className="text-muted-foreground font-medium">
                    Same size
                  </span>
                )}
              </div>
            </div>

            {/* Side-by-side preview */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-2">
                <p className="text-muted-foreground text-xs font-medium">
                  Original &middot;{" "}
                  {source.file.type.split("/")[1]?.toUpperCase()}
                </p>
                <div
                  className="border-border flex items-center justify-center rounded-lg border bg-[repeating-conic-gradient(#80808015_0%_25%,transparent_0%_50%)] p-2"
                  style={{ backgroundSize: "16px 16px" }}
                >
                  <img
                    src={source.url}
                    alt="Original"
                    className="max-h-[400px] max-w-full object-contain"
                  />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <p className="text-muted-foreground text-xs font-medium">
                  Output &middot;{" "}
                  {FORMATS.find((f) => f.value === format)?.label}
                </p>
                <div
                  className="border-border flex items-center justify-center rounded-lg border bg-[repeating-conic-gradient(#80808015_0%_25%,transparent_0%_50%)] p-2"
                  style={{ backgroundSize: "16px 16px" }}
                >
                  <img
                    src={output.url}
                    alt="Output"
                    className="max-h-[400px] max-w-full object-contain"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Container>
  );
};
