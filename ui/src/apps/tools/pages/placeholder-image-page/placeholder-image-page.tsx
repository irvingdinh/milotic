import {
  CheckmarkCircleIcon,
  Copy01Icon,
  Delete02Icon,
  Download01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useCallback, useEffect, useRef, useState } from "react";

import { Container } from "@/apps/core/components/container";
import {
  usePageBreadcrumb,
  usePageTitle,
} from "@/apps/core/components/page-metadata-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const breadcrumbs = [
  { label: "Tools", href: "/app/tools/json" },
  { label: "Placeholder Image" },
];

type Mode = "solid" | "gradient";
type GradientDirection = "horizontal" | "vertical" | "diagonal";

const SIZE_PRESETS = [
  { label: "100x100", w: 100, h: 100 },
  { label: "200x200", w: 200, h: 200 },
  { label: "400x300", w: 400, h: 300 },
  { label: "800x600", w: 800, h: 600 },
  { label: "1200x630", w: 1200, h: 630 },
  { label: "1920x1080", w: 1920, h: 1080 },
] as const;

const GRADIENT_DIRECTIONS: { label: string; value: GradientDirection }[] = [
  { label: "Horizontal", value: "horizontal" },
  { label: "Vertical", value: "vertical" },
  { label: "Diagonal", value: "diagonal" },
];

