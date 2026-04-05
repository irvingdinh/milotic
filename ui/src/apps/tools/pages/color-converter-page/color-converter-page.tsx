import {
  CheckmarkCircleIcon,
  Copy01Icon,
  Delete02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useCallback, useMemo, useRef, useState } from "react";

import { Container } from "@/apps/core/components/container";
import {
  usePageBreadcrumb,
  usePageTitle,
} from "@/apps/core/components/page-metadata-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const breadcrumbs = [
  { label: "Tools", href: "/app/tools/json" },
  { label: "Color Converter" },
];

// --- Color conversion utilities ---

function srgbToLinear(c: number): number {
  c /= 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function linearToSrgb(c: number): number {
  const v = Math.max(0, Math.min(1, c));
  return v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    "#" +
    [r, g, b]
      .map((v) =>
        Math.round(Math.max(0, Math.min(255, v)))
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}

function hexToRgb(hex: string): [number, number, number] | null {
  const m = hex.match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!m) return null;
  let h = m[1];
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255,
    gn = g / 255,
    bn = b / 255;
  const max = Math.max(rn, gn, bn),
    min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;

  if (max === min) return [0, 0, Math.round(l * 100)];

  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6;
  else if (max === gn) h = ((bn - rn) / d + 2) / 6;
  else h = ((rn - gn) / d + 4) / 6;

  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const hh = h / 360,
    ss = s / 100,
    ll = l / 100;

  if (ss === 0) {
    const v = Math.round(ll * 255);
    return [v, v, v];
  }

  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };

  const q = ll < 0.5 ? ll * (1 + ss) : ll + ss - ll * ss;
  const p = 2 * ll - q;

  return [
    Math.round(hue2rgb(p, q, hh + 1 / 3) * 255),
    Math.round(hue2rgb(p, q, hh) * 255),
    Math.round(hue2rgb(p, q, hh - 1 / 3) * 255),
  ];
}

function rgbToOklch(r: number, g: number, b: number): [number, number, number] {
  const lr = srgbToLinear(r),
    lg = srgbToLinear(g),
    lb = srgbToLinear(b);

  const l_ = 0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb;
  const m_ = 0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb;
  const s_ = 0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb;

  const lc = Math.cbrt(l_),
    mc = Math.cbrt(m_),
    sc = Math.cbrt(s_);

  const L = 0.2104542553 * lc + 0.793617785 * mc - 0.0040720468 * sc;
  const a = 1.9779984951 * lc - 2.428592205 * mc + 0.4505937099 * sc;
  const bv = 0.0259040371 * lc + 0.7827717662 * mc - 0.808675766 * sc;

  const C = Math.sqrt(a * a + bv * bv);
  let H = (Math.atan2(bv, a) * 180) / Math.PI;
  if (H < 0) H += 360;

  return [L, C, H];
}

function oklchToRgb(L: number, C: number, H: number): [number, number, number] {
  const hRad = (H * Math.PI) / 180;
  const a = C * Math.cos(hRad);
  const b = C * Math.sin(hRad);

  const lc = L + 0.3963377774 * a + 0.2158037573 * b;
  const mc = L - 0.1055613458 * a - 0.0638541728 * b;
  const sc = L - 0.0894841775 * a - 1.291485548 * b;

  const l3 = lc * lc * lc,
    m3 = mc * mc * mc,
    s3 = sc * sc * sc;

  const lr = 4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3;
  const lg = -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3;
  const lb = -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3;

  return [
    Math.round(linearToSrgb(lr) * 255),
    Math.round(linearToSrgb(lg) * 255),
    Math.round(linearToSrgb(lb) * 255),
  ];
}

// --- Input parsing ---

function parseHex(input: string): [number, number, number] | null {
  return hexToRgb(input.trim());
}

function parseRgb(input: string): [number, number, number] | null {
  const m = input.match(
    /^(?:rgb\s*\(\s*)?(\d{1,3})\s*[,\s]\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})\s*\)?$/i,
  );
  if (!m) return null;
  const r = parseInt(m[1], 10),
    g = parseInt(m[2], 10),
    b = parseInt(m[3], 10);
  if (r > 255 || g > 255 || b > 255) return null;
  return [r, g, b];
}

function parseHsl(input: string): [number, number, number] | null {
  const m = input.match(
    /^(?:hsl\s*\(\s*)?(\d{1,3})\s*[,\s]\s*(\d{1,3})%?\s*[,\s]\s*(\d{1,3})%?\s*\)?$/i,
  );
  if (!m) return null;
  const h = parseInt(m[1], 10),
    s = parseInt(m[2], 10),
    l = parseInt(m[3], 10);
  if (h > 360 || s > 100 || l > 100) return null;
  return hslToRgb(h, s, l);
}

function parseOklch(input: string): [number, number, number] | null {
  const m = input.match(
    /^(?:oklch\s*\(\s*)?([\d.]+)(%?)\s*[,\s]\s*([\d.]+)\s*[,\s]\s*([\d.]+)\s*\)?$/i,
  );
  if (!m) return null;
  let L = parseFloat(m[1]);
  if (m[2] === "%") L /= 100;
  const C = parseFloat(m[3]),
    H = parseFloat(m[4]);
  if (isNaN(L) || isNaN(C) || isNaN(H)) return null;
  if (L < 0 || L > 1 || C < 0 || C > 0.5 || H < 0 || H > 360) return null;
  return oklchToRgb(L, C, H);
}

type FormatKey = "hex" | "rgb" | "hsl" | "oklch";

