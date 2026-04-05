# Hash Generator

## Overview

Client-side hash generator at `/app/tools/hash`. Computes SHA-1, SHA-256, SHA-384, and SHA-512 hashes from text input using the Web Crypto API.

## How It Works

1. User types or pastes text into the textarea
2. Hashes are computed reactively on every input change (no button click needed)
3. Results appear in a structured table with algorithm labels and hex-encoded output
4. Each row has a copy button; "Copy All" copies all hashes in `ALGORITHM: hex` format

## Technical Details

- **API**: `crypto.subtle.digest(algorithm, data)` — part of the Web Crypto API, available in all modern browsers
- **Encoding**: Input text is encoded to `ArrayBuffer` via `TextEncoder` (UTF-8), output is lowercase hex
- **Async**: `digest()` returns a `Promise` — computation runs in a `useEffect` with cancellation to avoid stale state
- **No external dependencies**: Pure browser API, no npm packages needed

## Algorithms

| Algorithm | Output Length | Notes |
|-----------|-------------|-------|
| SHA-1     | 40 hex chars (160 bits) | Legacy, still used for git commits and checksums |
| SHA-256   | 64 hex chars (256 bits) | Most common, used in TLS, JWT, blockchain |
| SHA-384   | 96 hex chars (384 bits) | Truncated SHA-512, used in TLS 1.2+ |
| SHA-512   | 128 hex chars (512 bits) | Strongest, used for file integrity |

## UX Pattern

"Reactive auto-compute with structured results" — same pattern family as JWT Decoder (auto-decode on input), but simpler since there's no structured parsing. The textarea + structured result table pattern is reusable for any text-to-structured-output tool.

## File Structure

```
ui/src/apps/tools/pages/hash-generator-page/
├── hash-generator-page.tsx   # Component
└── index.ts                  # Barrel export
```