function renderPlaceholder(
  canvas: HTMLCanvasElement,
  opts: {
    width: number;
    height: number;
    mode: Mode;
    color1: string;
    color2: string;
    direction: GradientDirection;
    showLabel: boolean;
    label: string;
  },
) {
  const { width, height, mode, color1, color2, direction, showLabel, label } =
    opts;

  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  if (mode === "solid") {
    ctx.fillStyle = color1;
    ctx.fillRect(0, 0, width, height);
  } else {
    const [x0, y0, x1, y1] =
      direction === "vertical"
        ? [0, 0, 0, height]
        : direction === "diagonal"
          ? [0, 0, width, height]
          : [0, 0, width, 0];
    const grad = ctx.createLinearGradient(x0, y0, x1, y1);
    grad.addColorStop(0, color1);
    grad.addColorStop(1, color2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  }

  if (showLabel && label) {
    // Pick font size relative to image dimensions (clamp between 12 and 120)
    const fontSize = Math.max(12, Math.min(120, Math.min(width, height) / 6));
    ctx.font = `600 ${fontSize}px system-ui, -apple-system, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // Determine text color based on background luminance
    const textColor = getContrastColor(
      color1,
      mode === "gradient" ? color2 : undefined,
    );
    ctx.fillStyle = textColor;
    ctx.fillText(label, width / 2, height / 2, width * 0.9);
  }
}

function getContrastColor(hex1: string, hex2?: string): string {
  const lum1 = hexLuminance(hex1);
  const lum2 = hex2 ? hexLuminance(hex2) : lum1;
  const avgLum = (lum1 + lum2) / 2;
  return avgLum > 0.5 ? "rgba(0,0,0,0.7)" : "rgba(255,255,255,0.85)";
}

function hexLuminance(hex: string): number {
  const c = hex.replace("#", "");
  const r = parseInt(c.substring(0, 2), 16) / 255;
  const g = parseInt(c.substring(2, 4), 16) / 255;
  const b = parseInt(c.substring(4, 6), 16) / 255;
  // sRGB relative luminance
  const toLinear = (v: number) =>
    v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export const PlaceholderImagePage = () => {
  usePageTitle("Placeholder Image");
  usePageBreadcrumb(breadcrumbs);

  const [mode, setMode] = useState<Mode>("solid");
  const [width, setWidth] = useState(800);
  const [height, setHeight] = useState(600);
  const [color1, setColor1] = useState("#6366f1");
  const [color2, setColor2] = useState("#ec4899");
  const [direction, setDirection] = useState<GradientDirection>("horizontal");
  const [showLabel, setShowLabel] = useState(true);
  const [label, setLabel] = useState("");
  const [copied, setCopied] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  const displayLabel = label || `${width}\u00D7${height}`;

  // Re-render canvas whenever settings change
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    renderPlaceholder(canvas, {
      width,
      height,
      mode,
      color1,
      color2,
      direction,
      showLabel,
      label: displayLabel,
    });
  }, [width, height, mode, color1, color2, direction, showLabel, displayLabel]);

  const handlePreset = useCallback((w: number, h: number) => {
    setWidth(w);
    setHeight(h);
    setCopied(false);
  }, []);

  const handleDownload = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `placeholder-${width}x${height}.png`;
    a.click();
  }, [width, height]);

  const handleCopy = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob(async (blob) => {
      if (!blob) return;
      await navigator.clipboard.write([
        new ClipboardItem({ "image/png": blob }),
      ]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }, "image/png");
  }, []);

  const handleClear = useCallback(() => {
    setMode("solid");
    setWidth(800);
    setHeight(600);
    setColor1("#6366f1");
    setColor2("#ec4899");
    setDirection("horizontal");
    setShowLabel(true);
    setLabel("");
    setCopied(false);
  }, []);

  return (
    <Container>
      <div className="flex flex-col gap-6 py-8">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-semibold">Placeholder Image</h2>
          <p className="text-muted-foreground text-sm">
            Generate solid color or gradient placeholder images at any size. For
            wireframes and mockups.
          </p>
        </div>

        {/* Mode selector */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium">Mode</label>
          <div className="border-border flex w-fit rounded-md border">
            {(["solid", "gradient"] as const).map((m) => (
              <button
                key={m}
                onClick={() => {
                  setMode(m);
                  setCopied(false);
                }}
                className={`px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                  mode === m
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-muted text-muted-foreground"
                } first:rounded-l-md last:rounded-r-md`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* Size presets */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium">Size presets</label>
          <div className="flex flex-wrap gap-1.5">
            {SIZE_PRESETS.map((p) => (
              <button
                key={p.label}
                onClick={() => handlePreset(p.w, p.h)}
                className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                  width === p.w && height === p.h
                    ? "bg-primary text-primary-foreground border-primary"
                    : "border-border hover:bg-muted text-muted-foreground"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Custom size */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium">Custom size</label>
          <div className="flex items-center gap-2">
            <Input
              type="number"
              min={1}
              max={4096}
              value={width}
              onChange={(e) => {
                setWidth(
                  Math.max(1, Math.min(4096, parseInt(e.target.value) || 1)),
                );
                setCopied(false);
              }}
              className="w-24 font-mono text-base md:text-sm"
            />
            <span className="text-muted-foreground text-sm">&times;</span>
            <Input
              type="number"
              min={1}
              max={4096}
              value={height}
              onChange={(e) => {
                setHeight(
                  Math.max(1, Math.min(4096, parseInt(e.target.value) || 1)),
                );
                setCopied(false);
              }}
              className="w-24 font-mono text-base md:text-sm"
            />
            <span className="text-muted-foreground text-xs">px</span>
          </div>
        </div>

        {/* Color controls */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium">
            {mode === "solid" ? "Color" : "Gradient colors"}
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={color1}
                onChange={(e) => {
                  setColor1(e.target.value);
                  setCopied(false);
                }}
                className="size-8 cursor-pointer rounded border-0 bg-transparent p-0"
              />
              <Input
                value={color1}
                onChange={(e) => {
                  setColor1(e.target.value);
                  setCopied(false);
                }}
                className="w-24 font-mono text-base uppercase md:text-sm"
                maxLength={7}
              />
            </div>

            {mode === "gradient" && (
              <>
                <span className="text-muted-foreground text-xs">to</span>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={color2}
                    onChange={(e) => {
                      setColor2(e.target.value);
                      setCopied(false);
                    }}
                    className="size-8 cursor-pointer rounded border-0 bg-transparent p-0"
                  />
                  <Input
                    value={color2}
                    onChange={(e) => {
                      setColor2(e.target.value);
                      setCopied(false);
                    }}
                    className="w-24 font-mono text-base uppercase md:text-sm"
                    maxLength={7}
                  />
                </div>
              </>
            )}
          </div>
        </div>

        {/* Gradient direction */}
        {mode === "gradient" && (
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium">Direction</label>
            <div className="border-border flex w-fit rounded-md border">
              {GRADIENT_DIRECTIONS.map((d) => (
                <button
                  key={d.value}
                  onClick={() => {
                    setDirection(d.value);
                    setCopied(false);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                    direction === d.value
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-muted text-muted-foreground"
                  } first:rounded-l-md last:rounded-r-md`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Label */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <label className="text-sm font-medium">Text label</label>
            <label className="flex items-center gap-1.5 text-xs">
              <input
                type="checkbox"
                checked={showLabel}
                onChange={(e) => {
                  setShowLabel(e.target.checked);
                  setCopied(false);
                }}
                className="accent-primary size-3.5 rounded"
              />
              <span className="text-muted-foreground">Show</span>
            </label>
          </div>
          <Input
            placeholder={`${width}\u00D7${height}`}
            value={label}
            onChange={(e) => {
              setLabel(e.target.value);
              setCopied(false);
            }}
            disabled={!showLabel}
            className="max-w-xs text-base md:text-sm"
          />
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleDownload}>
            <HugeiconsIcon icon={Download01Icon} className="size-4" />
            Download PNG
          </Button>
          <Button variant="outline" size="sm" onClick={handleCopy}>
            <HugeiconsIcon
              icon={copied ? CheckmarkCircleIcon : Copy01Icon}
              className="size-4"
            />
            {copied ? "Copied" : "Copy Image"}
          </Button>
          <Button variant="outline" size="sm" onClick={handleClear}>
            <HugeiconsIcon icon={Delete02Icon} className="size-4" />
            Clear
          </Button>
        </div>

        {/* Stats bar */}
        <div className="bg-muted/50 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-lg px-4 py-3 text-sm">
          <div>
            <span className="text-muted-foreground">Size:</span>{" "}
            <span className="font-medium">
              {width}&times;{height}
            </span>
            <span className="text-muted-foreground ml-1 text-xs">px</span>
          </div>
          <div>
            <span className="text-muted-foreground">Mode:</span>{" "}
            <span className="font-medium capitalize">{mode}</span>
            {mode === "gradient" && (
              <span className="text-muted-foreground ml-1 text-xs">
                ({direction})
              </span>
            )}
          </div>
          <div>
            <span className="text-muted-foreground">Format:</span>{" "}
            <span className="font-medium">PNG</span>
          </div>
        </div>

        {/* Preview */}
        <div className="flex flex-col gap-2">
          <p className="text-muted-foreground text-xs font-medium">Preview</p>
          <div
            className="border-border flex items-center justify-center overflow-auto rounded-lg border bg-[repeating-conic-gradient(#80808015_0%_25%,transparent_0%_50%)] p-2"
            style={{ backgroundSize: "16px 16px" }}
          >
            <canvas
              ref={canvasRef}
              className="max-h-[400px] max-w-full object-contain"
              style={{ imageRendering: width <= 200 ? "pixelated" : "auto" }}
            />
          </div>
        </div>
      </div>
    </Container>
  );
};
