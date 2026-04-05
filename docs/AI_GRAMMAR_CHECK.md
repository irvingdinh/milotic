# AI Grammar Check

The third AI-powered tool in Milotic. Paste text, get grammar, spelling, and punctuation errors fixed — without restyling or rewriting.

## Architecture

### Backend

- **GrammarCheckController** (`api/src/apps/controllers/ai/grammar-check.controller.ts`) — `POST /api/apps/ai/grammar-check`. Requires authentication. Deducts 1 credit. Streams response as Server-Sent Events (SSE).
- Uses the shared **OpenRouterService** for streaming (same pattern as Quick Ask and Improve Writing).

### Request flow

1. User pastes text and clicks "Check" (or Cmd+Enter)
2. Frontend POSTs to `/api/apps/ai/grammar-check` with `{ text: string }`
3. Controller validates auth, deducts 1 credit via `CreditService.consume()`
4. Controller calls `OpenRouterService.chatStream()` with a grammar-focused system prompt
5. OpenRouter API streams back chunks via SSE
6. Controller pipes each chunk as `data: {"content": "..."}` to the client
7. Frontend reads the stream via `ReadableStream`, appending chunks to state
8. Result is rendered as plain text (whitespace-preserved)

### System prompt

The system prompt instructs the model to:
- Fix grammar, spelling, punctuation, and syntax errors
- NOT rephrase, rewrite, or improve style — only fix errors
- Keep original tone, voice, and word choices intact
- Preserve the original language (do not translate)
- Return only the corrected text (no commentary)
- If no errors exist, return text unchanged

### Difference from Improve Writing

Grammar Check is narrower in scope: it only corrects errors. Improve Writing actively polishes and enhances the text. Users who want their meaning preserved exactly should use Grammar Check; users who want better prose should use Improve Writing.

### Model

- Default: `google/gemini-2.0-flash-001`
- Temperature: 0.7, max tokens: 4096

### Credit cost

- 1 credit per check

## Frontend

- Page: `ui/src/apps/ai/pages/grammar-check-page/`
- API client: `ui/src/apps/ai/lib/api.ts` (`streamGrammarCheck`)
- Route: `/app/ai/grammar-check`
- Icon: `TextCheckIcon`
- Sidebar group: "AI"
- Command palette group: "AI"

### UI elements

- Textarea for text input
- "Check · 1 credit" button
- Stop, Copy, Clear buttons
- Cmd+Enter keyboard shortcut
- Result area labeled "Corrected" with sparkle icon
