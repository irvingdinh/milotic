# AI Translation

The fourth AI-powered tool in Milotic. Paste text, select a target language, get a natural translation with streaming AI output.

## Architecture

### Backend

- **TranslationController** (`api/src/apps/controllers/ai/translation.controller.ts`) — `POST /api/apps/ai/translate`. Requires authentication. Deducts 1 credit. Streams response as Server-Sent Events (SSE).
- Uses the shared **OpenRouterService** for streaming.

### Request flow

1. User selects target language, pastes text, and clicks "Translate" (or Cmd+Enter)
2. Frontend POSTs to `/api/apps/ai/translate` with `{ text: string, targetLanguage: string }`
3. Controller validates auth, deducts 1 credit via `CreditService.consume()`
4. Controller calls `OpenRouterService.chatStream()` with a translation system prompt
5. User prompt includes the target language: "Translate the following text into {language}:"
6. Response streamed as SSE chunks
7. Result rendered as plain text (whitespace-preserved)

### System prompt

The system prompt instructs the model to:
- Translate accurately while preserving original meaning and tone
- Use natural, fluent phrasing (not word-for-word translation)
- Preserve formatting (paragraphs, line breaks, lists)
- Return only the translated text (no commentary)
- If text is already in the target language, return unchanged

### Supported languages (20)

English, Spanish, French, German, Italian, Portuguese, Dutch, Russian, Chinese (Simplified), Chinese (Traditional), Japanese, Korean, Arabic, Hindi, Thai, Vietnamese, Indonesian, Turkish, Polish, Swedish

### Model

- Default: `google/gemini-2.0-flash-001`
- Temperature: 0.7, max tokens: 4096

### Credit cost

- 1 credit per translation

## Frontend

- Page: `ui/src/apps/ai/pages/translation-page/`
- API client: `ui/src/apps/ai/lib/api.ts` (`streamTranslation`)
- Route: `/app/ai/translate`
- Icon: `LanguageSquareIcon`
- Sidebar group: "AI"
- Command palette group: "AI"

### UI elements

- Language selector (Select component) with "Translate to" label, defaults to English
- Textarea for text input
- "Translate · 1 credit" button
- Stop, Copy, Clear buttons
- Cmd+Enter keyboard shortcut
- Result area labeled "Translated" with sparkle icon

### Difference from other AI tools

Translation is the only AI tool with an additional input control (the language selector). The `streamTranslation` API wrapper accepts both `text` and `targetLanguage` parameters, passing them to `streamSSE` as the request body.
