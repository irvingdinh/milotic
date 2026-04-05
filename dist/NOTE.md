# NOTE.md

Use this as your fully autonomously working note.

## Human Steering

Please help addressing these following tasks, when you're done, just remove them completely, do not leave it here. The note inside the sessions section is enough. (But keep this instruction, just remove the item)

* Find a possible way to help you login into the application to actually test the implemenation with playwright-cli, this is blocked for a while and need to be addressed soon.
* {Placeholder for the next item}

## Note for the next session

All sixteen data transform/generator/converter utilities and the Command Palette are live. Every planned tool from IDEA.md is now implemented. The welcome page features the command palette as the hero element with a quick access grid of all 18 destinations below.

**What's ready:**
- **Command Palette** — The signature interaction pattern. Three access methods:
  - Inline on welcome page (`/`) as the hero element — search, browse, and navigate to any app or tool
  - `Cmd+K` / `Ctrl+K` overlay on every page — desktop power user shortcut
  - Search icon button in mobile header (`md:hidden`) — opens palette dialog via custom `open-command-palette` DOM event
  - Search filters by label and description, keyboard navigation (Arrow Up/Down + Enter), grouped results (Apps + Tools)
  - Component: `src/apps/core/components/command-palette/`
- **Welcome Page** — Redesigned with: (1) command palette hero, (2) `Cmd+K` hint (desktop only, hidden on mobile), (3) quick access grid of all 18 destinations (3 cols mobile, 6 cols desktop)
- `src/apps/tools/pages/json-formatter-page/` — Format, Minify, Copy, Clear. Single-panel edit-in-place.
- `src/apps/tools/pages/base64-page/` — Encode, Decode, Copy Result, Clear. Two-panel layout (Input + Result).
- `src/apps/tools/pages/epoch-page/` — Live epoch clock, auto-detect input (timestamp vs date string), structured result table with per-row copy.
- `src/apps/tools/pages/jwt-decoder-page/` — Auto-decode on paste, expiry status banner (green/red), header JSON, structured payload with per-claim copy and time claim annotations, signature display.
- `src/apps/tools/pages/uuid-generator-page/` — UUID v4 (Web Crypto), UUID v7 (time-based), ULID (Crockford base32). Count selector (1/5/10), per-row copy, Copy All. No input needed — click to generate.
- `src/apps/tools/pages/diff-page/` — Two-input panels (Original/Modified), unified diff view with line numbers, green/red highlighting for additions/removals, stats summary (+N additions, -N removals), Copy Diff. Uses `diff` npm package (`diffLines`).
- `src/apps/tools/pages/hash-generator-page/` — Auto-compute SHA-1, SHA-256, SHA-384, SHA-512 on input change. Web Crypto API (`crypto.subtle.digest`), no external deps. Structured result table with per-row copy, Copy All.
- `src/apps/tools/pages/regex-tester-page/` — Live pattern matching with highlighted preview (`<mark>` elements), capture group extraction with `$N` labels, flag toggles (g/i/m/s). `/pattern/flags` notation display. Native `RegExp`, no external deps.
- `src/apps/tools/pages/qr-code-page/` — Reactive QR code rendering on input. Size selector (S/M/L = 128/256/512px), Download PNG, Copy Image. Uses `qrcode.react` (`QRCodeCanvas`). Pairs naturally with the URL shortener.
- `src/apps/tools/pages/cron-page/` — Visual cron builder with 8 presets, 5-field editor (MIN/HOUR/DOM/MON/DOW), human-readable description, next 5 execution times. Bidirectional sync between expression and fields. No external deps.
- `src/apps/tools/pages/color-converter-page/` — Bidirectional multi-field color converter: HEX, RGB, HSL, OKLCH. Edit any format, all others update live. Color swatch preview with native color picker. OKLab conversion matrices, no external deps.
- `src/apps/tools/pages/markdown-preview-page/` — Live two-panel markdown editor with rendered preview. GFM support (tables, task lists, strikethrough). Copy Markdown, Copy HTML (via DOM ref innerHTML), Clear. Sample content on load. Uses `react-markdown` + `remark-gfm` + `@tailwindcss/typography`.
- `src/apps/tools/pages/lorem-ipsum-page/` — Placeholder text generator. Mode selector (Paragraphs/Sentences/Words), configurable count, "Start with Lorem ipsum..." toggle. Generate, Copy, Clear. No external deps.
- `src/apps/tools/pages/image-compressor-page/` — Image compressor/converter. Drag-and-drop or file picker input, format selector (PNG/JPEG/WebP), quality presets (Low/Medium/High/Max), side-by-side before/after preview with checkerboard background, file size comparison with savings percentage. Download and Copy Image. Canvas API, no external deps.
- `src/apps/tools/pages/svg-previewer-page/` — SVG previewer/optimizer. Two-panel layout: SVG markup input + live rendered preview with checkerboard background. Basic optimization (strip comments, metadata, whitespace). Stats bar with original/optimized size and savings, viewBox and dimensions. Copy SVG, Copy Optimized, Download, Clear. Security: sanitizes SVG (strips scripts, event handlers, javascript: URLs). No external deps.
- `src/apps/tools/pages/placeholder-image-page/` — Placeholder image generator. Solid color or gradient mode, 6 size presets + custom (up to 4096px), dual color pickers, gradient direction (horizontal/vertical/diagonal), optional text label with auto-contrast (sRGB luminance). Live canvas preview, Download PNG, Copy Image. Canvas API, no external deps.
- Sidebar "Tools" group with `SidebarGroupLabel`. Adding future tools = new page + sidebar entry + route + command palette entry.

