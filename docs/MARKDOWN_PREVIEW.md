# Markdown Preview

Live two-panel markdown editor with rendered preview at `/app/tools/markdown`.

## Features

- **Live preview** — rendered output updates reactively as the user types or pastes markdown
- **GitHub Flavored Markdown (GFM)** — tables, task lists, strikethrough, autolinks via `remark-gfm`
- **Two-panel layout** — markdown input (left/top) and rendered preview (right/bottom), responsive via `grid-cols-1 md:grid-cols-2`
- **Copy Markdown** — copies raw markdown source to clipboard
- **Copy HTML** — copies the rendered HTML from the preview panel (via DOM ref `innerHTML`)
- **Clear** — resets input to empty
- **Sample content** — starts with a sample document showcasing headings, lists, code blocks, tables, and task lists

## UX Pattern

Two-panel live preview (input + rendered output). Similar to the Diff tool's two-panel layout but with one editable input and one read-only rendered output. The preview panel uses Tailwind Typography (`prose prose-sm dark:prose-invert`) for proper markdown element styling.

## Dependencies

- `react-markdown` — renders markdown to React elements (no `dangerouslySetInnerHTML`)
- `remark-gfm` — GFM extension plugin (tables, strikethrough, task lists)
- `@tailwindcss/typography` — Tailwind prose classes for markdown element styling

## Architecture

- Page component: `ui/src/apps/tools/pages/markdown-preview-page/markdown-preview-page.tsx`
- Route: `/app/tools/markdown` (lazy-loaded)
- No API calls — fully client-side, stateless
- Sidebar icon: `QuillWrite01Icon` from `@hugeicons/core-free-icons`
