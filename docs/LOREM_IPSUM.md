# Lorem Ipsum Generator

## Overview

Stateless placeholder text generator at `/app/tools/lorem`. Generate paragraphs, sentences, or words of Lorem Ipsum text for mockups and prototyping. All client-side, no external dependencies.

## UX Pattern

**Generator with configuration** — select a mode and count, click Generate, get text.

- Mode selector: Paragraphs / Sentences / Words (toggle buttons)
- Count presets per mode:
  - Paragraphs: 1 / 3 / 5 / 10
  - Sentences: 1 / 3 / 5 / 10 / 20
  - Words: 10 / 25 / 50 / 100 / 200
- "Start with Lorem ipsum..." toggle: when enabled, the first sentence/paragraph always begins with the classic opening
- Generate: produces text based on current configuration
- Copy: copies output to clipboard with 2s "Copied" feedback
- Clear: resets output

## Technical Details

- **Vocabulary**: ~190 Latin words sourced from the standard Lorem Ipsum corpus
- **Sentence generation**: random length 6-15 words, occasional comma insertion after the 3rd-5th word for natural rhythm
- **Paragraph generation**: 4-7 sentences per paragraph
- **Word mode**: draws from the vocabulary pool; when "Start with Lorem ipsum" is enabled, the output begins with "lorem ipsum"
- **Capitalization**: first word of each sentence is capitalized, sentences end with periods
- **No external dependencies**: all generation logic is native JavaScript with `Math.random()`

## Files

- `ui/src/apps/tools/pages/lorem-ipsum-page/lorem-ipsum-page.tsx` — Page component
- `ui/src/apps/tools/pages/lorem-ipsum-page/index.ts` — Barrel export

## Dependencies

None.
