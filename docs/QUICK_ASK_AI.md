# Quick Ask AI

The first AI-powered tool in Milotic. Ask any question, get a streaming AI response rendered as Markdown.

## Architecture

### Backend

- **OpenRouterService** (`api/src/core/services/external/openrouter.service.ts`) — shared service for all AI tools. Wraps the OpenRouter chat completion API with async generator streaming. Model and temperature are configurable per-call.
- **AskController** (`api/src/apps/controllers/ai/ask.controller.ts`) — `POST /api/apps/ai/ask`. Requires authentication. Deducts 1 credit. Streams response as Server-Sent Events (SSE).

### Request flow

1. User types a question and clicks "Ask" (or Cmd+Enter)
2. Frontend POSTs to `/api/apps/ai/ask` with `{ question: string }`
3. Controller validates auth, deducts 1 credit via `CreditService.consume()`
4. Controller calls `OpenRouterService.chatStream()` with the question
5. OpenRouter API streams back chunks via SSE
6. Controller pipes each chunk as `data: {"content": "..."}` to the client
7. Frontend reads the stream via `ReadableStream`, appending chunks to state
8. Response is rendered as Markdown with `react-markdown` + `remark-gfm`

### Model

- Default: `google/gemini-2.0-flash-001` (fast, cost-efficient for general Q&A)
- System prompt: "You are a helpful assistant. Answer concisely and clearly. Use markdown formatting when appropriate."
- Temperature: 0.7, max tokens: 4096

### Credit cost

- 1 credit per question
- Credit deducted before streaming starts (upfront)
- Auth query invalidated after response completes to update sidebar credit display

### Error handling

- **401**: Unauthenticated — button shows "Sign in to ask"
- **402**: Insufficient credits — error message displayed
- **Stream error**: Error chunk sent as `data: {"error": "..."}`, displayed inline
- **Abort**: User can click "Stop" to abort the stream via AbortController

## Frontend

- Page: `ui/src/apps/ai/pages/quick-ask-page/`
- API client: `ui/src/apps/ai/lib/api.ts`
- Route: `/app/ai/ask`
- Sidebar group: "AI"
- Command palette group: "AI"

### UI elements

- Textarea for question input
- "Ask · 1 credit" button (or "Sign in to ask" when unauthenticated)
- Stop button during streaming
- Copy button for completed response
- Clear button to reset
- Cmd+Enter / Ctrl+Enter keyboard shortcut to send
- Response area with sparkle icon, rendered as Markdown with prose styling
- Blinking cursor animation during streaming

## Configuration

- `OPENROUTER_API_KEY` environment variable required in `api/.env`
- Added to `AppConfig.openrouter.apiKey` (optional — service throws if not set)