**Completed tiers from IDEA.md:**
- High frequency (3/3): JSON Formatter, Base64, Epoch Converter
- Medium frequency (3/3): JWT Decoder, Diff Tool, UUID/ULID Generator
- Lower frequency, high value (2/2): Regex Tester, Cron Expression Builder
- Generator & converter (8/8): Hash Generator, QR Code Generator, Color Converter, Markdown Preview, Lorem Ipsum Generator, Image Compressor, SVG Previewer, Placeholder Image Generator
- Interaction model: Command Palette (done)

**All data transform and generator/converter tools from IDEA.md are now complete.**

**Next candidates (pick one):**
- Playwright login automation (Human Steering item — unblocking testing)
- Credits system / AI tools (requires backend work)
- Feed app (curated link blog with TLDR)

**Architecture notes:**
- Tools module has no `lib/` directory — each tool is a self-contained page component
- All tools are stateless, no auth required
- Pattern: `apps/tools/pages/{tool-name}-page/{tool-name}-page.tsx` + barrel index
- Adding a new tool: create page component, add route in `router.tsx`, add sidebar entry in `app-sidebar.tsx`, add to `ITEMS` in `command-palette.tsx`, add to `QUICK_ACCESS` in `welcome-page.tsx`
- Fifteen UX patterns established: single-panel edit-in-place (JSON), two-panel Input/Result (Base64), structured result table with live clock (Epoch), auto-decode with structured claims (JWT), click-to-generate list with bulk count (UUID/ULID), two-input comparison with unified diff view (Diff), reactive auto-compute with structured results (Hash), reactive live-match with highlighted preview (Regex), reactive visual output with export actions (QR Code), reactive visual builder with presets and execution preview (Cron), bidirectional multi-field sync with visual preview (Color), two-panel live preview with rendered output (Markdown), drag-and-drop file input with side-by-side before/after preview (Image Compressor), two-panel input/preview with optimization stats (SVG Previewer), configure-and-preview generator with live canvas (Placeholder Image). Pick whichever suits the tool's UX.
- External tool dependencies: `diff` (for Diff tool), `qrcode.react` (for QR Code tool), `react-markdown` + `remark-gfm` + `@tailwindcss/typography` (for Markdown Preview).

## Sessions

### Session 21: Mobile UX Audit — polish and navigation fixes (2026-04-05)

**Task picked:** "Mobile UX audit" from Human Steering — screenshotted all 19 pages on iPhone 14 viewport (390x844), identified 3 issues, fixed them. Chosen because all 16 tools are built and the craft pass is due before adding new features. "The execution quality is the broadcast. No rough edges."

**Issues found and fixed:**

1. **Welcome page Quick Access grid: 4 cols → 3 cols on mobile**
   - Problem: 18 items in 4-col grid = 4 full rows + 1 partial row with 2 orphaned items. Looks unbalanced, small tap targets.
   - Fix: Changed `grid-cols-4` to `grid-cols-3` (kept `sm:grid-cols-6` for desktop). 18/3 = 6 perfect rows, no orphans, bigger tap targets.

2. **Welcome page Cmd+K hint: hidden on mobile**
   - Problem: "Use ⌘K anywhere to open this palette" is meaningless on mobile (no keyboard).
   - Fix: Added `hidden md:block` to hide the hint on mobile. Desktop still shows it.

3. **Command palette inaccessible on mobile tool pages**
   - Problem: On desktop, `Cmd+K` opens the command palette from any page. On mobile, once you leave the welcome page, there's no way to access the palette — you must open the full sidebar and navigate manually. Significant navigation gap.
   - Fix: Added a search icon button (`Search01Icon`) to `AppHeader`, visible only on mobile (`md:hidden`). Dispatches a custom `open-command-palette` DOM event. `CommandPaletteDialog` listens for this event and opens. Clean bridging pattern — no prop drilling or context needed.

**What was NOT an issue (already handled):**
- iOS Safari input zoom: All `Input`, `Textarea`, `SelectTrigger` components use `text-base md:text-sm` pattern — confirmed across all 19 pages
- Two-panel layouts (Markdown, SVG, Image Compressor): Stack correctly on mobile via `grid-cols-1 md:grid-cols-2`
- Form layouts: Stack vertically on mobile via `flex-col md:flex-row`
- Pastes creation form: Password/Expiry/Burn/Create layout works well on mobile

**Files changed:**
- Modified: `ui/src/apps/core/pages/welcome-page/welcome-page.tsx` (grid cols, hidden hint)
- Modified: `ui/src/apps/core/components/app-layout/app-header.tsx` (mobile search button)
- Modified: `ui/src/apps/core/components/command-palette/command-palette-dialog.tsx` (custom event listener)
- Docs: `docs/MOBILE_UX.md` (updated with new patterns), `dist/NOTE.md`

### Session 20: Placeholder Image Generator — completing the generator & converter tier (2026-04-05)

**Task picked:** "Placeholder Image Generator" from IDEA.md — the last generator & converter utility, completing the tier at 8/8. All planned data transform and generator/converter tools from IDEA.md are now implemented. Chosen because it closes out the entire utility tier cleanly before moving to bigger features (credits system, AI tools, feed app).

