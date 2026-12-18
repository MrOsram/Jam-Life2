# JAM / جم لایف

Persian-first RTL marketplace, digital menus, seller and admin panels, and JamPlay. Django/DRF serves the API; Next.js provides the frontend. **Not production-ready:** external providers, production deployment, real payouts, owner decisions and PostgreSQL concurrency still require verification. `AGENTS.md` and current code are the primary operational references; older phase reports may be historical.

## Local setup

- Use Node 20 (CI/Docker) and Python 3.12 (Docker/CI). The checks in `visual-qa/wallet/VERIFICATION.md` state the actual versions used for the latest handoff.
- Frontend: `cd frontend && npm ci`, then `npm run dev`. For an external/local API set `API_INTERNAL_URL`, e.g. `http://localhost:8000`. Next's `/api` proxy communicates with Django; browser code should not expose internal URLs.
- Backend: create a virtual environment, `pip install -r backend/requirements.lock.txt`, configure a local PostgreSQL database and required environment variables based on `.env.example`, then from `backend` run `python manage.py migrate` and `python manage.py runserver`. These commands write to the configured database: use an isolated local database. No real provider credentials are needed for the test settings below.
- Compose: after reviewing `.env.example` and supplying appropriate local-only settings, `docker compose up --build`. See the compose files and `docs/deployment/` for service and environment details. Do not apply migrations or start external services against staging/production without authorization.
- OTP uses the existing provider flow; do not assume a debug OTP bypass. Do not execute real OTP, payment, Telegram or S3 operations without explicit authorization. The bot is not part of the initial staging boot.

## Checks

```sh
cd frontend
npm ci
npm test
npx tsc --noEmit
npm run lint
npm run build
```

```sh
cd backend
python manage.py check --settings=config.test_settings
python manage.py makemigrations --check --dry-run --settings=config.test_settings
python manage.py test --settings=config.test_settings
```

Backend test settings use in-memory SQLite and a test cache; passing them does **not** prove PostgreSQL locking or concurrency. PostgreSQL concurrency requires an isolated local instance and `config.concurrency_settings`; see `AGENTS.md`. Docker, providers and deployment require separate verification.

## Design and scope

`jam-life.html` is the supplied static visual reference, not the production application or a source of real commercial data. The application uses self-hosted Vazirmatn fonts extracted from that reference. JamPlay Arena and Siege use server-authoritative snapshots; the canvas fit logic sizes the display independently from its high-DPI backing buffer. Visual captures and limitations are in `visual-qa/VERIFICATION.md`.

Prices and existing subscription policy remain unchanged; the town-hall discovery gate was removed at the owner’s request. A client-side logout/refresh race was fixed, but token storage and server revocation were not migrated. For unresolved decisions and the subscription-menu observation see `OWNER-DECISIONS.md`. Authoritative subscription details: `docs/SUBSCRIPTION_ARCHITECTURE.md`.

## JamPlay, buildings and Chub Shekan

The seven building families and ruin artwork in `frontend/public/jamplay/buildings/assets/` are displayed by reported level. New game profiles now begin at hall level 1 by owner request; existing accounts are not reset. The town hall no longer requires discovery points; an upgrade still costs coins and requires an available builder. Other buildings remain limited by the town-hall level. The existing level-based daily gift consequently yields 190 coins and 3 gems at level 1 rather than 270 coins and 3 gems at level 3; its formula was not changed. Opponent snapshots do not specify building levels, so their art uses a level-1 visual fallback.

`/play/chub-shekan` hosts the supplied browser game with keyboard/touch controls, sound and replay. Guests can play; signed-in users can see their actual game-wallet balance from `/api/games/profile/`. Game scores and rankings remain local to the browser/device and **do not credit the wallet**: owner-approved reward economics and server-side anti-abuse are still needed. There is no shared leaderboard. Clearing local storage removes the local records.

