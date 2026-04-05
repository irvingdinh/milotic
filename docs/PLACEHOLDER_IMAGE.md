# Placeholder Image Generator

## Overview

Generate solid color or gradient placeholder images at any size. Designed for wireframes and mockups where you need a colored rectangle with dimensions displayed.

**Route:** `/app/tools/placeholder`
**Component:** `ui/src/apps/tools/pages/placeholder-image-page/placeholder-image-page.tsx`

## Features

- **Solid color mode** — single color fill
- **Gradient mode** — linear gradient between two colors with direction control (horizontal, vertical, diagonal)
- **Size presets** — 100x100, 200x200, 400x300, 800x600, 1200x630 (OG image), 1920x1080 (Full HD)
- **Custom size** — width and height inputs, 1px to 4096px
- **Color pickers** — native `<input type="color">` paired with hex text input for precision
- **Text label** — defaults to dimensions (e.g. "800x600"), customizable, toggleable
- **Auto-contrast text** — calculates sRGB relative luminance of the background to pick white or dark text
- **Live preview** — canvas updates reactively as settings change (no generate button needed)
- **Download PNG** — saves as `placeholder-{width}x{height}.png`
- **Copy Image** — copies canvas to clipboard as PNG via `ClipboardItem`
- **Clear** — resets all settings to defaults

## Implementation Details

### Canvas rendering

All rendering uses the native Canvas 2D API:
- Solid: `fillRect` with single color
- Gradient: `createLinearGradient` with two color stops, direction mapped to coordinate pairs
- Text: `fillText` with system-ui font, size scaled relative to image dimensions (clamped 12-120px)

### Contrast detection

Uses sRGB relative luminance (WCAG formula):
1. Convert hex to linear RGB via gamma decompression
2. Compute luminance: `0.2126R + 0.7152G + 0.0722B`
3. For gradients, average the luminance of both stops
4. If luminance > 0.5, use dark text (`rgba(0,0,0,0.7)`); otherwise white (`rgba(255,255,255,0.85)`)

### UX pattern

"Configure and preview" — similar to QR Code Generator's reactive rendering, but with richer configuration (mode, colors, direction, label). The canvas updates on every state change via a `useEffect` dependency array.

## Dependencies

None. All rendering via native Canvas API and JavaScript.
