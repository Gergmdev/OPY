# OPY

OPY is a GitHub discovery app for developers. Instead of the all-time star leaderboard, it surfaces active projects worth opening, and keeps the ones you like in a personal collection in your browser.

## Screenshots

<p align="center">
  <img src="docs/screenshots/opy-desk.jpeg" alt="OPY desktop view" width="820" />
</p>

<p align="center">
  <img src="docs/screenshots/opy-tab.jpeg" alt="OPY tablet view" width="420" />
  <img src="docs/screenshots/opy-mob.jpeg" alt="OPY mobile view" width="220" />
</p>

## What it shows

- **Active projects first** — by default, non-archived repositories with at least 1,000 stars that were pushed in the last 30 days, sorted by stars.
- **Ways to narrow it down** — topic shortcuts (Frontend, Backend, Database, UI/UX, APIs, AI, DevTools, Learn), text search, and filters by language and minimum stars.
- **A daily pick** — one article about development, design or AI, and one AI repository. Both are the same for everyone during the day and change at midnight.
- **A collection that stays yours** — bookmarks saved in the browser, with no account and no server.
- **Detail views** — every card opens with the repository or article details, its topics, and a ready-to-copy clone command for repositories.

## The idea

GitHub search is broad; OPY is opinionated about signal. The discovery view states the query it uses, and the app doesn't invent scores, rankings or editorial claims: what you see is what the GitHub API returns for an explicit search.

The daily pick follows the same rule. The article comes from dev.to and the repository from GitHub Search, chosen by date so the choice is shared and repeatable rather than editorial.

OPY runs entirely in the browser: no backend, no sign-in and no API keys.

## Demo

Live demo: <https://opy-main.vercel.app/>

## Built with

React 19 and Vite, plain CSS, the GitHub REST API, dev.to's public API, and browser `localStorage`.

## License

Public for viewing and sharing with credit, not open source. See [LICENSE](LICENSE).
