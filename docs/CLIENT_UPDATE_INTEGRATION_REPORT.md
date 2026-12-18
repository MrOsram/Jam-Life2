# Client update integration report — JAM (2026-11-21)

Selective integration of the client ZIP snapshot in `jam/` into the audited project on
branch `main`. Nothing was reset, replaced, committed, or pushed; database rows, volumes,
owner decisions, and unrelated work were preserved.

Environment: Kiri 0.2.2 (active Docker context), Compose v5.6.1, containers
`polaris-jam-{backend,frontend,db,redis}-1`. Backend checks ran in the Python 3.12 container;
PostgreSQL tests ran against an isolated `test_` database on the Compose `db` service.

## 1. Selective integration

| Client request | ZIP source | Current project file | Status | Behavior changed | Tests |
|---|---|---|---|---|---|
| Rewrite-only API proxy with Django trailing slash | `jam/frontend/next.config.mjs` | `frontend/next.config.mjs` | Integrated | `/api/:path*` → `${API_INTERNAL_URL}/api/:path*/`; `/api/media-proxy/:path*` → `/media/:path*` | GET/POST/PATCH/auth/media/404 checked through `:3000` |
| Remove duplicate proxy handler | `jam/frontend/app/api/` (absent) | `frontend/app/api/[...path]/route.ts` | Removed | Deleted the handler and empty `app/api` directory; rewrite is the only proxy | Same proxy checks above |
| Business address model | `jam/backend/businesses/models.py` | `backend/businesses/models.py` | Integrated | Added `address_text = models.TextField(blank=True)` | `AddressTests` |
| Serializer field | `jam/backend/businesses/serializers.py` | `backend/businesses/serializers.py` | Integrated | `address_text` in `BusinessSerializer` input/output | `AddressTests` |
| Migration `0004_business_address_text` | `jam/backend/businesses/migrations/0004_...` | same path | Integrated and applied | Adds nullable-safe text column (blank default) | `showmigrations`, live schema |
| Seller business type | `jam/frontend/lib/commerce.tsx` | `frontend/lib/commerce.tsx` | Integrated | `address_text?: string` on `SellerBusiness` | `tsc`, browser panel check |
| Seller API data | (not present in ZIP) | `backend/commerce/views.py` | Completed | Seller list now returns `address_text`; without this the panel could never show it | `test_seller_business_list_includes_the_qr_address` |
| QR address label | `jam/frontend/app/panel/inperson/page.tsx` | same path | Integrated | Shows `نشانی روی برگهٔ QR` only when the address is non-blank | Browser check |
| Reference HTML | `jam/frontend/public/reference-jam-life.html` | same path | Copied | Additional static artifact only; homepage untouched | Production build |
| Remove `visual-qa/` | client instruction | `visual-qa/` | Removed | Deleted 297 generated files (~34 MB); ignore rule retained | `git status` |
| `visual-qa/` in `.gitignore` | client instruction | `.gitignore` | Confirmed | Rule added by the previous audit; still present | `git status` |

Additional hardening in the same scope:

- `.gitignore` now ignores the extracted client snapshot (`/jam/`) and keeps `backups/`.
- `frontend/tests/ts-loader.mjs` resolves extensionless relative imports and `@/` aliases so
  app modules can be unit-tested directly.

## 2. API proxy architecture

**Previous:** a catch-all route handler (`app/api/[...path]/route.ts`) forwarded requests with
`fetch`, joined path segments, appended one slash, copied a fixed header list, streamed bodies,
and set cache headers.

**Now:** a single `rewrites()` rule in `next.config.mjs`. Next's rewrite engine forwards the HTTP
method, request body stream, query string, `Authorization`, cookies, and other headers, and pipes
the upstream status and headers back. The destination ends with `/`, which is what Django's
`APPEND_SLASH` needs and what avoids a 301 for POSTs. `skipTrailingSlashRedirect` keeps Next from
redirecting `/api/x` before the rewrite runs.

Verified through `http://localhost:3000`:

- Both `/api/health/ready` and `/api/health/ready/` return `200` (no redirect; Next normalizes the
  captured path, so the destination never doubles the slash).
