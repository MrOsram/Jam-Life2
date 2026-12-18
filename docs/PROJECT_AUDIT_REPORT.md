# Project audit report — JAM (2026-11-21)

Scope: repository audit and cleanup, Kiri runtime setup, PostgreSQL migration, end-to-end
verification, and targeted fixes. Working tree was dirty on arrival; no commit, push, reset,
database drop, or volume deletion was performed.

Environment: macOS (Apple Silicon), Docker CLI 29.5.2, Compose v5.6.1, Kiri 0.2.2.
Local host runs Node 24.22.0. The backend container (Python 3.12) was used for all Django checks.

## A. Repository audit

### Overall health

The snapshot is functional: the backend builds and boots, all migrations apply on a fresh
PostgreSQL 16 database, the frontend builds and serves, and the full test suites pass on both
SQLite and PostgreSQL. Two runtime defects were found and fixed (see "Fixes applied").

`AGENTS.md` was treated as authoritative for governance. Where it conflicts with this snapshot,
the snapshot code was verified directly and the difference is reported instead of silently
"correcting" documentation.

### Backend

- Structure, module boundaries, and URL layout match `AGENTS.md` §3. 58 tables after migration.
- Django system checks: clean. Migration drift: none.
- 326 tests pass on SQLite (21 PostgreSQL-only skips) and 326/326 pass against real PostgreSQL
  (no skips) once the mock defect below was fixed.
- New in this snapshot: `commerce.0006`–`0010` (purchase amount, table requests, cooldown index,
  club terms revision), `discount_policy.py`, `payments/split_quote.py`. These implement data and
  pure calculations only; no discount, commission, or settlement money movement is live.
- No import errors, circular imports, or missing modules were found in the running stack.

### Frontend

- TypeScript strict check passes; ESLint reports 0 errors and 47 warnings (mostly `<img>` and
  `react-hooks/exhaustive-deps`); production build passes.
- 27 Node test-runner tests pass. The TypeScript test loader works on Node 24 (deprecation warning
  only). Tests previously failed locally only because `node_modules` was absent.
- All inspected pages return `200`: `/`, `/play`, `/panel`, `/panel/inperson`, `/subscriptions`,
  `/login`, `/offline`, `/health`, `/visit/1`.

### API and integration

- Frontend paths for games, commerce table requests, purchase QR, and in-person confirmation match
  `backend/*/urls.py`.
- The same-origin `/api` proxy previously redirect-looped on every endpoint (see fixes).
- Verified through the proxy: health live/ready, subscription catalog, public store directory,
  JWT `/auth/me/`, developer-context `POST /businesses/` (201), full table-QR flow.

### Security

- No secrets were printed or added. `.env` remains untracked; only a local `PUBLIC_FRONTEND_URL`
  line was appended for QR link verification.
- Admin authorization remains server-side; commission changes are restricted to superusers.
- Known, documented risks remain (JWT in `localStorage`, no refresh revocation). Not changed.

### Commerce and JamPlay

- Table QR: seller downloads a QR generated server-side from `PUBLIC_FRONTEND_URL` (fails closed
  to 503 when unset). Customer request, owner-scoped seller alert list, seller-entered amount, and
  customer status all work end-to-end.
- Confirmed purchases return `provider_verified: false`. The amount is a seller assertion, not a
  bank-verified payment — correctly labelled in the API.
- Six-hour rolling cooldown enforced (verified: repeat request returns `409 purchase_cooldown`).
  Idempotent reconfirmation with the same amount returns 200; a different amount returns
  `409 amount_mismatch`.
- Discount redemption, coin spending, 1% commission, ZarinPal QR payment, and settlement payout
  remain unimplemented and are not claimed. `discount_policy.py` and `split_quote.py` are pure
  calculators with no persistence.
- JamPlay: profile, catalog, progress, missions, achievements, friends, leaderboard, arena/siege
  endpoints respond; new profile starts at level 1.

### Fixes applied

1. `frontend/next.config.mjs` — removed the `/api/:path*` rewrite. It bypassed
   `app/api/[...path]/route.ts` and dropped the trailing slash, so every API call returned a
   301 loop (`server: gunicorn`, `Location: /api/.../`) and POSTs could never work. The route
   handler remains the single proxy and restores the slash.
2. `docker-compose.dev.yml` — set `build.target: builder` for the frontend. The runtime stage
   installs production dependencies only, so the `node_modules` volume lacked TypeScript and
   `next dev` installed packages at container start (106s first start, network-dependent). Now
   ready in 4.4s with no runtime install.
3. `backend/subscriptions/test_postgres_concurrency.py` — the mocked gateway returned the same
   authority for all 8 concurrent payments, violating the intentional
   `unique_nonempty_transaction_authority` constraint. The mock now issues unique authorities,
   matching ZarinPal. Assertions were not weakened. This was the only PostgreSQL-only failure.
