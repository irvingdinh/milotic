# Command Palette

The signature interaction pattern of Milotic — inspired by Raycast's launcher.

## Architecture

One component, two mount points:

1. **Welcome page (inline)** — The command palette is the hero element at `/`. Visitors see it immediately and can search or click through to any app or tool.
2. **Every page (overlay)** — Press `Cmd+K` (Mac) or `Ctrl+K` (Windows/Linux) to open the same palette as a dialog overlay. Works from any page in the app.

## Components

### `command-palette.tsx`

The core list component. Contains:

- **Search input** — Filters all items by label, description, and keywords. Placeholder: "Search or type an action...". `text-base md:text-sm` for iOS zoom prevention.
- **Quick Actions** — First group in the palette. Three action-oriented items: "New Paste", "Shorten URL", "Ask AI". Each has `keywords` for action-verb search matching (e.g., typing "new", "create", "shorten" surfaces the right action). Uses distinct icons (`NoteAddIcon`, `LinkSquare02Icon`, `SparklesIcon`) to differentiate from the browse items in Apps/AI groups.
- **Grouped results** — Items grouped by "Quick Actions", "Apps", "AI", "My Commands", and "Tools". Empty groups are hidden. Group order is defined by `GROUP_ORDER` array.
- **Dynamic user commands** — When the user is authenticated, their custom AI commands are fetched via `fetchAiCommands()` (TanStack Query, 30s stale time) and merged into the palette as a "My Commands" group. Each command displays its custom emoji icon (or default ⚡) and navigates to `/app/ai/commands/:id`.
- **Keyboard navigation** — Arrow Up/Down to move selection, Enter to navigate. Selected item scrolls into view.
- **Mouse interaction** — Hover to select, click to navigate.
- **Props**: `onNavigate` (callback after navigation), `autoFocus` (for dialog mode), `className` (container styling).

### `command-palette-dialog.tsx`

The `Cmd+K` overlay wrapper. Uses the existing `Dialog` component from shadcn/Radix. Registers a global `keydown` listener for `Meta+K` / `Ctrl+K`.

## Adding a New Item

Add an entry to the `ITEMS` array in `command-palette.tsx`:

```ts
{
  icon: SomeIcon,       // from @hugeicons/core-free-icons
  label: "Tool Name",
  description: "Short description",
  path: "/app/tools/tool-name",
  group: "Tools",       // "Quick Actions" | "Apps" | "AI" | "Tools"
  keywords: ["optional", "search", "terms"],  // optional extra search terms
}
```

User-defined AI commands are added dynamically — no code change needed. They appear automatically in the "My Commands" group when the user is authenticated and has created commands.

Also add the item to the `QUICK_ACCESS` array in `welcome-page.tsx` for the grid below the palette.

## Design Decisions

- **No external dependencies** — Uses native filtering, keyboard events, and the existing Dialog component.
- **Flat item list** — Built-in items are defined as a static `ITEMS` array with a `group` field, then grouped for display. Simple to add new items.
- **Static + dynamic merge** — Built-in items are static. User's AI commands are fetched at runtime and merged via `useMemo`. The query only fires when `user` is truthy (`enabled: !!user`), so unauthenticated visitors see no extra requests.
- **Emoji icon support** — `CommandItem` supports both `icon` (Hugeicons component) and `emoji` (string). Rendering checks `emoji` first, falls back to `icon`. User commands use emoji; built-in items use Hugeicons.
- **Two mount points, one component** — The `CommandPalette` component is identical in both contexts. The dialog wrapper just adds the overlay and `autoFocus`.
- **Keyword search** — In addition to label and description matching, items can have a `keywords` array for action-verb matching. Typing "new" or "create" surfaces quick actions. Simple `includes()` — fast and predictable.
