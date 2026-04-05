# AI Synonym / Acronym

The fifth and final built-in AI preset in Milotic. Enter a word, phrase, or acronym — get synonyms, antonyms, related words, or acronym expansions.

## Architecture

### Backend

- **SynonymAcronymController** (`api/src/apps/controllers/ai/synonym-acronym.controller.ts`) — `POST /api/apps/ai/synonym-acronym`. Requires authentication. Deducts 1 credit. Streams response as Server-Sent Events (SSE).
- Uses the shared **OpenRouterService** for streaming (same pattern as all other AI tools).

### Request flow

1. User enters a word, phrase, or acronym and clicks "Look up" (or Cmd+Enter)
2. Frontend POSTs to `/api/apps/ai/synonym-acronym` with `{ text: string }`
3. Controller validates auth, deducts 1 credit via `CreditService.consume()`
4. Controller calls `OpenRouterService.chatStream()` with a synonym/acronym system prompt
5. OpenRouter API streams back chunks via SSE
6. Controller pipes each chunk as `data: {"content": "..."}` to the client
7. Frontend reads the stream via `ReadableStream`, appending chunks to state
8. Result is rendered as Markdown (structured lists, unlike Grammar Check / Improve Writing which use plain text)

### System prompt

The system prompt instructs the model to:
- For words/phrases: list 5-10 synonym alternatives grouped by similarity, with brief usage notes
- For acronyms/abbreviations: expand them with a one-line explanation and common usage context
- If input could be both (e.g. "REST"): handle both meanings
- Keep output concise and scannable
- Respond in the same language as the input for synonyms

### Model

- Default: `google/gemini-2.0-flash-001`
- Temperature: 0.7, max tokens: 4096

### Credit cost

- 1 credit per lookup

## Frontend

- Page: `ui/src/apps/ai/pages/synonym-acronym-page/`
- API client: `ui/src/apps/ai/lib/api.ts` (`streamSynonymAcronym`)
- Route: `/app/ai/synonym-acronym`
- Icon: `BookOpen02Icon`
- Sidebar group: "AI"
- Command palette group: "AI"

### UI elements

- Textarea for word/phrase/acronym input (shorter min-height than other AI tools)
- "Look up · 1 credit" button
- Stop, Copy, Clear buttons
- Cmd+Enter keyboard shortcut
- Result area labeled "Result" with sparkle icon, Markdown-rendered output
