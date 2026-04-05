# User-defined AI Commands

## Overview

Users create their own AI commands — custom tools with user-defined system prompts. The standout feature from IDEA.md. Modeled after Raycast AI Commands: a name, optional emoji icon, a system prompt, a single text input, and a text output.

## Architecture

### Backend

**Entity:** `AiCommandEntity` (`api/src/core/entities/ai-command.entity.ts`)

| Field | Type | Description |
|-------|------|-------------|
| id | string (UUIDv7) | Primary key |
| name | varchar | Command name (max 100 chars) |
| icon | varchar, nullable | Emoji icon |
| system_prompt | text | The instruction prompt (max 5000 chars) |
| user_id | FK to UserEntity | Owner |
| created_at | datetime | Auto-generated |
| updated_at | datetime | Auto-updated |

**Controllers** (`api/src/apps/controllers/ai-commands/`):

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/api/apps/ai/commands` | Required | List user's commands |
| GET | `/api/apps/ai/commands/:id` | Required | Get single command (owner only) |
| POST | `/api/apps/ai/commands` | Required | Create command |
| PATCH | `/api/apps/ai/commands/:id` | Required | Update command (owner only) |
| DELETE | `/api/apps/ai/commands/:id` | Required | Delete command (owner only) |
| POST | `/api/apps/ai/commands/:id/run` | Required | Execute command (SSE streaming, 1 credit) |

The run controller follows the same pattern as built-in AI presets: loads the command's `system_prompt`, passes user's text as the user message, streams via `OpenRouterService`, costs 1 credit.

### Frontend

**API:** `ui/src/apps/ai/lib/api.ts` — CRUD functions (`fetchAiCommands`, `fetchAiCommand`, `createAiCommand`, `updateAiCommand`, `deleteAiCommand`) + `streamAiCommand()` for SSE streaming.

**Types:** `ui/src/apps/ai/lib/types.ts` — `ApiAiCommand` interface.

**Pages:**

1. **AiCommandsPage** (`/app/ai/commands`) — List page showing user's commands as cards. Features:
   - "New Command" button that reveals an inline creation form
   - Icon + Name + System Prompt fields
   - Card grid (1 col mobile, 2 cols tablet, 3 cols desktop)
   - Each card shows emoji, name, date, truncated prompt, delete button
   - Cards link to the command's run page
   - Empty state with command icon when no commands exist
   - "Sign in" prompt for unauthenticated users

2. **AiCommandPage** (`/app/ai/commands/:id`) — Run page with:
   - Command header with emoji + name
   - Edit button (inline form for name, icon, system prompt)
   - Delete button
   - Text input area
   - "Run - 1 credit" button
   - Streaming response rendered as Markdown (same as Quick Ask)
   - Stop/Copy/Clear buttons
   - Cmd+Enter keyboard shortcut

**Navigation:**
- Sidebar: "My Commands" entry in AI group (CommandIcon)
- Command palette: "My AI Commands" entry in AI group (26 items total)
- Welcome page: "Commands" tile in Quick Access grid (25 tiles)
- Routes: `/app/ai/commands`, `/app/ai/commands/:id`

## Security

- All endpoints require authentication
- Owner-only access: users can only see/edit/delete/run their own commands
- System prompts are stored server-side — users cannot see or modify other users' prompts
- Credit deduction happens before streaming starts (same as built-in presets)

## How it works

1. User navigates to "My Commands" from sidebar or command palette
2. Clicks "New Command", fills in name, optional emoji, and system prompt
3. Command appears as a card on the list page
4. User clicks a card to open the run page
5. Types text input, clicks "Run - 1 credit"
6. Backend loads the command's system prompt, sends it with the user's text to OpenRouter
7. Response streams back as SSE, rendered as Markdown in real-time
