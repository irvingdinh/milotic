# Dark Mode

## Overview

Theme switching support with three modes: Light, Dark, and System (follows OS preference). Preference is persisted to `localStorage` under the key `vite-ui-theme`.

## Architecture

### CSS Variables

All colors are defined as CSS custom properties in `ui/src/styles/globals.css`:

- `:root` block defines light theme values (oklch color space)
- `.dark` block overrides all variables for dark theme
- `@custom-variant dark (&:is(.dark *))` enables Tailwind's class-based dark mode

Every UI component uses semantic tokens (`bg-background`, `text-foreground`, `bg-muted`, `border-border`, etc.) — no hardcoded colors. This means dark mode works automatically across all 16 tools, 5 AI pages, 3 apps, welcome page, profile, and command palette.

### ThemeProvider

`ui/src/components/theme-provider.tsx` — React context provider wrapping the entire app in `main.tsx`.

- Stores current theme in state: `"light" | "dark" | "system"`
- Reads initial value from `localStorage`, defaults to `"system"`
- Applies theme by adding/removing `light`/`dark` class on `<html>` element
- When set to `"system"`, listens to `prefers-color-scheme` media query changes
- Exports `useTheme()` hook for components to read/set the theme

### Toggle UI

Two access points:

1. **Header button** (`ui/src/components/theme-toggle.tsx`) — visible on all pages, both desktop and mobile. Dropdown menu with Light/Dark/System options. Icon changes to reflect current theme (sun for light, moon for dark, monitor for system).

2. **User dropdown submenu** (`app-sidebar-footer-authenticated.tsx`) — "Theme" submenu in the authenticated user's dropdown menu. Same three options.

## Icons

Uses HugeIcons: `Sun02Icon` (light), `Moon02Icon` (dark), `ComputerIcon` (system).

## Persistence

Theme choice is saved to `localStorage` key `vite-ui-theme`. Persists across sessions and page reloads.