- `GET /api/subscriptions/products/` → 200 JSON; query strings (`?page=1`, `?search=...`) reach Django.
- `GET /api/auth/me/` without a token → 401 with Django's JSON body and `WWW-Authenticate`.
- `GET /api/auth/me/` with a Bearer token → 200 (Authorization preserved).
- `POST /api/businesses/` JSON → 201 with the submitted body; `PATCH` → 200 with the changed field.
- Multipart `PATCH` logo upload → 200 (request body streaming works for binary uploads).
- `DELETE`/`PUT` exposed by the same rewrite (method-agnostic); `GET` 404 → Django JSON 404.
- No `Location` header or backend-host redirect was observed on any POST.
- Media: `/api/media-proxy/<path>` → 200 `image/png` with `Cache-Control: public, max-age=86400`.

**Caching:** Next's `headers()` does not apply to external rewrites (tested; no header emitted).
The documented invariant is therefore enforced at the source by
`backend/config/middleware.py::CacheHeadersMiddleware`: `/api/*` responses are `no-store`
(overriding any permissive upstream value) and `/media/*` responses default to
`public, max-age=86400`. Verified through the proxy for API and media.

**Duplicate handler:** removed. `frontend/app/api/route.ts` no longer exists, so exactly one
authoritative proxy path remains.

## 3. Business address

- **Model:** `Business.address_text = TextField(blank=True)`.
- **Migration:** `businesses/0004_business_address_text`, dependent on `0003`, adding one
  `TextField(blank=True)`. The column did not exist in PostgreSQL before this change.
- **Backup before migration:** `backups/jam_pre_address_2026-11-21.dump` (custom format, 223 KB,
  `pg_restore --list` returned 549 entries). Source rows before/after: 2 users, 1 subscription
  purchase, 1 in-person purchase — unchanged.
- **Migration result:** applied once (`businesses.0004`); 0 unapplied migrations; 46 total;
  `makemigrations --check` reports no drift. PostgreSQL column: `text`, `NOT NULL`, default `''`.
- **API:** `BusinessSerializer` accepts and returns `address_text`; `OwnedBusinessListView`
  (`GET /api/commerce/businesses/`) returns it for the seller panel. Owner scoping is unchanged:
  another user's PATCH returns 404 and leaves the address intact.
- **Public boundary:** `PublicMenuSerializer` was not changed; the address is not added to public
  menu JSON.
- **Frontend:** `SellerBusiness.address_text?: string`; the in-person panel renders
  `نشانی روی برگهٔ QR: …` beside the QR only when the trimmed value is non-empty, so an empty
  address produces no broken element. QR payload, download, and verification are untouched.
- **Live verification:** created a business with an address → GET returned it and the seller list
  returned it; the browser (real seller session) rendered the QR `<img>` plus the address line with
  zero console errors. Test data and the uploaded test logo were then deleted; the address of the
  existing audit test business was restored to its previous empty value.

## 4. Homepage hydration fix

**Actual root cause:** availability was computed with `Date#getHours()/getMinutes()` in the
component tree, so the server used the container's UTC wall clock while the browser used the
visitor's local clock (Tehran). At 19:45 UTC the bakery rendered `سفارش می‌پذیرد`; at 23:15 Tehran
the client rendered `امکان پیش‌سفارش`. A second, rarer cause was the server and client each calling
`new Date()` independently, so a request straddling an opening/closing minute could also disagree.
This was reproduced in headless Chrome before changing code (`Hydration failed because the server
rendered text didn't match the client`).

**Fix (deterministic, no suppression):**

1. `frontend/lib/data.ts` — `openState` now requires an explicit `Date` and converts it to
   **Asia/Tehran** wall-clock minutes via `Intl.DateTimeFormat` (`storeMinutes`). The runtime
   timezone no longer influences the result.
2. `frontend/lib/clock.tsx` — `NowProvider` receives one serializable timestamp from the server
   boundary and uses it for the first client render; after mount it refreshes every 30 s.
3. `frontend/app/layout.tsx` — creates that timestamp per request (`Date.now()`) and is
   `force-dynamic`, so a build-time value can never be baked into the layout.
4. `frontend/lib/use-store-open.ts` — `useStoreClock` / `useStoreOpenState` read the shared
   snapshot. Store cards, cart, checkout, search, store page, digital menu, and repeat-purchase
   cards now use it instead of implicit `new Date()`.