const FORMATS: { key: FormatKey; label: string }[] = [
  { key: "hex", label: "HEX" },
  { key: "rgb", label: "RGB" },
  { key: "hsl", label: "HSL" },
  { key: "oklch", label: "OKLCH" },
];

const PARSERS: Record<
  FormatKey,
  (input: string) => [number, number, number] | null
> = {
  hex: parseHex,
  rgb: parseRgb,
  hsl: parseHsl,
  oklch: parseOklch,
};

export const ColorConverterPage = () => {
  usePageTitle("Color Converter");
  usePageBreadcrumb(breadcrumbs);

  const [rgb, setRgb] = useState<[number, number, number]>([59, 130, 246]);
  const [editField, setEditField] = useState<FormatKey | null>(null);
  const [editValue, setEditValue] = useState("");
  const [editValid, setEditValid] = useState(true);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const pickerRef = useRef<HTMLInputElement>(null);

  // Computed format strings
  const formatValues = useMemo(() => {
    const hex = rgbToHex(...rgb);
    const [h, s, l] = rgbToHsl(...rgb);
    const [L, C, H] = rgbToOklch(...rgb);
    return {
      hex: hex,
      rgb: `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`,
      hsl: `hsl(${h}, ${s}%, ${l}%)`,
      oklch: `oklch(${L.toFixed(3)} ${C.toFixed(3)} ${H.toFixed(1)})`,
    };
  }, [rgb]);

  const handleFieldChange = useCallback((key: FormatKey, value: string) => {
    setEditValue(value);
    const parsed = PARSERS[key](value);
    if (parsed) {
      setRgb(parsed);
      setEditValid(true);
    } else {
      setEditValid(value.trim().length === 0);
    }
  }, []);

  const handleFieldFocus = useCallback(
    (key: FormatKey, currentValue: string) => {
      setEditField(key);
      setEditValue(currentValue);
      setEditValid(true);
    },
    [],
  );

  const handleFieldBlur = useCallback(() => {
    setEditField(null);
    setEditValue("");
    setEditValid(true);
  }, []);

  const handlePickerChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const parsed = hexToRgb(e.target.value);
      if (parsed) setRgb(parsed);
    },
    [],
  );

  const handleCopy = useCallback(async (key: string, value: string) => {
    await navigator.clipboard.writeText(value);
    setCopiedField(key);
    setTimeout(() => setCopiedField(null), 2000);
  }, []);

  const handleCopyAll = useCallback(async () => {
    const text = FORMATS.map((f) => `${f.label}: ${formatValues[f.key]}`).join(
      "\n",
    );
    await navigator.clipboard.writeText(text);
    setCopiedField("all");
    setTimeout(() => setCopiedField(null), 2000);
  }, [formatValues]);

  const handleClear = useCallback(() => {
    setRgb([0, 0, 0]);
    setEditField(null);
    setEditValue("");
    setEditValid(true);
    setCopiedField(null);
  }, []);

  const hexForPicker = rgbToHex(...rgb);

  return (
    <Container>
      <div className="flex flex-col gap-6 py-8">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-semibold">Color Converter</h2>
          <p className="text-muted-foreground text-sm">
            Convert between HEX, RGB, HSL, and OKLCH. Edit any field — all
            others update.
          </p>
        </div>

        {/* Color Preview + Picker */}
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => pickerRef.current?.click()}
            className="ring-border size-16 shrink-0 cursor-pointer rounded-xl ring-1 transition-shadow hover:ring-2"
            style={{ backgroundColor: hexForPicker }}
            aria-label="Pick a color"
          />
          <input
            ref={pickerRef}
            type="color"
            value={hexForPicker}
            onChange={handlePickerChange}
            className="sr-only"
            aria-label="Color picker"
            tabIndex={-1}
          />
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="text-sm font-medium">Preview</span>
            <span className="text-muted-foreground text-xs">
              Click the swatch to pick a color visually
            </span>
          </div>
        </div>

        {/* Format Fields */}
        <div className="flex flex-col gap-3">
          {FORMATS.map((f) => {
            const isEditing = editField === f.key;
            const displayValue = isEditing ? editValue : formatValues[f.key];
            const isInvalid = isEditing && !editValid;

            return (
              <div key={f.key} className="flex items-center gap-2">
                <span className="text-muted-foreground w-14 shrink-0 text-xs font-medium">
                  {f.label}
                </span>
                <Input
                  value={displayValue}
                  onChange={(e) => handleFieldChange(f.key, e.target.value)}
                  onFocus={() => handleFieldFocus(f.key, formatValues[f.key])}
                  onBlur={handleFieldBlur}
                  className={`font-mono text-base md:text-sm ${isInvalid ? "border-destructive" : ""}`}
                  spellCheck={false}
                  autoComplete="off"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8 shrink-0"
                  onClick={() => handleCopy(f.key, formatValues[f.key])}
                >
                  <HugeiconsIcon
                    icon={
                      copiedField === f.key ? CheckmarkCircleIcon : Copy01Icon
                    }
                    className="size-3.5"
                  />
                </Button>
              </div>
            );
          })}
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={handleCopyAll}>
            <HugeiconsIcon
              icon={copiedField === "all" ? CheckmarkCircleIcon : Copy01Icon}
              className="size-4"
            />
            {copiedField === "all" ? "Copied" : "Copy All"}
          </Button>
          <Button variant="outline" size="sm" onClick={handleClear}>
            <HugeiconsIcon icon={Delete02Icon} className="size-4" />
            Clear
          </Button>
        </div>
      </div>
    </Container>
  );
};