4. `backend/commerce/services.py` — translated user-facing errors in the in-person/table-purchase
   flow to Persian (codes unchanged), per the project's Persian UI rule.
5. `.gitignore` — added `visual-qa/` and `backups/` (see B).

## B. Documentation cleanup

- Inspected 81 files in `docs/` (77 tracked + 4 new snapshot documents) and 297 files (34 MB) in
  `visual-qa/`.
- No byte-identical duplicate documents exist. Superseded/historical reports are distinct records;
  none was deleted, because each still carries project knowledge and `AGENTS.md` forbids removing
  documentation that records decisions or contracts.
- Canonical documents preserved: `SUBSCRIPTION_ARCHITECTURE.md`, `ADMIN_RBAC.md`,
  `ZARINPAL_PAYMENT_INTEGRATION.md`, `SUBSCRIPTION_NOTIFICATIONS.md`, `LEGACY_COMPATIBILITY.md`,
  `PAYMENT_AND_FINANCIAL_INTEGRITY_AUDIT.md`, deployment docs, and `docs/audits/*`.
- New owner/decision documents from the snapshot (`OWNER-DECISIONS.md`, `QR_PAYMENT_DESIGN_FA.md`,
  `ZARINPAL_SPLIT_REVIEW_FA.md`, `IMPLEMENTATION-STATUS-FA.md`) were kept intact and untracked.
- `.gitignore` additions, with reasons:
  - `visual-qa/` — local generated screenshots/reports (0 files tracked). Six MD5-duplicate groups
    exist, chiefly identical 390px panel captures produced while unauthenticated; they are
    re-creatable and are now ignored rather than deleted.
  - `backups/` — local `pg_dump` output may contain user data and must never be committed.
- `docs/` was deliberately **not** ignored: it is version-controlled canonical knowledge.
- No file was removed from `visual-qa/`; it remains on disk as local evidence.

Unresolved documentation conflicts: `AGENTS.md` §11's index omits the four new snapshot documents,
and `README.md` references `visual-qa/*/VERIFICATION.md`, which is no longer tracked under the new
ignore policy. Both were left for owner review rather than rewritten.

## C. Kiri setup

| Item | Value |
|---|---|
| Kiri | 0.2.2 (engine 27.5.1, linux/arm64) |
| Docker CLI | 29.5.2 |
| Active context | `kiri` (`unix:///Users/…/.kiri/run/docker.sock`) — already default |
| Compose | v5.6.1, file `docker-compose.dev.yml` |
| Containers | `polaris-jam-{backend,frontend,db,redis}-1` |
| Ports | frontend `3000->3000`, backend `8000->8000`; db/redis unexposed |
| Volumes | `polaris-jam_postgres_data`, `polaris-jam_redis_data` |
| Network | `polaris-jam_default` |

**Network constraint and workaround.** This machine cannot reach Docker Hub or BuildKit images
(`pull access denied`, auth endpoint returns `RBAC: access denied`), and PyPI is throttled.
`docker.arvancloud.ir` and `registry.docker.ir` are reachable mirrors. Local workaround, not
committed to the repository:

- Base images (`postgres:16-alpine`, `redis:7-alpine`, `python:3.12-slim`, `node:20-alpine`,
  `moby/buildkit:buildx-stable-1`) were pulled from the mirrors and re-tagged to their canonical
  Docker Hub names, so `Dockerfile`s and Compose needed no change.
- A dedicated buildx builder `jam-mirror` (docker-container driver, `buildkitd.toml` with
  `[registry."docker.io"] mirrors=["docker.arvancloud.ir"]`) was used via
  `docker compose build --builder jam-mirror`. The default `kiri` builder cannot see local images
  and hangs on blocked Docker Hub.

Health results: db and redis report `healthy` via their Compose healthchecks; backend
`/api/health/live/` = 200 and `/api/health/ready/` = `{"status":"ready","checks":{"database":"ok","cache":"ok"}}`;
frontend serves 200. All containers show 0 restarts. `docker compose down` + `up` preserved user,
purchase, and in-person rows (2|1|1 before and after).

Bind mounts: a file created in `frontend/` was immediately visible at `/app` in the container.
`:delegated` is accepted by Kiri without complaint.

## D. PostgreSQL

- Existing host PostgreSQL 18 contains a `jam` database with **0 tables** — no data to preserve.
  The Compose stack created a fresh `postgres:16-alpine` volume.
- Pre-migration backup: `backups/jam_pre_migration_2026-11-21.dump` (custom format, 796 bytes,
  `pg_restore --list` succeeded). The source database was empty, so the dump is a verified
  recovery point rather than a data migration.
- `showmigrations` before: all 45 migrations unapplied. `migrate --plan` inspected first; no
  duplicate numbers, no fake, no edited history.