5. `availabilityLabel(open)` centralizes the two Persian labels so SSR and hydration render the
   exact same string for the same state.

No `suppressHydrationWarning`, no client-only homepage, no hardcoded availability, and opening
hours data is unchanged.

**Tests added** (`frontend/tests/store-hours.test.ts`, 8 cases): Tehran conversion for fixed UTC
instants, open at the opening minute, closed at the closing minute, next-opening vs tomorrow,
midnight-crossing shifts, `24:00` closing, identical label for the same timestamp, exact Persian
strings.

**Browser console result:** `/`, `/search`, and `/visit/1` loaded in headless Chrome (CDP) with
`NO_HYDRATION_ERROR` and no console errors. The SSR HTML contains the same labels the hydrated DOM
shows; the bakery correctly reads `امکان پیش‌سفارش` at 23:xx Tehran.

## 5. Regression test results

| Check | Result |
|---|---|
| Backend tests on PostgreSQL | PASS — 335 ran, 0 failed, 0 skipped |
| Backend tests on SQLite | PASS — 335 ran, 21 PostgreSQL-only skips |
| Django system checks | PASS — no issues |
| Migration state | PASS — 46 applied, 0 unapplied, no drift |
| Frontend typecheck (`tsc --noEmit`) | PASS — exit 0 |
| Frontend lint | PASS — 0 errors, 47 pre-existing warnings |
| Frontend tests | PASS — 35/35 |
| Frontend production build | PASS — exit 0 (all routes dynamic) |
| API proxy GET | PASS — 200, trailing and non-trailing |
| API proxy POST/PATCH/multipart | PASS — 201/200/200, body preserved, no redirect |
| Authenticated GET (JWT) | PASS — 200 |
| Business address API | PASS — defaults empty, persists, owner-scoped, returned to seller |
| QR address display | PASS — headless Chrome with a real seller session, QR + label, no console errors |
| Homepage hydration | PASS — no hydration error on `/`, `/search`, `/visit/1` |
| Kiri runtime | PASS — active context, all containers up, db/redis healthy, 0 restarts |
| Commerce QR endpoints through proxy | PASS — QR 200, seller alerts 200, customer status 200, cooldown 409 (expected), unauth 401 |

Notes:

- Test counts grew from 326 to 335 backend (5 cache-header, 3 address, 1 seller-list tests) and 27
  to 35 frontend (8 opening-hours tests). No existing assertion was weakened or removed.
- The cooldown 409 is intentional business behavior, not a failure.
- The production build overwrites `.next` used by `next dev`; the dev frontend was restarted
  afterwards and re-verified.

## 6. Final git status

Branch `main`; working tree dirty; **no commit or push**.

**Modified by this integration:** `.gitignore`, `AGENTS.md`, `frontend/next.config.mjs`,
`frontend/app/layout.tsx`, `frontend/app/cart/page.tsx`, `frontend/app/panel/inperson/page.tsx`,
`frontend/lib/data.ts`, `frontend/lib/commerce.tsx`, `frontend/lib/use-store-open.ts`,
`frontend/components/features/{store-card,cart-box,digital-menu-page,store-page,home-parts,search-page,checkout-page}.tsx`,
`frontend/tests/ts-loader.mjs`, `backend/businesses/{models,serializers,tests}.py`,
`backend/commerce/{views,tests}.py`, `backend/config/{settings,tests}.py`,
`docs/deployment/{STAGING_OPERATIONS,STAGING_PREPARATION}.md`.

**Added:** `backend/config/middleware.py`,
`backend/businesses/migrations/0004_business_address_text.py`,
`frontend/lib/clock.tsx`, `frontend/tests/store-hours.test.ts`,
`frontend/public/reference-jam-life.html`, `docs/CLIENT_UPDATE_INTEGRATION_REPORT.md`.

**Deleted:** `frontend/app/api/[...path]/route.ts` (and the now-empty directory), the entire
`visual-qa/` tree (297 generated files; ignored).

**Ignored/local only:** `jam/` (client snapshot), `backups/` including
`jam_pre_address_2026-11-21.dump`, and a copy of the removed proxy handler retained for rollback.

**Untracked/pre-existing:** all other snapshot modifications and untracked files remain untouched;
the four owner/decision documents and previous audit report are unchanged. No unrelated changes
were reverted.