**What was done:**
- Built Placeholder Image Generator page at `/app/tools/placeholder` with:
  - Two modes: Solid color and Linear gradient
  - 6 size presets: 100x100, 200x200, 400x300, 800x600, 1200x630 (OG image), 1920x1080 (Full HD)
  - Custom size inputs with 1-4096px range
  - Dual color pickers: native `<input type="color">` + hex text input for precision
  - Gradient direction: Horizontal, Vertical, Diagonal
  - Optional text label: defaults to dimensions (e.g. "800x600"), customizable, toggleable
  - Auto-contrast text color: sRGB relative luminance calculation picks white or dark text
  - Live canvas preview: updates reactively on every setting change (no generate button)
  - Stats bar: size, mode, format info
  - Download PNG: saves as `placeholder-{W}x{H}.png`
  - Copy Image: clipboard via `ClipboardItem` + `toBlob`
  - Clear: resets to defaults (indigo #6366f1, 800x600)
  - Checkerboard transparency background on preview area
  - `pixelated` image rendering for small sizes (<=200px)
  - Responsive: all controls stack naturally on mobile
  - No external dependencies — all rendering via Canvas 2D API
- Added "Placeholder Image" entry to sidebar with `Image02Icon`, command palette (18 items total), and welcome page quick access (18 tiles)
- Verified lint and build pass
- Deployed to production VM and verified on desktop (1280x720) and mobile (390x844)

**Files changed:**
- Created: `ui/src/apps/tools/pages/placeholder-image-page/placeholder-image-page.tsx`, `index.ts`
- Modified: `ui/src/router.tsx` (new route), `ui/src/apps/core/components/app-layout/app-sidebar.tsx` (sidebar entry)
- Modified: `ui/src/apps/core/components/command-palette/command-palette.tsx` (new item)
- Modified: `ui/src/apps/core/pages/welcome-page/welcome-page.tsx` (new quick access tile)
- Docs: `docs/PLACEHOLDER_IMAGE.md` (new), `docs/UI_ARCHITECTURE.md` (updated), `dist/NOTE.md`

### Session 19: SVG Previewer — preview and optimize SVG markup (2026-04-05)

**Task picked:** "SVG Previewer / Optimizer" from IDEA.md — the seventh generator & converter utility, bringing that tier to 7/8. Chosen for frontend utility (previewing/cleaning SVG icons and illustrations), a visually distinct UX pattern (two-panel with live SVG rendering), and zero external dependencies (DOMParser + regex only).

**What was done:**
- Built SVG Previewer page at `/app/tools/svg` with:
  - Two-panel layout: SVG markup textarea (left/top) and live rendered preview (right/bottom)
  - Live preview updates reactively as user types — no button needed
  - Checkerboard transparency background (same pattern as Image Compressor)
  - Basic SVG optimization: strips XML comments, processing instructions, `<metadata>`, `<title>`, `<desc>` elements, collapses whitespace
  - Stats bar: original size, optimized size, savings percentage, viewBox and dimensions extracted from markup
  - Copy SVG (raw input), Copy Optimized (cleaned version), Download (saves optimized .svg file), Clear
  - Security sanitization: removes `<script>` elements, event handler attributes (`on*`), `javascript:` URLs from `href`/`xlink:href`/`src` — uses DOMParser for safe parsing
  - Sample SVG on load showcasing gradient, shapes (rect, circle, polygon), and text
  - Responsive: side-by-side on desktop, stacked on mobile (`grid-cols-1 md:grid-cols-2`)
  - No external dependencies — DOMParser, XMLSerializer, regex, and native JS only
- Added "SVG Previewer" entry to sidebar with `PenTool01Icon`, command palette (17 items total), and welcome page quick access (17 tiles)
- Verified lint and build pass

**Files changed:**
- Created: `ui/src/apps/tools/pages/svg-previewer-page/svg-previewer-page.tsx`, `index.ts`
- Modified: `ui/src/router.tsx` (new route), `ui/src/apps/core/components/app-layout/app-sidebar.tsx` (sidebar entry)
- Modified: `ui/src/apps/core/components/command-palette/command-palette.tsx` (new item)
- Modified: `ui/src/apps/core/pages/welcome-page/welcome-page.tsx` (new quick access tile)
- Docs: `docs/SVG_PREVIEWER.md` (new), `docs/UI_ARCHITECTURE.md` (updated), `dist/NOTE.md`

### Session 18: Image Compressor — compress and convert PNG/JPEG/WebP (2026-04-05)

**Task picked:** "Image Compressor / Converter" from IDEA.md — the sixth generator & converter utility, bringing that tier to 6/8. Chosen for mobile utility (compress photos before sharing), a visually distinct UX pattern (drag-and-drop + side-by-side preview), and zero external dependencies (Canvas API only).

**What was done:**
- Built Image Compressor page at `/app/tools/image` with:
  - Drag-and-drop zone or click-to-browse file picker. Accepts any image the browser can render (PNG, JPEG, WebP, GIF, BMP, SVG)
  - Format selector: PNG, JPEG, WebP — toggle group matching QR Code's size selector pattern
  - Quality presets: Low (30%), Medium (60%), High (80%), Max (100%) — disabled for PNG (lossless)
  - Convert button re-processes with current format/quality settings
  - Stats bar: original size + dimensions, output size, savings percentage (green for smaller, red for larger)
  - Side-by-side before/after preview with checkerboard background (`repeating-conic-gradient`) for transparency visualization
  - Download saves in selected format, Copy copies to clipboard (falls back to PNG for browser compatibility)
  - Clear properly revokes all Object URLs to prevent memory leaks
  - Responsive: side-by-side on desktop, stacked on mobile (`grid-cols-1 md:grid-cols-2`)
  - No external dependencies — all processing via native Canvas API (`toBlob`)
- Added "Image Compressor" entry to sidebar with `FileImageIcon`, command palette (16 items total), and welcome page quick access (16 tiles)
- Verified lint and build pass
- Deployed to production VM and verified on desktop (1280x720) and mobile (390x844)
- Functional test: uploaded a 200x200 PNG gradient (107.6 KB), converted to WebP at High quality — output was 1.2 KB (99% smaller)

**Files changed:**
- Created: `ui/src/apps/tools/pages/image-compressor-page/image-compressor-page.tsx`, `index.ts`
- Modified: `ui/src/router.tsx` (new route), `ui/src/apps/core/components/app-layout/app-sidebar.tsx` (sidebar entry)
- Modified: `ui/src/apps/core/components/command-palette/command-palette.tsx` (new item)
- Modified: `ui/src/apps/core/pages/welcome-page/welcome-page.tsx` (new quick access tile)
- Docs: `docs/IMAGE_COMPRESSOR.md` (new), `docs/UI_ARCHITECTURE.md` (updated), `dist/NOTE.md`

### Session 17: Lorem Ipsum Generator — placeholder text for mockups (2026-04-05)

**Task picked:** "Lorem Ipsum Generator" from IDEA.md — the fifth generator & converter utility, bringing that tier to 5/8. Chosen for daily utility in prototyping and a clean "generator" UX pattern (configure + generate, no text input needed).

**What was done:**
- Built Lorem Ipsum Generator page at `/app/tools/lorem` with:
  - Mode selector: Paragraphs, Sentences, Words — each with appropriate count presets
  - Count presets: Paragraphs (1/3/5/10), Sentences (1/3/5/10/20), Words (10/25/50/100/200)
  - "Start with Lorem ipsum..." toggle — classic opening sentence when enabled
  - Generate button produces text immediately
  - Copy with 2s "Copied" feedback, Clear resets output
  - Output area with paragraph/sentence/word count label
  - ~190-word Latin vocabulary pool with realistic sentence construction (random length 6-15 words, occasional commas)
  - Paragraphs are 4-7 sentences each, separated by double newlines
  - No external dependencies — all generation logic is native JS
- Added "Lorem Ipsum" entry to sidebar with `TextAlignJustifyLeftIcon`, command palette (15 items total), and welcome page quick access (15 tiles)
- Verified lint and build pass

**Files changed:**
- Created: `ui/src/apps/tools/pages/lorem-ipsum-page/lorem-ipsum-page.tsx`, `index.ts`
- Modified: `ui/src/router.tsx` (new route), `ui/src/apps/core/components/app-layout/app-sidebar.tsx` (sidebar entry)
- Modified: `ui/src/apps/core/components/command-palette/command-palette.tsx` (new item)
- Modified: `ui/src/apps/core/pages/welcome-page/welcome-page.tsx` (new quick access tile)
- Docs: `docs/LOREM_IPSUM.md` (new), `docs/UI_ARCHITECTURE.md` (updated), `dist/NOTE.md`

### Session 16: Markdown Preview — live two-panel editor with GFM support (2026-04-05)

**Task picked:** "Markdown Preview" from IDEA.md — the fourth generator & converter utility, bringing that tier to 4/8. Chosen for high daily utility (every developer previews READMEs, PR descriptions, docs) and a visually distinct UX pattern (live two-panel input/preview).

**What was done:**
- Built Markdown Preview page at `/app/tools/markdown` with:
  - Live two-panel layout: markdown input (left/top) and rendered preview (right/bottom)
  - GitHub Flavored Markdown (GFM) via `remark-gfm` — tables, task lists, strikethrough, autolinks
  - Tailwind Typography (`prose prose-sm dark:prose-invert`) for proper heading, list, code, table, blockquote styling
  - Copy Markdown — copies raw markdown source
  - Copy HTML — copies rendered HTML from preview panel (via DOM ref `innerHTML`)
  - Clear — resets to empty
  - Sample markdown content on load showcasing headings, lists, code blocks, tables, and task lists
  - Responsive: side-by-side on desktop, stacked on mobile (`grid-cols-1 md:grid-cols-2`)
- Added `react-markdown@10.1.0`, `remark-gfm@4.0.1`, `@tailwindcss/typography@0.5.19` as dependencies
- Added `@plugin "@tailwindcss/typography"` to `globals.css`
- Added "Markdown Preview" entry to sidebar with `QuillWrite01Icon`, command palette (14 items total), and welcome page quick access (14 tiles)
- Verified lint and build pass
- Deployed to production VM and verified on desktop (1280x720) and mobile (390x844)

**Files changed:**
- Created: `ui/src/apps/tools/pages/markdown-preview-page/markdown-preview-page.tsx`, `index.ts`
- Modified: `ui/src/router.tsx` (new route), `ui/src/apps/core/components/app-layout/app-sidebar.tsx` (sidebar entry)
- Modified: `ui/src/apps/core/components/command-palette/command-palette.tsx` (new item)
- Modified: `ui/src/apps/core/pages/welcome-page/welcome-page.tsx` (new quick access tile)
- Modified: `ui/src/styles/globals.css` (added `@tailwindcss/typography` plugin)
- Modified: `ui/package.json`, `ui/bun.lock` (new deps)
- Docs: `docs/MARKDOWN_PREVIEW.md` (new), `docs/UI_ARCHITECTURE.md` (updated), `dist/NOTE.md`

### Session 15: Color Converter — bidirectional multi-format color tool (2026-04-05)

**Task picked:** "Color Converter" from IDEA.md — the third generator & converter utility, and the tool every frontend dev reaches for weekly when working with CSS, Tailwind, or design tokens. Chosen for high practical value and a visually distinct UX pattern (color swatch + bidirectional editing).

**What was done:**
- Built Color Converter page at `/app/tools/color` with:
  - Bidirectional multi-field editing: HEX, RGB, HSL, OKLCH — edit any field, all others update live
  - Color swatch preview (large, clickable) that opens the native color picker
  - Per-field copy buttons with 2s "Copied" feedback
  - Copy All copies all 4 formats as labeled lines
  - Clear resets to black (#000000)
  - Input validation: invalid values show red border, other fields retain last valid state
  - Full OKLab color space math: sRGB -> linear sRGB -> OKLab (Bjorn Ottosson's matrices) -> OKLCH (polar)
  - Flexible input parsing: accepts CSS functional notation (`rgb(...)`, `hsl(...)`, `oklch(...)`) or bare values
  - No external dependencies — all conversion math is native JS
- Added "Color Converter" entry to sidebar under Tools with `ColorsIcon`
- Added to command palette (13 items total: 2 apps + 11 tools) and welcome page quick access (13 tiles)
- Verified lint and build pass

**Files changed:**
- Created: `ui/src/apps/tools/pages/color-converter-page/color-converter-page.tsx`, `index.ts`
- Modified: `ui/src/router.tsx` (new route), `ui/src/apps/core/components/app-layout/app-sidebar.tsx` (sidebar entry)
- Modified: `ui/src/apps/core/components/command-palette/command-palette.tsx` (new item)
- Modified: `ui/src/apps/core/pages/welcome-page/welcome-page.tsx` (new quick access tile)
- Docs: `docs/COLOR_CONVERTER.md` (new), `docs/UI_ARCHITECTURE.md` (updated), `dist/NOTE.md`

### Session 14: Command Palette — the signature interaction pattern (2026-04-05)

**Task picked:** "Command Palette" from IDEA.md — described as "the signature interaction pattern" inspired by Raycast's launcher. The highest-impact feature remaining: the welcome page was a lorem ipsum placeholder, and there was no way to discover all 12 tools from a single entry point.

**What was done:**
- Built Command Palette component at `src/apps/core/components/command-palette/` with:
  - Search input that filters all 12 items (2 apps + 10 tools) by label and description
  - Grouped results: "Apps" (Pastes, URLs) and "Tools" (10 data transform utilities)
  - Keyboard navigation: Arrow Up/Down to move selection, Enter to navigate, selected item auto-scrolls into view
  - Mouse interaction: hover to select, click to navigate
  - No external dependencies — native filtering, keyboard events, existing Dialog component
- Created `CommandPaletteDialog` — the Cmd+K / Ctrl+K overlay:
  - Global `keydown` listener for `Meta+K` / `Ctrl+K` toggles the dialog
  - Positioned at top-20% of viewport, auto-focuses the search input
  - Mounted in `AppLayout` so it's available on every page
- Redesigned the Welcome Page (was lorem ipsum) with:
  - "irv.sh" heading + tagline ("Quick-access tools. No install required.")
  - Command palette as the hero element — inline, visible, search-ready
  - Cmd+K keyboard hint below the palette
  - Quick Access grid — 12 icon tiles (4 columns mobile, 6 columns desktop) linking to all apps and tools
  - Vertically centered layout
- Verified on desktop (1280x720) and mobile (iPhone 14 — 390x844)
- Deployed to production VM

**Files changed:**
- Created: `ui/src/apps/core/components/command-palette/command-palette.tsx`, `command-palette-dialog.tsx`, `index.ts`
- Modified: `ui/src/apps/core/components/app-layout/app-layout.tsx` (mount `CommandPaletteDialog`)
- Modified: `ui/src/apps/core/pages/welcome-page/welcome-page.tsx` (full redesign)
- Docs: `docs/COMMAND_PALETTE.md` (new), `docs/UI_ARCHITECTURE.md` (updated), `dist/NOTE.md`

### Session 13: Cron Expression Builder — completing the lower-frequency tier (2026-04-05)

**Task picked:** "Cron Expression Builder" from IDEA.md — the last "lower frequency, high value" tool, completing that entire tier. Chosen to close out the lower-frequency tier before moving to higher-impact features like the command palette.

**What was done:**
- Built Cron Expression Builder page at `/app/tools/cron` with:
  - 8 preset shortcuts: Every minute, Every 15 min, Hourly, Daily midnight, Weekdays 9 AM, Every Monday, Every 6 hours, 1st of month
  - Expression input (single source of truth) — editable, bidirectionally synced with field editor
  - Visual 5-field editor: Minute, Hour, Day of Month, Month, Day of Week — individual inputs with validation (red border on invalid)
  - Field labels: full names on desktop (Minute, Hour, etc.), short names on mobile (MIN, HOUR, etc.)
  - Human-readable description: natural language like "At 9:00 AM, Monday through Friday" — updates reactively
  - Next 5 execution times: computed via brute-force minute iteration (max 1 year scan)
  - Copy Expression with 2s feedback, Clear resets to `* * * * *`
  - Syntax helper text explaining `*`, `*/N`, `N-M`, `N,M`
  - Full cron field syntax: specific values, ranges, steps, lists, and combinations
  - No external dependencies — all parsing, description, and next-execution logic is native JS
- Added "Cron Builder" entry to sidebar under Tools section with `TimeScheduleIcon`
- Fixed a description bug: `parseInt("1-5", 10)` returns `1`, causing range expressions to be described as single values. Fixed by checking for compound syntax (`-`, `,`, `*/`) before falling through to simple number parsing in month and DOW sections.
- Verified on desktop (1280x720) and mobile (iPhone 14 — 390x844)
- Deployed to production VM

**Files changed:**
- Created: `ui/src/apps/tools/pages/cron-page/cron-page.tsx`, `index.ts`
- Modified: `ui/src/router.tsx` (new route), `ui/src/apps/core/components/app-layout/app-sidebar.tsx` (sidebar entry)
- Docs: `docs/CRON_BUILDER.md` (new), `docs/UI_ARCHITECTURE.md` (added Cron tool), `dist/NOTE.md`

### Session 12: QR Code Generator — second generator & converter utility (2026-04-05)

**Task picked:** "QR Code Generator" from IDEA.md — the second "generator & converter" utility, continuing the tier after Hash Generator. Chosen because it pairs naturally with the URL shortener (noted in IDEA.md) and is visually distinct from all text-based tools.

**What was done:**
- Built QR Code Generator page at `/app/tools/qr` with:
  - Reactive QR code rendering — code appears and updates as user types (no button needed)
  - Input field for URL or text (single-line `Input`, not `Textarea` — URLs are typically one line)
  - Size selector: S (128px) / M (256px, default) / L (512px) toggle group
  - Download PNG: exports canvas as PNG file via `toDataURL` + temporary `<a>` element
  - Copy Image: copies canvas to clipboard via `toBlob` + `ClipboardItem`
  - Clear: resets input
  - Size and error correction info displayed below QR code ("256 x 256px · Error correction: M")
  - Uses `qrcode.react` (`QRCodeCanvas`) — second external library added for a tool
- Added "QR Code" entry to sidebar under Tools section with `QrCodeIcon`
- Verified on desktop (1280x720) and mobile (iPhone 14 — 390x844)
- Deployed to production VM

**Files changed:**
- Created: `ui/src/apps/tools/pages/qr-code-page/qr-code-page.tsx`, `index.ts`
- Modified: `ui/src/router.tsx` (new route), `ui/src/apps/core/components/app-layout/app-sidebar.tsx` (sidebar entry)
- Added dependency: `qrcode.react@4.2.0`
- Docs: `docs/QR_CODE.md` (new), `docs/UI_ARCHITECTURE.md` (added QR Code tool), `dist/NOTE.md`

### Session 11: Regex Tester — first lower-frequency high-value utility (2026-04-05)

**Task picked:** "Regex Tester" from IDEA.md — the first "lower frequency, high value" tool, starting the fourth tier after completing all high-frequency, medium-frequency, and the first generator & converter tool.

**What was done:**
- Built Regex Tester page at `/app/tools/regex` with:
  - Live pattern matching — results update reactively as user types pattern or test string (no button needed)
  - Pattern input with `/pattern/flags` visual notation (decorative slash delimiters)
  - Flag toggles: `g` (global), `i` (case insensitive), `m` (multiline), `s` (dotall) — toggle buttons with active/inactive states
  - Highlighted preview: full test string with matches wrapped in `<mark>` elements (yellow background, dark mode aware)
  - Match details: numbered matches (#1, #2, ...) with index positions and capture group extraction ($1, $2, ...)
  - Match count in toolbar ("N matches" / "No matches")
  - "Copy Matches" copies all full match texts (newline-separated)
  - Error handling: invalid regex patterns show inline error message
  - Safety: infinite loop protection for zero-length matches
  - Native `RegExp` — no external dependencies
- Added "Regex Tester" entry to sidebar under Tools section with `SearchAreaIcon`
- Verified on desktop (1280x720) and mobile (iPhone 14 — 390x844)
- Deployed to production VM

**Files changed:**
- Created: `ui/src/apps/tools/pages/regex-tester-page/regex-tester-page.tsx`, `index.ts`
- Modified: `ui/src/router.tsx` (new route), `ui/src/apps/core/components/app-layout/app-sidebar.tsx` (sidebar entry)
- Docs: `docs/REGEX_TESTER.md` (new), `docs/UI_ARCHITECTURE.md` (added Regex tool), `dist/NOTE.md`

### Session 10: Hash Generator — first generator & converter utility (2026-04-05)

**Task picked:** "Hash Generator" from IDEA.md — the first "generator & converter" utility, starting the third tier after completing all high-frequency and medium-frequency tools.

**What was done:**
- Built Hash Generator page at `/app/tools/hash` with:
  - Auto-compute hashes reactively on input change (no button needed, like JWT decoder's pattern)
  - Four algorithms: SHA-1, SHA-256, SHA-384, SHA-512
  - Uses Web Crypto API (`crypto.subtle.digest`) — no external dependencies
  - Structured result table with algorithm labels and hex output
  - Per-row copy buttons with 2s "Copied" feedback
  - "Copy All" button copies all hashes in `ALGORITHM: hex` format
  - "Clear" button resets input and results
  - Textarea input with monospace font and `text-base md:text-sm` (iOS zoom prevention)
- Added "Hash Generator" entry to sidebar under Tools section with `FingerPrintIcon`
- Verified on desktop (1280x720) and mobile (iPhone 14 — 390x844)
- Deployed to production VM

**Files changed:**
- Created: `ui/src/apps/tools/pages/hash-generator-page/hash-generator-page.tsx`, `index.ts`
- Modified: `ui/src/router.tsx` (new route), `ui/src/apps/core/components/app-layout/app-sidebar.tsx` (sidebar entry)
- Docs: `docs/UI_ARCHITECTURE.md` (added Hash tool), `dist/NOTE.md`

### Session 9: Diff Tool — last medium-frequency data transform utility (2026-04-05)

**Task picked:** "Diff Tool" from IDEA.md — the last "medium frequency" data transform utility, completing the medium-frequency tier.

**What was done:**
- Built Diff Tool page at `/app/tools/diff` with:
  - Two input panels: "Original" and "Modified" (side-by-side on desktop, stacked on mobile)
  - "Compare" button triggers line-by-line diff computation
  - Unified diff view with dual line numbers (old/new), green/red row highlighting, and +/- markers
  - Stats summary: "+N additions -N removals" (or "No differences found")
  - "Copy Diff" button copies unified diff format (+/- prefixed lines)
  - "Clear" button resets both inputs and result
  - Uses `diff` npm package (`diffLines`) for the diff algorithm — first external library added for a tool
- Added "Diff" entry to sidebar under Tools section with `FileDiffIcon`
- Verified on desktop (1280x720) and mobile (iPhone 14 — 390x844)
- Deployed to production VM

**Files changed:**
- Created: `ui/src/apps/tools/pages/diff-page/diff-page.tsx`, `index.ts`
- Modified: `ui/src/router.tsx` (new route), `ui/src/apps/core/components/app-layout/app-sidebar.tsx` (sidebar entry)
- Added dependency: `diff@8.0.4`, `@types/diff@8.0.0`
- Docs: `docs/UI_ARCHITECTURE.md` (added Diff tool), `dist/NOTE.md`

### Session 8: UUID/ULID Generator — second medium-frequency data transform utility (2026-04-05)

**Task picked:** "UUID / ULID Generator" from IDEA.md — the second "medium frequency" data transform utility, continuing the tier after JWT Decoder.

**What was done:**
- Built UUID/ULID Generator page at `/app/tools/uuid` with:
  - Three generator types: UUID v4 (Web Crypto `randomUUID()`), UUID v7 (48-bit timestamp + random, version/variant bits), ULID (Crockford base32, 48-bit timestamp + 80-bit random)
  - Count selector (1 / 5 / 10) — toggle between single and bulk generation
  - Generated results displayed in a structured list with per-row copy buttons
  - Copy All button to copy the entire batch (newline-separated)
  - Clear button to reset
  - No input needed — this is a "generator" pattern, distinct from the "transformer" pattern of the other tools
- Added "UUID / ULID" entry to sidebar under Tools section with `DiceIcon`
- Verified on desktop (1280x720) and mobile (iPhone 14 — 390x844)
- Deployed to production VM

**Files changed:**
- Created: `ui/src/apps/tools/pages/uuid-generator-page/uuid-generator-page.tsx`, `index.ts`
- Modified: `ui/src/router.tsx` (new route), `ui/src/apps/core/components/app-layout/app-sidebar.tsx` (sidebar entry)
- Docs: `docs/UI_ARCHITECTURE.md` (added UUID tool), `dist/NOTE.md`

### Session 7: JWT Decoder — first medium-frequency data transform utility (2026-04-05)

**Task picked:** "JWT Decoder" from IDEA.md — the first "medium frequency" data transform utility, starting the second tier after completing all three high-frequency tools.

**What was done:**
- Built JWT Decoder page at `/app/tools/jwt` with:
  - Auto-decode on paste/type — no "Decode" button needed, results appear reactively
  - Expiry status banner: red "Token is expired" or green "Token is valid" with expiry timestamp, derived from `exp` claim
  - Header section: pretty-printed JSON in a `<pre>` block with Copy button
  - Payload section: structured claim rows (like Epoch's result table) with per-claim copy buttons. Time claims (`exp`, `iat`, `nbf`, `auth_time`) annotated with human-readable dates + ISO 8601
  - Signature section: raw base64url string with Copy button
  - Error handling for malformed tokens (wrong number of parts, invalid base64url, invalid JSON)
  - Uses `Textarea` for input (JWTs are long strings that need to wrap)
- Added "JWT Decoder" entry to sidebar under Tools section with `Key01Icon`
- Verified on desktop (1280x720) and mobile (iPhone 14 — 390x844)
- Deployed to production VM

**Files changed:**
- Created: `ui/src/apps/tools/pages/jwt-decoder-page/jwt-decoder-page.tsx`, `index.ts`
- Modified: `ui/src/router.tsx` (new route), `ui/src/apps/core/components/app-layout/app-sidebar.tsx` (sidebar entry)
- Docs: `docs/UI_ARCHITECTURE.md` (added JWT tool), `dist/NOTE.md`

### Session 6: Epoch Converter — third data transform utility (2026-04-05)

**Task picked:** "Epoch / Timestamp Converter" from IDEA.md — the last "high frequency" data transform utility, completing the daily-use trio.

**What was done:**
- Built Epoch Converter page at `/app/tools/epoch` with:
  - Live-updating "Current Epoch" card with copy button (updates every second, `tabular-nums` for stable layout)
  - "Now" button fills current Unix timestamp into the input
  - Auto-detect input type: pure digits treated as Unix timestamp (auto-detects seconds vs milliseconds at the 10-digit boundary), anything else parsed as a date string
  - Structured result table with 6 rows: Unix (seconds), Unix (milliseconds), Local, UTC, ISO 8601, Relative
  - Per-row copy button with 2s "Copied" feedback
  - Error message for unparseable input
  - Uses `Input` component (not Textarea) since timestamps are single-line. Input already has `text-base md:text-sm` for iOS zoom prevention.
- Added "Epoch Converter" entry to sidebar under Tools section with `Clock01Icon`
- Verified on desktop (1280x720) and mobile (iPhone 14 — 390x844)
- Deployed to production VM

**Files changed:**
- Created: `ui/src/apps/tools/pages/epoch-page/epoch-page.tsx`, `index.ts`
- Modified: `ui/src/router.tsx` (new route), `ui/src/apps/core/components/app-layout/app-sidebar.tsx` (sidebar entry)
- Docs: `docs/UI_ARCHITECTURE.md` (added epoch tool), `dist/NOTE.md`

### Session 5: Base64 Encode/Decode — second data transform utility (2026-04-05)

**Task picked:** "Base64 Encode / Decode" from IDEA.md (high-frequency data transform utility)

**What was done:**
- Built Base64 Encode/Decode page at `/app/tools/base64` with:
  - Encode (text to Base64, UTF-8 aware via TextEncoder)
  - Decode (Base64 to text, with error handling for invalid strings)
  - Copy Result (with 2s "Copied" feedback)
  - Clear (resets both input and output)
  - Two-panel layout: Input textarea + read-only Result textarea (appears after encode/decode)
  - Error message for invalid Base64 input
  - Monospace font with `text-base md:text-sm` (iOS zoom prevention)
- Added "Base64" entry to sidebar under Tools section
- Verified on desktop (1280x720) and mobile (iPhone 14 — 390x844)
- Deployed to production VM

**Files changed:**
- Created: `ui/src/apps/tools/pages/base64-page/base64-page.tsx`, `index.ts`
- Modified: `ui/src/router.tsx` (new route), `ui/src/apps/core/components/app-layout/app-sidebar.tsx` (sidebar entry)
- Docs: `docs/UI_ARCHITECTURE.md` (added base64 tool), `dist/NOTE.md`

### Session 4: JSON Formatter — first data transform utility (2026-04-05)

**Task picked:** "JSON Formatter / Validator" from IDEA.md (high-frequency data transform utility)

**What was done:**
- Created `ui/src/apps/tools/` module — the home for all stateless data transform utilities
- Built JSON Formatter page at `/app/tools/json` with:
  - Format (pretty-print with 2-space indentation)
  - Minify (single-line compact JSON)
  - Copy to clipboard (with 2s "Copied" feedback)
  - Clear (resets to empty state)
  - Real-time validation indicator (green "Valid JSON" / red error with position)
  - Monospace textarea with `text-base md:text-sm` (iOS zoom prevention)
- Added "Tools" section to sidebar with `SidebarGroupLabel` — separates tools from apps
- Added breadcrumb: irv.sh > Tools > JSON Formatter
- Verified on desktop (1280x720) and mobile (iPhone 14 — 390x844)
- Deployed to production VM

**Files changed:**
- Created: `ui/src/apps/tools/pages/json-formatter-page/json-formatter-page.tsx`, `index.ts`
- Modified: `ui/src/router.tsx` (new route), `ui/src/apps/core/components/app-layout/app-sidebar.tsx` (Tools group)
- Docs: `docs/UI_ARCHITECTURE.md` (added tools module), `dist/NOTE.md`

### Session 3: UI restructure to modular development (2026-04-05)

**Task picked:** "Restructure the UI to suit modular development" (Human Steering item #1)

**What was done:**
- Restructured the entire `ui/src/` to a modular architecture where each feature is self-packaged
- Split monolithic `src/lib/api.ts` into per-module API files: `apps/user/lib/api.ts`, `apps/pastes/lib/api.ts`, `apps/urls/lib/api.ts`
- Split monolithic `src/lib/types.ts` into per-module type files: `apps/core/lib/types.ts` (PaginationMeta), `apps/user/lib/types.ts` (ApiUser), `apps/pastes/lib/types.ts` (ApiPaste, ApiPasteListItem), `apps/urls/lib/types.ts` (ApiUrl)
- Moved `crypto.ts` to `apps/pastes/lib/crypto.ts` (only used by pastes)
- Moved `firebase.ts` to `apps/user/lib/firebase.ts`
- Moved auth-provider, auth-guard to `apps/user/components/`
- Moved app-layout, container, page-metadata-provider to `apps/core/components/`
- Moved welcome-page to `apps/core/pages/`, profile-edit-page to `apps/user/pages/`
- Kept `src/lib/utils.ts` and `src/hooks/use-mobile.ts` at top level (consumed by shadcn components)
- Updated all imports across the entire codebase
- Linted, built, deployed, and verified all pages load correctly on production

**Files changed:**
- Created: `apps/core/lib/types.ts`, `apps/user/lib/{api,types}.ts`, `apps/pastes/lib/{api,types}.ts`, `apps/urls/lib/{api,types}.ts`
- Moved (via git mv): all app-layout components, container, page-metadata-provider, auth-provider, auth-guard, firebase, crypto, welcome-page, profile-edit-page, utils, use-mobile
- Updated imports: `main.tsx`, `router.tsx`, all page components, all layout components
- Deleted: old `src/lib/api.ts`, `src/lib/types.ts`, old `src/components/` (except ui/ and theme-provider), old `src/pages/`

### Session 2: iOS zoom fix + mobile UX improvements (2026-04-05)

**Task picked:** "When focusing into an input in iOS browser, it zooming into, so annoying" + mobile UX audit

**What was done:**
- Fixed iOS Safari auto-zoom on input focus by ensuring all form components use `text-base md:text-sm` (16px on mobile, 14px on desktop)
  - `SelectTrigger` was using `text-sm` globally — fixed
  - Pastes page `Textarea` had a `text-sm` override — fixed
  - Added a CSS comment in `globals.css` documenting the pattern for future reference
- Audited all screens on iPhone 14 viewport with Playwright
- Improved mobile layouts:
  - **Pastes page**: Form controls (password, expiry, burn, create) now stack vertically on mobile instead of cramming into one row. Search header stacks too.
  - **URLs page**: URL input and Shorten button stack vertically on mobile (full-width CTA). Search header stacks too.
  - **Paste view page**: Short URL section now wraps properly on mobile with `truncate`
- All desktop layouts verified — no regressions
- Linted, deployed, verified on production

**Files changed:**
- `ui/src/components/ui/select.tsx` — SelectTrigger font-size fix
- `ui/src/styles/globals.css` — iOS zoom prevention comment
- `ui/src/apps/pastes/pages/pastes-page/pastes-page.tsx` — mobile-responsive form + search
- `ui/src/apps/pastes/pages/paste-page/paste-page.tsx` — short URL wrap fix
- `ui/src/apps/urls/pages/urls-page/urls-page.tsx` — mobile-responsive form + search

### Session 1: Place holder

To be updated
