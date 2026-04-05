# AI Improve Writing

The second AI-powered tool in Milotic. Paste text, get a polished and improved version with streaming AI output.

## Architecture

### Backend

- **ImproveWritingController** (`api/src/apps/controllers/ai/improve-writing.controller.ts`) — `POST /api/apps/ai/improve-writing`. Requires authentication. Deducts 1 credit. Streams response as Server-Sent Events (SSE).
- Uses the shared **OpenRouterService** for streaming (same as Quick Ask).

### Request flow

1. User pastes text and clicks "Improve" (or Cmd+Enter)
2. Frontend POSTs to `/api/apps/ai/improve-writing` with `{ text: string }`
3. Controller validates auth, deducts 1 credit via `CreditService.consume()`
4. Controller calls `OpenRouterService.chatStream()` with a specialized system prompt
5. OpenRouter API streams back chunks via SSE
6. Controller pipes each chunk as `data: {"content": "..."}` to the client
7. Frontend reads the stream via `ReadableStream`, appending chunks to state
8. Result is rendered as plain text (whitespace-preserved)

### System prompt

The system prompt instructs the model to:
- Fix grammar and punctuation
- Improve clarity and readability
- Enhance flow and coherence
- Make writing more polished and professional
- Keep original meaning, tone, and language
- Return only the improved text (no commentary)

### Model

- Default: `google/gemini-2.0-flash-001` (same as Quick Ask)
- Temperature: 0.7, max tokens: 4096

### Credit cost

- 1 credit per improvement
- Credit deducted before streaming starts (upfront)
- Auth query invalidated after response completes to update sidebar credit display

### Error handling

- Same pattern as Quick Ask: 401 (unauthenticated), 402 (insufficient credits), stream errors, abort support

## Frontend

- Page: `ui/src/apps/ai/pages/improve-writing-page/`
- API client: `ui/src/apps/ai/lib/api.ts` (`streamImproveWriting`)
- Route: `/app/ai/improve-writing`
- Sidebar group: "AI"
- Command palette group: "AI"

### UI elements

- Textarea for text input (min-h-36, slightly taller than Quick Ask)
- "Improve · 1 credit" button (or "Sign in to use" when unauthenticated)
- Stop button during streaming
- Copy button for completed result
- Clear button to reset
- Cmd+Enter / Ctrl+Enter keyboard shortcut to send
- Result area with sparkle icon, rendered as whitespace-preserved text
- Blinking cursor animation during streaming

### Difference from Quick Ask

- Input field: "Paste your text here to improve..." (vs "Ask me anything...")
- Result label: "Improved" (vs "Response")
- Result rendering: plain text with `whitespace-pre-wrap` (vs Markdown), since the output is the user's improved text, not a formatted AI response
- No `react-markdown` dependency — keeps the page bundle smaller

## API refactoring

The frontend API client was refactored to extract a shared `streamSSE()` helper in `ui/src/apps/ai/lib/api.ts`. Both `streamAskAI` and `streamImproveWriting` delegate to it, reducing code duplication. Future AI tools will follow the same pattern.
