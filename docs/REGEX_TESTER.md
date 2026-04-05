# Regex Tester

## Overview

Client-side regex tester at `/app/tools/regex`. Write a pattern, test against sample text, see matches highlighted live with capture group extraction.

## How It Works

1. User types a regex pattern in the input field (displayed with `/pattern/flags` notation)
2. User toggles flags: `g` (global), `i` (case insensitive), `m` (multiline), `s` (dotall)
3. User enters test text in the textarea
4. Matches are computed reactively on every change (no button click needed)
5. Results show: highlighted preview with matches marked, match details with capture groups

## Technical Details

- **API**: Native `RegExp` constructor — no external dependencies
- **Matching**: Always uses `g` flag internally for `exec()` iteration, user-selected flags are combined
- **Safety**: Infinite loop protection via `Set<number>` tracking seen indices; zero-length match advances `lastIndex`
- **Error handling**: Invalid regex patterns show inline error message (from `RegExp` constructor `Error.message`)
- **Highlighting**: Matches split into segments, rendered as `<mark>` elements with yellow background (dark mode aware)

## UX Pattern

"Reactive live-match with highlighted preview" — combines the reactive computation pattern (like Hash Generator) with a visual highlighting overlay. Three result sections:

1. **Match count** — "N matches" or "No matches" in the toolbar
2. **Highlighted preview** — full test string with matches wrapped in `<mark>` tags
3. **Match details** — numbered matches with index position and capture groups (`$1`, `$2`, etc.)

## File Structure

```
ui/src/apps/tools/pages/regex-tester-page/
├── regex-tester-page.tsx   # Component
└── index.ts                # Barrel export
```