- Applied all migrations including `commerce.0006`–`0010`, `businesses.0003`,
  `accounts.0004`, `games.0002`–`0003`, `payments.0004`, `subscriptions.0007`.
- After: 0 unapplied migrations, 58 public tables, `makemigrations --check` reports no changes,
  Django checks clean.
- Integrity: seeded catalog verified — basic 200,000 / professional 250,000 / premium 350,000 /
  gold 450,000 / seller_club 350,000 Toman, 30 days each. No credentials are recorded here.

## E. Tests and build results

| Check | Result | Details |
|---|---|---|
| Backend tests (SQLite) | PASS | 326 run, OK, 21 PostgreSQL-only skips |
| Backend tests (PostgreSQL) | PASS | 326 run, OK, 0 skips (separate test DB) |
| Django checks | PASS | `manage.py check`: no issues |
| Migration drift | PASS | `makemigrations --check --dry-run`: no changes |
| Frontend typecheck | PASS | `npx tsc --noEmit` exit 0 |
| Frontend lint | PASS | 0 errors, 47 warnings |
| Frontend tests | PASS | 27/27 |
| Frontend production build | PASS | `npm run build` exit 0 |
| PostgreSQL connectivity | PASS | readiness `database: ok`; 58 tables |
| Redis connectivity | PASS | `redis-cli ping` = PONG; readiness `cache: ok` |
| Container health | PASS | db/redis healthy; 0 restarts; no error logs |
| Compose config validation | PASS | base and prod `config --quiet` exit 0 |
| Integration checks | PASS | proxy health/catalog/auth, POST business 201, QR request→confirm→status, cooldown 409, amount mismatch 409 |

`visual-qa` capture scripts were not re-run; screenshots were treated as historical evidence.

## F. Remaining issues

### High

1. **Plan feature gating is not implemented** (`backend/commerce`, `backend/businesses`).
   Online ordering, analytics, and customization are not restricted per plan; only menu/club
   access and Basic's 80-product limit are enforced. Owner-approved but open. No gate was added
   in this audit because rollout/tests are required.
2. **Order-bound QR payment and settlement payout do not exist.** `split_quote.py` only quotes;
   `discount_policy.py` only calculates. Merchant amounts are seller assertions. Needs provider
   contract, idempotent intent, reconciliation, and owner decisions before implementation.

### Medium

3. **English error messages remain in unrelated commerce/order services**
   (`backend/commerce/services.py`, e.g. order/agreement/invoice validations). They are shown to
   users. The in-person flow was translated; the rest needs a focused, tested pass.
4. **No backend/frontend healthchecks in `docker-compose.dev.yml`.** Health was verified by HTTP
   only. Adding probes would improve operability but was outside the minimal change.
5. **Docs index drift.** `AGENTS.md` §11 does not list the four new snapshot documents, and
   `README.md` points at now-ignored `visual-qa` reports. Owner review needed before editing
   canonical governance text.
6. **Known security posture unchanged:** JWT in `localStorage`, no refresh revocation/logout
   blacklisting, Vazirmatn/next config as-is. Explicitly out of scope per `AGENTS.md` §5.

### Low

7. `OwnedBusinessListView` runs three per-business readiness queries (N+1) in
   `backend/commerce/views.py`.
8. `SellerTableConfirmView` defines a serializer class inside the request handler.
9. 47 frontend lint warnings, including unused `error` params in `components/ui/input.tsx` and
   missing effect dependencies in `visit-page.tsx`.
10. Root `package.json` declares unused `jsdom`/`@testing-library/jest-dom`; not removed to avoid
    changing tooling without justification.
11. Six MD5-duplicate screenshot groups in `visual-qa/` reflect unauthenticated 390px renders.
    Retained as local artifacts.

### Informational

12. Docker Hub and PyPI are unreachable/throttled from this machine; image builds depend on the
    local mirror/retag workaround described in C.
13. `backend/test_settings.py` (root) remains non-canonical; `config.test_settings` was used.
14. Staging execution channel (Render Free migrations/admin/bot) and scheduler ownership remain
    open owner decisions.

## G. Final git status

Branch `main`, working tree dirty (81 changed/untracked entries, unchanged from the snapshot plus
this audit's edits). Nothing was committed or pushed.

Files changed by this audit:

- Modified: `.gitignore`, `docker-compose.dev.yml`, `frontend/next.config.mjs`,
  `backend/commerce/services.py` (Persian messages),
  `backend/subscriptions/test_postgres_concurrency.py` (unique mock authorities).
- Added: `docs/PROJECT_AUDIT_REPORT.md` (this report).
- Ignored/local only: `backups/jam_pre_migration_2026-11-21.dump`, `visual-qa/`, and a local
  `PUBLIC_FRONTEND_URL` line in `.env`.
- Deleted: none.
- Pre-existing modifications and untracked files from the snapshot were left untouched.
