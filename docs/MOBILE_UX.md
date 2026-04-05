# Mobile UX Conventions

## iOS Safari Input Zoom Prevention

iOS Safari automatically zooms in when a user focuses an input element with `font-size < 16px`. This is a browser behavior that cannot be disabled without removing pinch-to-zoom (which is bad for accessibility).

### The Pattern

All form components (`Input`, `Textarea`, `SelectTrigger`) must use:

```
text-base md:text-sm
```

- `text-base` = 16px on mobile — prevents iOS zoom
- `md:text-sm` = 14px on desktop — keeps the refined look

### Where It's Applied

- `Input` component (`ui/src/components/ui/input.tsx`) — built-in
- `Textarea` component (`ui/src/components/ui/textarea.tsx`) — built-in
- `SelectTrigger` component (`ui/src/components/ui/select.tsx`) — built-in

### Common Mistake

When overriding font size on a page (e.g., `className="font-mono text-sm"` on a textarea), always use the responsive pattern:

```tsx
// Bad — causes iOS zoom
<Textarea className="font-mono text-sm" />

// Good — prevents iOS zoom
<Textarea className="font-mono text-base md:text-sm" />
```

## Responsive Form Layouts

Forms should stack vertically on mobile and flow horizontally on desktop.

### The Pattern

```tsx
// Form with input + button
<form className="flex flex-col gap-2 md:flex-row">
  <Input ... />
  <Button>Submit</Button>
</form>

// Section header with search
<div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-4">
  <h2>Title</h2>
  <Input placeholder="Search..." className="md:max-w-xs" />
</div>
```

### Key Principles

1. **Stack on mobile, inline on desktop** — use `flex-col md:flex-row`
2. **Full-width inputs on mobile** — remove fixed widths (`w-48`) or make them responsive
3. **Full-width buttons on mobile** — buttons should be easy tap targets
4. **Search inputs** — use `md:max-w-xs` instead of `max-w-xs` so they go full-width on mobile
