# Cron Expression Builder

## Location

- Route: `/app/tools/cron`
- Component: `ui/src/apps/tools/pages/cron-page/cron-page.tsx`
- Sidebar: "Cron Builder" with `TimeScheduleIcon`

## Features

- **Preset shortcuts** — 8 common cron patterns: Every minute, Every 15 min, Hourly, Daily midnight, Weekdays 9 AM, Every Monday, Every 6 hours, 1st of month
- **Expression input** — Direct editable cron expression (single source of truth)
- **Visual field editor** — 5 individual inputs for Minute, Hour, Day of Month, Month, Day of Week with bidirectional sync to the expression
- **Human-readable description** — Natural language explanation that updates reactively (e.g., "At 9:00 AM, Monday through Friday")
- **Next 5 executions** — Computed from the expression, scans up to 1 year forward
- **Copy Expression** — Copies cron expression to clipboard with 2s feedback
- **Validation** — Invalid fields highlighted with red border, error message for malformed expressions

## Cron Field Syntax Supported

| Syntax | Meaning | Example |
|--------|---------|---------|
| `*` | Every value | `*` = every minute |
| `N` | Specific value | `5` = at minute 5 |
| `N-M` | Range | `1-5` = Monday through Friday |
| `*/N` | Step | `*/15` = every 15 minutes |
| `N,M` | List | `1,3,5` = Mon, Wed, Fri |
| `N-M/S` | Range with step | `0-30/5` = every 5 min in first half |
| `N,M-O` | Mixed | `1,3-5` = 1, 3, 4, 5 |

## Implementation Notes

- No external dependencies. All parsing, description generation, and next-execution computation is native JS.
- Expression string is the single source of truth. Visual field inputs derive from and write back to the expression.
- Next execution computation uses brute-force minute iteration (max 525,600 iterations = 1 year). Fast for common patterns, bounded for sparse ones.
- Mobile: field labels shorten to MIN/HOUR/DOM/MON/DOW on small screens. Presets wrap naturally.
- Uses `text-base md:text-sm` for iOS zoom prevention on all inputs.

## UX Pattern

"Reactive visual builder" — a hybrid of the generator pattern (UUID) and the reactive-output pattern (QR Code). User interacts through either presets, the expression input, or individual field inputs. All three are bidirectionally synced. Output (description + next executions) updates reactively.
