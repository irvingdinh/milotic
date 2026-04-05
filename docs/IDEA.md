# Idea

## What is Milotic

Milotic is a personal-brand public tool at `irv.sh`. A collection of curated, small, sharp utilities — built by Irving Dinh, used by anyone.

Think of it as the non-install-required Raycast version of myself: quick-access tools that I reach for during personal or employer projects, open for friends and colleagues to use too. It doubles as a channel to broadcast engineering craft — the quality and taste visible in each tool is the statement.

## Mental Model

**"Find a problem, automate it, make it better, move on to the next one."**

There is no strict governing principle for which apps belong. If I feel like building it, it goes in. The cohesion is my taste, not a category. That said, the tools tend to be things a software engineer reaches for regularly — utilities where owning the data, the code, and the experience matters more than relying on a third-party SaaS.

Each app should be:

- **Small** — a single, focused purpose. Not a deep feature-rich product.
- **Sharp** — does its job well, then gets out of the way. Use and dismiss.
- **Crafted** — the execution quality is the broadcast. No rough edges.

## Interaction Model

### Command Palette

The signature interaction pattern of Milotic. Inspired by Raycast's launcher.

- **On the welcome page**: the command palette is the hero element, inline and visible. First-time visitors discover it immediately.
- **On every page**: the same component is accessible as a `Cmd+K` / `Ctrl+K` overlay. Returning users and power users jump straight to it.
- Search across all apps, jump to recent items, trigger quick actions ("new paste", "shorten URL", "quick ask AI").

One component, two mount points.

### Welcome Page

Three sections:

1. **Command palette** — front and center. Search for any app or action.
2. **Featured / pinned apps** — quick access to frequently used tools. Potentially quick-access widgets later.
3. **Curated feed** — a daily.dev-style grid of links, articles, and videos I find interesting. Each card has a TLDR, linking out to the source.

## Credits System

Every user has a credit balance that gates usage of resource-consuming tools (primarily AI).

### How it works

- **New users** start with 100 credits.
- **Daily refill**: first visit of the day refills to 100 credits if the current balance is below 100. Whether 0, 1, or 99 — it becomes 100.
- **Fixed cost per action**: each tool has a static credit cost regardless of input size. For example:
  - "AI Improve Writing" — 1 credit
  - "AI Generate Image (low)" — 8 credits
  - "AI Generate Image (medium)" — 16 credits
  - "AI Generate Image (high)" — 64 credits
- **Admin override**: special users (me) get 10K credits set directly in the database. No admin UI needed.

### Presentation

Visible and straightforward. No tricks, no gamification.

- Credit balance shown in the sidebar.
- Each action's submit button shows its cost (e.g., "Improve · 1 credit").
- At zero credits: a clean message with the reset time. No upsell, no pressure.

### Anonymous users

Anonymous (unauthenticated) users get a small fixed allowance per session (3-5 uses) with no daily refill. Enough to experience the tool. After the allowance runs out, a gentle nudge to sign in for 100 daily credits.

Non-credit-consuming tools (Pastes, URLs) remain fully accessible without auth, as they are today.

## AI Tools

### Architecture

All AI tools share one core pattern: **system prompt + user text input -> LLM -> transformed text output**.

The LLM provider is OpenRouter, which routes to the best model per use case. The model selection is made per tool by me — users don't see or choose the provider. They care about the result, not the plumbing.

### Built-in presets

These ship as first-party apps:

- **Quick Ask AI** — ask anything, get an answer.
- **AI Improve Writing** — paste text, get a polished version.
- **AI Grammar Check** — fix grammar and punctuation.
- **AI Translation** — translate between languages.
- **AI Synonym / Acronym** — word alternatives and acronym expansion.

### User-defined AI apps

The standout feature. Users create their own AI commands, modeled after Raycast AI Commands.

A user-defined AI app is:

- A **name** (and optional emoji/icon)
- A **system prompt** (the instruction)
- A **single text input** field
- A **text output**

That's it. No branching logic, no chaining, no multi-field forms. Creation takes under a minute. The constraint is the feature — it forces each command to be focused and reusable.

The five built-in presets above are implemented as the same structure, just pre-configured. Users can duplicate and edit them as a starting point.

## Apps

### Current

- **Pastes** — text/code sharing with client-side encryption, expiry (never / 1h / 1d / 7d / 30d), and burn-after-read. Generates a short URL automatically.
- **URLs** — shorten any URL with an auto-generated slug at `irv.sh/r/{slug}`.

### Planned

- **Feed** — a curated link blog. Whitelisted authors (hardcoded user IDs/emails) post links with TLDRs. Thumbnails are auto-fetched from the source's Open Graph metadata. An "AI Generate TLDR" button scrapes the linked page and drafts the summary, showcasing the AI integration naturally. Just another app in the architecture — a new controller, entity, and page.
- **AI tools** — the built-in presets and user-defined AI commands described above.

### Adding new apps

The architecture supports new apps with minimal friction:

1. Backend: add controllers in `api/src/apps/controllers/{name}`, add entities, import into `AppsModule`.
2. Frontend: add pages in `ui/src/apps/{name}`, add routes in the router.
3. The command palette picks them up automatically.

No plugin system, no registry. Just code.

## Authentication

Firebase Authentication with two methods: magic link (email) and Google OAuth. Auth is optional for non-credit-consuming tools and required for credit-consuming ones.

Authenticated users get:

- 100 daily credits with refill.
- Persistent history (their pastes, URLs, AI commands).
- User-defined AI app creation.

Anonymous users get:

- Full access to Pastes and URLs (create and view).
- A small per-session allowance for AI tools (3-5 uses, no refill).
