# Aevor Frontend

The React/Vite client uses the separate [Aevor Platform](https://github.com/Aevor/platform) Go API. Use Node.js 24 and npm. Platform authenticates GitHub users and issues an Aevor session token; the browser never receives the upstream GitHub credential.

## Setup

```sh
npm ci
npm run dev
```

The app uses `http://localhost:8080` as the API base URL by default. To use
another API, create `.env.local` and set `VITE_API_BASE_URL`. Set
`VITE_USE_MOCKS=true` to run the frontend without an API.

## Validation

```sh
npm run lint
npm run test:run
npm run build
```

## Repository and sync contracts

GET /repositories returns page, per_page, has_more and repositories. Selection
posts a numeric github_repository_id to /repositories; subsequent operations
use the selected repository UUID, not the GitHub ID. Preparation currently
calls clone and then index because Platform does not register a /prepare route.
The sync selector calls the repository-scoped issues, pull-requests and commits
sync endpoints. It displays the returned count and does not poll fictional
global endpoints. Tests mock the API and do not need GitHub or Gemini keys.

## Session and issue details

Requires Platform PR #126 (deploy both contracts together). OAuth redirects with a short-lived code, exchanges it through POST /auth/session/exchange, and removes the query before waiting for the response. The API token stays in local storage for bearer authentication. Confirmed session expiry and sign-out clear local credentials; server-side token revocation is not provided. Do not log callback query strings. Mock mode has an explicit local sign-in button.

Recommendations now link by selected_repository_id and issue_number. The detail page fetches one actual issue from GET /repositories/:id/issues/:number and renders only returned fields. Unranked synced candidates do not display fabricated skill scores or difficulty. Invalid or missing GitHub URLs are never linked.
