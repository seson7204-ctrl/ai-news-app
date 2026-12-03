# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Status

Only the unmodified `create-next-app` scaffold exists (Next.js 16.5, React 19, TypeScript, App Router, Tailwind v4, ESLint, `src/` dir, alias `@/*` → `src/*`). No app code, test runner, or git repo yet. `PRD.md` (Korean) is the source of truth for what to build; many items in its section 9 ("미결정 사항") are still undecided — ask before assuming (runtime: localhost vs Vercel, Notion MCP connection, Notion target DB/properties, per-feed article limit, when to purge old articles).

The PRD's stack packages (Clerk, Drizzle + Neon, Anthropic SDK, rss-parser, Notion MCP) are **not installed yet**.

## Commands

```bash
npm run dev     # dev server (http://localhost:3000)
npm run build   # production build
npm run lint    # eslint (flat config, eslint.config.mjs)
```

No test script is configured, so there is no single-test command yet.

## Next.js version warning

`AGENTS.md` states this Next.js version has breaking changes versus common knowledge. Read the relevant guide in `node_modules/next/dist/docs/` before writing Next.js code, and heed deprecation notices. `next dev` rewrites the `AGENTS.md` block, so leave it in place.

## Planned architecture (from PRD.md)

Single-user personal app that collects English AI news, has Claude translate/summarize/categorize it into Korean cards, and saves chosen items to Notion.

- **Auth**: Clerk, restricted to the owner's email only. Unauthenticated users are redirected to sign-in. Data (articles, categories) is shared, not per-user.
- **Fetch flow** (triggered only by the '뉴스 가져오기' button, no cron): pull the two RSS feeds → drop articles whose `url` already exists → one Claude call per new article does title translation + Korean summary + category pick from the *current* category list (fallback `기타`) in a single pass. Send Claude only the RSS title and summary, never full text. Cap articles per feed (PRD suggests 10–20). Default to a Haiku-class model, upgrade to Sonnet only if needed. Show a loading state and an error message on failure.
  - TechCrunch AI: `https://techcrunch.com/category/artificial-intelligence/feed/`
  - The Verge AI: `https://www.theverge.com/rss/ai-artificial-intelligence/index.xml`
  - RSS parsing: `rss-parser` (PRD's suggestion, not final).
- **Cards**: Korean title + Korean summary, newest first, with a 'NOTION 저장' button. Category filter includes an "all" view. Source, date, original link and category badge on cards are undecided.
- **Categories**: user-editable CRUD at any time. Default drafts: 모델/연구, 기업/투자, 제품/서비스, 규제/윤리, 기타. Deleting a category moves its articles to `기타`. No automatic re-classification; a manual "재분류" button re-runs Claude over existing articles with the current categories.
- **Notion save**: via Notion MCP server (PRD leans toward a local MCP server using an Integration token for this server-side app; final choice undecided); the saved state (`notionPageUrl`) turns the card's button into "저장됨" to prevent duplicates.
- **Retention**: articles auto-deleted after 30 days (Notion content unaffected).
- **Data model** (Drizzle/Postgres): `categories(id, name, createdAt)`, `articles(id, source, url unique, titleEn, titleKo, summaryKo, categoryId, publishedAt, fetchedAt, notionPageUrl nullable)`.
- **Secrets**: Clerk, Neon, Claude, Notion keys live in env vars and must stay server-side.

## Success criteria (PRD §10)

Non-allowed users cannot access the app; one fetch click yields Korean cards from both sources with no duplicates on re-click; cards are categorized and the filter works; category add/edit/delete and re-classify work; Notion save works without duplicates; articles older than 30 days are deleted.
