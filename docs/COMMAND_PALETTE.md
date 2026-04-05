# Command Palette

The signature interaction pattern of Milotic — inspired by Raycast's launcher.

## Architecture

One component, two mount points:

1. **Welcome page (inline)** — The command palette is the hero element at `/`. Visitors see it immediately and can search or click through to any app or tool.
2. **Every page (overlay)** — Press `Cmd+K` (Mac) or `Ctrl+K` (Windows/Linux) to open the same palette as a dialog overlay. Works from any page in the app.

## Components

### `command-palette.tsx`

The core list component. Contains:

- **Search input** — Filters all items by label and description. `text-base md:text-sm` for iOS zoom prevention.
- **Grouped results** — Items grouped by "Apps" (Pastes, URLs) and "Tools" (10 data transform utilities). Empty groups are hidden.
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
  group: "Tools",       // or "Apps"
}
```

Also add the item to the `QUICK_ACCESS` array in `welcome-page.tsx` for the grid below the palette.

## Design Decisions

- **No external dependencies** — Uses native filtering, keyboard events, and the existing Dialog component.
- **Flat item list** — Items are defined as a single array with a `group` field, then grouped for display. Simple to add new items.
- **Two mount points, one component** — The `CommandPalette` component is identical in both contexts. The dialog wrapper just adds the overlay and `autoFocus`.
- **No fuzzy search** — Simple `includes()` matching on label and description. Fast and predictable.
