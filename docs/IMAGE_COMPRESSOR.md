# Image Compressor

## What it does

Compresses and converts images between PNG, JPEG, and WebP formats. Everything runs client-side using the Canvas API — no server upload, no external dependencies.

## Route

`/app/tools/image`

## UX Pattern

Drag-and-drop / file picker input with side-by-side before/after preview.

1. **Input**: Drag an image onto the drop zone or click to browse. Accepts any image format the browser can render (PNG, JPEG, WebP, GIF, BMP, SVG).
2. **Controls**: Format selector (PNG / JPEG / WebP), quality presets (Low 30% / Medium 60% / High 80% / Max 100%), Convert button to re-process with new settings.
3. **Stats bar**: Original file size and dimensions, output file size, savings percentage (green for smaller, red for larger).
4. **Preview**: Side-by-side original vs output with checkerboard background (for transparency visualization).
5. **Actions**: Download (saves as the selected format), Copy (copies to clipboard, falls back to PNG for clipboard compatibility), Clear.

## Technical details

- Uses `HTMLCanvasElement.toBlob()` for format conversion and compression
- Quality parameter applies to JPEG and WebP only (PNG is lossless, quality is ignored)
- Checkerboard background rendered via `repeating-conic-gradient` CSS
- Clipboard copy uses `ClipboardItem` API; falls back to PNG if the browser doesn't support copying the selected format
- Object URLs are properly revoked on clear and re-upload to prevent memory leaks
- No external dependencies — all processing via native Canvas API

## Files

- `ui/src/apps/tools/pages/image-compressor-page/image-compressor-page.tsx` — Page component
- `ui/src/apps/tools/pages/image-compressor-page/index.ts` — Barrel export
