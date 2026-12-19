# OPY — Find. Save. Build.

OPY is a frontend-only GitHub repository discovery app built as a personal portfolio project. Instead of repeating the all-time star leaderboard, its default view surfaces **non-archived repositories with at least 1,000 stars that were pushed in the last 30 days, sorted by stars**. Topic chips, text search and filters let you narrow that set, and bookmarks keep interesting repositories in the browser.

## Screenshots

<p align="center">
  <img src="docs/screenshots/opy-desk.jpeg" alt="OPY desktop view" width="820" />
</p>

<p align="center">
  <img src="docs/screenshots/opy-tab.jpeg" alt="OPY tablet view" width="420" />
  <img src="docs/screenshots/opy-mob.jpeg" alt="OPY mobile view" width="220" />
</p>

## Why OPY

GitHub search is broad; OPY is opinionated about signal. The default request is explicit and visible in the UI: `stars:>=1000 pushed:>=<last 30 days> archived:false`, sorted by `stars`. Explicit searches use GitHub's best match instead. These are search rules, not curated lists — no invented scores, rankings or editorial claims.

`Save` keeps repositories locally in the browser. `Clone` gives you a local copy of a repository. Forking and building continue on GitHub and in your own development environment.

## Features

- **Activity-based discovery** — default results are recently pushed projects with at least 1,000 stars, not the top-starred repos of all time.
- **Today picks** — one dev.to article and one AI repository, stable for the whole local day and cached in the browser.
- **Explicit topic chips** — Frontend, Backend, Database, UI/UX, APIs, AI, DevTools and Learn map to named GitHub topics (`topic:...`), with one clear label-to-query mapping in `src/constants.js`. Learn adds `stars:>=100 archived:false`.
- **Search and filters** — text search via the GitHub REST API, plus minimum stars and programming language filters. Filters use the last submitted query, so typing does not silently change an active search.
- **Personal collection** — bookmarks persist in `localStorage` with a versioned schema, validation, deduplication and migration from the older id-only format.
- **Honest offline sample** — when GitHub is unavailable, OPY shows a small, dated snapshot of two real repositories and labels it as an offline sample. Previous successful results are preserved on later failures.
- **Rate-limit awareness** — error notices use `Retry-After` or `X-RateLimit-Reset` when GitHub provides them, instead of a generic message.
- **English / Spanish** — one dictionary drives all interface text, including cards, modal, filters, errors and states.
- **Keyboard support** — cards open with Enter/Space, the modal traps focus and restores it on close, and visible focus rings follow the existing visual language.

## Typical flow

1. OPY opens on the default discovery set: recently pushed, non-archived repositories with 1,000+ stars, sorted by stars.
2. Use a topic chip, text search, language filter or stars filter to narrow the results; explicit searches use GitHub's best match.
3. Open a repository card to review its details, topics and `git clone` command.
4. Bookmark repositories, switch to the saved view and continue exploring from there.

## Stack

- React 19 + Vite 8, JavaScript/JSX
- Vanilla CSS (no UI kit, no Tailwind)
- GitHub REST API — search repositories
- Browser `localStorage` — bookmarks
- Vitest + React Testing Library — tests

No backend, no Redux, no TypeScript and no state-management library.

## Local setup

```bash
npm install
npm run dev       # http://localhost:3000
npm run build
npm run preview
npm test          # single run
npm run test:watch
```

No API token or environment file is required.

## Demo

Live demo: <https://opy-main.vercel.app/>. The app is frontend-only and does not require sign-in.

## How discovery works

`buildSearchRequest` in `src/App.jsx` builds one query for every entry point:

| Mode | Query shape |
| --- | --- |
| Default | `stars:>=1000 pushed:>=<30 days ago> archived:false`, `sort=stars&order=desc` |
| Text search | submitted text, plus any active topic/language/stars filters; GitHub best match (no `sort`/`order`) |
| Topic chip | the chip's explicit `topic:...` query, plus other active filters; GitHub best match (no `sort`/`order`) |
| Learn chip | `topic:education stars:>=100 archived:false`; other chips are unchanged |

GitHub's unauthenticated search API is rate limited; OPY does not use a token or a backend. It shows the last good results when a request fails.

## Today picks

Between the topic chips and the results grid, OPY shows one article and one repository for the day:

- **Article** — dev.to's public API (`tags=ai,design,webdev&top=7`), no key required. The article content is English; only the interface follows the selected language.
- **Repository** — GitHub Search with `topic:ai stars:>=500 pushed:>=<14 days ago> archived:false`, sorted by stars.

Both are chosen deterministically from the response using the local date, so every visitor sees the same pair that day and it changes at local midnight. The picks are cached under `opy_daily`; a source that fails is retried on the next load instead of being cached as if it succeeded. When a source is unavailable, an offline sample is shown and labelled.

## Bookmarks and offline sample

Bookmarks are stored under `opy_bookmarks` as `{ version, ids }`, where each saved item is a repository snapshot. Legacy arrays of numeric ids are still read and migrated to the current snapshot format.

The offline sample data in `src/constants.js` comes from a real GitHub API snapshot taken on `2026-11-29`. It contains two repositories and is labeled with that date in the interface. It is a fallback, not a curated catalogue.

## Project structure

```
index.html            Document metadata and font loading
src/App.jsx           Search orchestration, bookmarks, modal focus, layout
src/constants.js      Offline snapshot, topic queries, filter values, daily fallbacks
src/daily.js          Date-seeded picks, daily cache, dev.to and GitHub fetchers
src/i18n.js           English and Spanish dictionary
src/components/       RepoCard, RepoModal, DailyStrip, ArticleModal, Icons
src/index.css         Visual system and responsive layout
src/App.test.jsx      Behaviour and regression tests
```

## Known limitations

- Unauthenticated GitHub search limits (~10 requests/minute); no retry queue or token support.
- Results are capped at 30 items per request; there is no pagination or infinite scroll.
- Today picks depend on dev.to and GitHub being reachable and on their public APIs staying stable; the offline sample covers outages.
- Topic relevance depends on how repository maintainers use GitHub topics.
- The offline sample is deliberately small and dated; it is not a full catalogue.
- The source is public for portfolio viewing; no general license for reuse, modification or redistribution is included.

## Tests

`npm test` runs the suite once. Coverage includes bookmark persistence and migration, legacy id recovery, fallback preservation on HTTP/network failures, rate-limit header handling, focus trapping and restoration, keyboard isolation of card actions, invalid dates, query construction, translation parity and language switching.
