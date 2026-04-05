# SVG Previewer

Preview and optimize SVG markup at `/app/tools/svg`.

## Features

- **Live preview** -- paste or type SVG markup, see rendered output instantly
- **Basic optimization** -- strips XML comments, processing instructions, `<metadata>`, `<title>`, `<desc>` elements, and collapses whitespace
- **Stats bar** -- original size, optimized size, savings percentage, viewBox and dimensions
- **Copy SVG** -- copies raw input markup
- **Copy Optimized** -- copies the cleaned/optimized version
- **Download** -- saves optimized SVG as a file
- **Security** -- sanitizes SVG before rendering: removes `<script>` elements, event handler attributes (`on*`), and `javascript:` URLs

## UX Pattern

Two-panel layout (same pattern as Markdown Preview):
- Left/top: SVG markup textarea with monospace font
- Right/bottom: live rendered preview with checkerboard transparency background

## Technical Details

- Sanitization uses `DOMParser` + `XMLSerializer` for safe SVG parsing
- Optimization is regex-based for lightweight client-side processing
- SVG dimensions extracted via regex from input markup (viewBox, width, height)
- Preview uses `dangerouslySetInnerHTML` with sanitized output only
- Checkerboard background via `repeating-conic-gradient` (same as Image Compressor)
- No external dependencies -- all native DOM/JS
- Sample SVG on load showcases gradients, shapes, and text

## Files

- `ui/src/apps/tools/pages/svg-previewer-page/svg-previewer-page.tsx` -- page component
- `ui/src/apps/tools/pages/svg-previewer-page/index.ts` -- barrel export
