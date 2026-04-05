# QR Code Generator

## Overview

Stateless QR code generator at `/app/tools/qr`. Paste a URL or text, see a QR code rendered instantly. All client-side via `qrcode.react`.

## UX Pattern

**Reactive rendering** — the QR code appears and updates as the user types. No "Generate" button needed.

- Input: single-line `Input` component (URLs and short text don't need a textarea)
- Output: `QRCodeCanvas` from `qrcode.react`, centered below the toolbar
- Size selector: S (128px) / M (256px, default) / L (512px) toggle group
- Download PNG: exports the canvas as a PNG file
- Copy Image: copies the canvas as an image to clipboard via `ClipboardItem`
- Clear: resets input

## Technical Details

- **Library**: `qrcode.react` v4 — renders QR codes as `<canvas>` elements
- **Error correction**: Level M (15% recovery) — balanced between density and resilience
- **Margin**: 2 modules (standard quiet zone)
- **Canvas access**: `useRef` on a container div, then `querySelector('canvas')` to get the rendered canvas for download/copy operations
- **Copy Image**: uses `canvas.toBlob()` + `navigator.clipboard.write()` with `ClipboardItem({ "image/png": blob })`
- **Download**: uses `canvas.toDataURL("image/png")` injected into a temporary `<a>` element

## Files

- `ui/src/apps/tools/pages/qr-code-page/qr-code-page.tsx` — Page component
- `ui/src/apps/tools/pages/qr-code-page/index.ts` — Barrel export

## Dependencies

- `qrcode.react` — QR code rendering (canvas-based)
