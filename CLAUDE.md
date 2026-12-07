# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Status

The app is substantially built (Next.js 16.5, React 19, TypeScript, App Router, Tailwind v4, ESLint, Prettier, `src/` dir, alias `@/*` → `src/*`). Git repo exists, `main` is the default branch. `PRD.md` (Korean) is the source of truth for what to build; items in its section 9 ("미결정 사항") that are still undecided — ask before assuming.

Installed and in use: Clerk (`@clerk/nextjs`, `src/proxy.ts` protects every route except `/`), Drizzle + Neon, Anthropic SDK (`src/lib/ai/`, default model `claude-haiku-5-5` via `ANTHROPIC_MODEL`), `rss-parser` (`src/lib/rss/`; 24h window, max 20 per feed). All mutations are server actions in `src/app/dashboard/*-actions.ts` (no API routes). There is no test runner.

## UI guide

`ui.md` (Korean) is the UI style guide: Tailwind classes, colors, typography, layout, category bar, cards and state screens. Read it before writing or changing any UI, and update it first if a new color or spacing value is needed.

## Commands

```bash
npm run dev     # dev server (http://localhost:3000)
npm run build   # production build
npm run lint    # eslint (flat config, eslint.config.mjs)
```

Also: `npm run db:seed` (seeds categories). `db:generate`/`db:migrate`/`db:push`/`db:studio` exist but must not be run against the live DB (see Data model). No test script is configured, so there is no single-test command.

A PostToolUse hook in `.claude/settings.json` runs Prettier on edited `.js/.jsx/.ts/.tsx` files (it uses `jq`).

## Slash commands

Project commands live in `.claude/commands/`; the project skill `/convention-check` (`.claude/skills/convention-check/`) reviews changes against `conventions.md` before commit (manual only).

- `/news-workflow [branch-name]` — new-feature workflow (`.claude/commands/news-workflow.md`). Run the steps in order:
  1. Check the current state (`git status`, current branch). If not on `main`, warn (and mention uncommitted changes), ask before running `git checkout main`, and stop if the user declines.
  2. Create the branch from `$ARGUMENTS`. If omitted, ask what to build and suggest a lowercase-hyphen English name (e.g. `add-rss-feed-parser`). If the name already exists, ask for another.
  3. Announce "이제 개발을 시작하세요!" and recap this file's stack and conventions.
  4. On `완료`/`done`: list changed files, propose a commit message (follow the commit convention here, else `git log` style), and after confirmation `git add` (skip `.env*`/secrets), commit, checkout `main` and merge. On a merge conflict, show the files and discuss — never resolve silently.
  5. Summarize the work (branch, feature, changed files, commit message/hash, merge result), then ask whether to delete the merged branch.

  Never commits or merges without user confirmation.

## Next.js version warning

`AGENTS.md` states this Next.js version has breaking changes versus common knowledge. Read the relevant guide in `node_modules/next/dist/docs/` before writing Next.js code, and heed deprecation notices. `next dev` rewrites the `AGENTS.md` block, so leave it in place.

## Architecture (from PRD.md; implementation may differ where noted)

Single-user personal app that collects English AI news, has Claude translate/summarize/categorize it into Korean cards, and saves chosen items to Notion.

- **Auth**: Clerk, restricted to the owner's email only. Unauthenticated users are redirected to sign-in. Data (articles, categories) is shared, not per-user.
- **Fetch flow** (triggered only by the '뉴스 가져오기' button, no cron): pull the two RSS feeds → drop articles whose `url` already exists → one Claude call per new article does title translation + Korean summary + category pick from the *current* category list (fallback `기타`) in a single pass. Send Claude only the RSS title and summary, never full text. Cap articles per feed (PRD suggests 10–20). Default to a Haiku-class model, upgrade to Sonnet only if needed. Show a loading state and an error message on failure.
  - TechCrunch AI: `https://techcrunch.com/category/artificial-intelligence/feed/`
  - The Verge AI: `https://www.theverge.com/rss/ai-artificial-intelligence/index.xml`
  - RSS parsing: `rss-parser` (PRD's suggestion, not final).
- **Cards**: Korean title + Korean summary, newest first, with a 'NOTION 저장' button. Category filter includes an "all" view. Source, date, original link and category badge on cards are undecided.
- **Categories**: user-editable CRUD at any time. Default drafts: 모델/연구, 기업/투자, 제품/서비스, 규제/윤리, 기타. Deleting a category moves its articles to `기타`. No automatic re-classification; a manual "재분류" button re-runs Claude over existing articles with the current categories.
- **Notion save**: implemented with the plain Notion REST API (`src/lib/notion/save-article.ts`, `fetch` to `/v1/pages`, env `NOTION_API_KEY` and `NOTION_DATABASE_ID`), not MCP as the PRD suggested. The saved state (`notionPageUrl`) turns the card's button into "저장됨" to prevent duplicates.
- **Retention**: articles auto-deleted after 30 days (Notion content unaffected).
- **Data model** (Drizzle/Postgres): `src/db/schema.ts` mirrors the *actual* tables in Neon project `ai-news20261202`, not the PRD draft: `categories(id, userId, name, slug, color, createdAt)`, `articles(id, userId, source, url, titleOrig, titleKo?, summaryKo?, categoryId? → set null, publishedAt?, notionPageUrl?, createdAt, author?, snippet?)`, unique on `(userId, url)` / `(userId, name)`. The DB has 4 applied migrations but `drizzle/` has only 2, so never run `db:generate`/`db:migrate`/`db:push` against it. Reads don't filter by `userId` (single-owner app).
- **Secrets**: Clerk, Neon, Claude, Notion keys live in env vars and must stay server-side.

## Success criteria (PRD §10)

Non-allowed users cannot access the app; one fetch click yields Korean cards from both sources with no duplicates on re-click; cards are categorized and the filter works; category add/edit/delete and re-classify work; Notion save works without duplicates; articles older than 30 days are delete