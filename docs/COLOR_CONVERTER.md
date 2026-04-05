# Color Converter

## Overview

Stateless color converter at `/app/tools/color`. Type in any format (HEX, RGB, HSL, OKLCH) and see all other formats update live. All conversions are client-side with no external dependencies.

## UX Pattern

**Bidirectional multi-field sync** — all four format fields are both inputs and outputs. Edit any one and the others update reactively.

- Color preview: large swatch with native color picker on click
- Four editable fields: HEX, RGB, HSL, OKLCH
- Per-field copy buttons with 2s "Copied" feedback
- Copy All: copies all formats as labeled lines
- Clear: resets to black (#000000)
- Invalid input: red border on the editing field, other fields retain last valid state

## Supported Formats

| Format | Example | Notes |
|--------|---------|-------|
| HEX | `#3b82f6`, `3b82f6`, `#fff` | 3 or 6 digit, with or without `#` |
| RGB | `rgb(59, 130, 246)`, `59, 130, 246` | Functional or bare values (0-255) |
| HSL | `hsl(217, 91%, 60%)`, `217, 91%, 60%` | Functional or bare values |
| OKLCH | `oklch(0.623 0.214 259.1)`, `0.623 0.214 259.1` | L: 0-1 or 0-100%, C: 0-0.5, H: 0-360 |

## Technical Details

- **RGB as canonical state**: all conversions go through `[r, g, b]` as the intermediate representation
- **HEX to RGB**: standard hex parsing with 3-digit shorthand expansion
- **RGB to HSL**: standard algorithm using max/min channel decomposition
- **RGB to OKLCH**: sRGB -> linear sRGB -> OKLab (via Bjorn Ottosson's matrices) -> OKLCH (polar conversion)
- **OKLCH to RGB**: reverse path through OKLab -> linear sRGB -> sRGB with gamma correction and clamping
- **Editing model**: the field being edited shows the raw typed value; all other fields show computed values from the last valid parse. On blur, the editing field reverts to the computed value.
- **Native color picker**: hidden `<input type="color">` triggered by clicking the swatch

## Files

- `ui/src/apps/tools/pages/color-converter-page/color-converter-page.tsx` — Page component
- `ui/src/apps/tools/pages/color-converter-page/index.ts` — Barrel export

## Dependencies

None. All color math is implemented inline.