The embedded game runs in an opaque-origin script-only sandbox. Its parent handles only the three allowlisted, size/type-checked local game-record keys. The iframe cannot directly read parent localStorage or its DOM; this limits one exposure path but is not a comprehensive security review. Records remain untrusted and cannot authorize financial credit. The game fonts are embedded from the project's self-hosted Vazirmatn files so they load inside the sandbox. Browser storage may be unavailable; in that case records only survive in memory.

Current evidence and limitations: `visual-qa/wallet/VERIFICATION.md`. Earlier reports in `visual-qa/` describe historical states and are not release certification. The locked Next PostCSS dependency is overridden to the already-present 8.5.32. On 2026-12-14, both `npm audit` and `npm audit --omit=dev` reported zero vulnerabilities. This is a point-in-time JavaScript dependency check, not a security certification; see `OWNER-DECISIONS.md` for the Python audit-tool limitation and rerun audits before release.

## CI documentation inconsistency

`.github/workflows/ci.yml` exists and defines GitHub Actions jobs for backend checks/tests and frontend `npm ci`, tests, TypeScript, lint and build. The contradictory no-CI claim in `AGENTS.md` §7 was corrected. Existence of the workflow is not evidence that a GitHub run passed; local results are reported separately. The original test command failed on Node 20 because it attempted to run TypeScript directly. It now uses a small test-only loader backed by the existing TypeScript compiler; local `npm test` passed on Node 20.20.2 and Node 24.22.1. This is not proof of a hosted GitHub run.

## Latest owner requests — implementation status

The owner specified 1,000 coins = 1,000 toman for a later same-store discount funded by the seller, and approximately 80,000 monthly coins as a skilled-player target. Those facts alone do not define earning formulas or redemption safeguards. Game rewards, server-validated Chub Shekan scores, the weekly leaderboard and same-store redemption are **not implemented**. The account points panel does not issue rewards. See `OWNER-DECISIONS.md` for outstanding financial and security choices, proposed payment flow and session migration design.

The hall gate and visible discovery notice were removed; historical discovery data is retained. A short expandable start guide links to the base; it is not a fully state-tracked onboarding. The real order tracking screen shows the last recorded status event and can be manually refreshed. The seller dashboard has a six-item checklist derived from real server data; hours and delivery remain unverified, and some settings are still demo-only. Favourites, local curation, invitation links and complete subscription feature gating remain to be implemented and tested. Do not represent this package as launch-ready.

### Same-store discount clarification

The owner specified a 200,000-toman minimum full-price purchase to unlock the next discount at the same store, a 10% maximum per discounted purchase, and one coin per toman of discount; use of a discount locks the store again. `backend/commerce/discount_policy.py` contains tested arithmetic only, not transactional integration or a live offer. Current purchase confirmation does not record an amount and allows only one confirmed purchase per customer/store/day. Seller profitability cannot be guaranteed merely by a 10% cap; remaining choices and safeguards are in `OWNER-DECISIONS.md`.

## GitHub Pages (Jam-Life2)

Push to main deploys the static storefront. Run `npm ci --prefix frontend`,
`python pages/build.py`, then `npm run build --prefix .pages` to reproduce.
The generated tree is disposable; the normal Next server is unchanged.

With no API configured Pages uses sample stores and browser localStorage.
To connect Django, migrate the database, set PAGES_ORIGIN=https://mrosram.github.io
on Django, set the GitHub Actions repository variable NEXT_PUBLIC_API_BASE to
an HTTPS URL ending in /api (no final slash), then run Pages again.
The client checks the public stores endpoint at startup and every 30 seconds.
A mode change reloads the page. Demo orders are never submitted as real orders.
Signed-in users can approve a one-way snapshot to /api/auth/local-backup/
(GET retrieves the current user's snapshot; PUT replaces it). Authentication,
payments and seller/admin operations require the backend. This is not an
internet-offline installation. Static detail URLs use /Jam-Life2/store/?id=…
and similarly m, visit and order.
