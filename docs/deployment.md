# Git-connected Cloudflare Pages deployment

Production site: https://lofix.ng. Production API: https://api.lofix.ng.
Pushing to the configured production branch triggers publication. No separate
Wrangler upload or manual dashboard refresh is needed.

## Configure the existing Pages project once

- Connected repository: this frontend repository, not the backend repository.
- Production branch: main; automatic production deployments enabled.
- Build command: npm run build:cloudflare
- Build output directory: dist
- Root directory: repository root (or the frontend subdirectory for a monorepo).
- Production environment variable: VITE_API_URL=https://api.lofix.ng
- Keep secrets out of VITE_* variables; browser builds expose these values.

Cloudflare installs dependencies before its build command. build:cloudflare runs
all tests, then TypeScript and Vite production compilation, forcing the production
API URL, then writes dist/release.json. It contains the Git commit, clean/dirty
status and file hashes. Failure of a test or build stops this command.

## Each release

1. Review changes, including package-lock.json. Run npm run release:prepare locally
   to install locked dependencies, test and build. This does not publish anything.
2. Review and commit intended files. Do not commit .env or dist.
3. When ready to publish, push to main. This authorizes Cloudflare to deploy.
4. In Cloudflare Deployments, confirm the latest commit succeeds as Production.
5. Run npm run release:verify from your checkout of that same commit. It requires
   no local dist: it compares the published commit against HEAD and verifies the
   live HTML/JS/CSS hashes against the published build manifest. It does not compare
   local asset hashes, since Cloudflare and local build environments can differ.
6. Open lofix.ng and smoke-test registration error display, verification and login
   with an authorized test account. Asset verification does not prove delivery of
   email/SMS or browser cookie acceptance.

release:deploy is disabled for direct uploads and explains the Git workflow. Do
not use a second upload pipeline for this site. A plain npm run build does not
create the marker: Cloudflare must use build:cloudflare as configured above.

If release:verify receives HTML for release.json, the site likely serves a build
from the old command, or the custom domain points elsewhere. Check the deployed
commit, build command/logs and domain association. A failed verification does not
roll back an already published deployment. Use Cloudflare's previous successful
production deployment for rollback, and verify its commit afterward.

Reference: https://developers.cloudflare.com/pages/configuration/git-integration/

## Phased service launch

The public homepage and navigation read `GET /site/services`. Defaults are cleaning
ON, apartments OFF, and bills OFF. Admins manage the booleans at the dashboard's
`/service-visibility` route using `PATCH /site/services/:key`. Each update stores
the admin account ID and timestamp. Customer pages recheck within 30 seconds.

Stable landing pages remain accessible independently of promotion:
- `/home-services`: cleaning and household services.
- `/apartments`: accommodation and property overview; links to existing listings.
- `/bills`: utility service overview; links to existing checkout.

OFF only hides public promotion. It does not block URLs or APIs, change payment
providers to sandbox mode, or remove existing transaction history. No demo accounts
or sample transactions are created by these switches.

Deploy the backend settings model and apply its additive migration before enabling
admin controls in production. In the backend repository:
`node scripts/migrate-service-visibility.js` is the local migration command.
Production requires the existing migration credentials, a database backup, and
`node scripts/migrate-service-visibility.js --confirm-database lofix` under the
production environment. Follow the backend production runbook and schema checks.
The migration creates only the settings table and preserves existing saved toggles.

If settings cannot be retrieved, the customer frontend falls back to cleaning-only
promotion. An admin settings error is shown explicitly rather than offering
switches with invented values.

## Home care trades and agent operations

The home care extension adds plumbing, electrical repairs, carpentry/woodwork and
welding/metal repairs. All four default to `COMING_SOON`. Cleaning retains its
existing booking, payment and verification flow. The overall Cleaning & Home
Services homepage switch remains separate from individual trade availability.

Customer routes:
- `/home-care/request/plumbing` (also `electrical`, `carpentry`, `welding`):
  authenticated interest/request form. Coming-soon submissions are explicitly not
  bookings and collect no payment.
- `/home-care/requests`: own request list, updates, proposed appointment, assigned
  specialist and cancellation before acceptance.

Dashboard routes:
- `/home-care-services`: Hidden / Coming soon / Available for each trade.
- `/home-care-requests`: trade/status filters, coming-soon origin labels, customer
  updates, scheduling and assignment. Interest remains identifiable after launch.
- `/all-agents`: all Agent accounts, search and trade filters, per-trade verification,
  availability, coverage area and recent work across home care, cleaning and housing.
- `/agents`: existing account creation, suspension and cleaning verification. New
  accounts are no longer automatically enrolled as cleaners by default.
- `/agent`: work overview based on the signed-in agent’s specialisations.
- `/agent/home-care`: assigned trade jobs, accept/reject/start/complete actions.

An account can have multiple specialisations. `Agent` remains the authorization
role; trade verification is separate. Cleaning uses `CleaningAgent` as its source
of truth. Housing is an explicit classification; existing property permissions
and workflows are unchanged. Do not infer Housing from the Agent role alone.

`HIDDEN` blocks new requests; `COMING_SOON` accepts interest but blocks assignment;
`AVAILABLE` allows assignment to an active, verified account with a verified,
available matching specialty. Pausing a trade does not cancel already assigned
work. Offline agents can finish existing work; suspended/unverified specialists
cannot act on jobs until reviewed. Admins can cancel those jobs. Accepted work
cannot be reassigned; cancel and review the next step with the customer instead.
Updates/notes are customer-visible. Do not put private staff notes in them.
There is no new quote acceptance, online payment or automatic payout flow for
these trades. Assignment should follow customer agreement on scope and timing.

### Backend deployment order

1. Back up and verify the production database using the backend runbook.
2. Stage the reviewed backend release. Run only the additive migration:
   `node scripts/migrate-home-care.js --confirm-database lofix` with the established
   production migration environment and temporary credentials. For local development,
   use `node scripts/migrate-home-care.js`.
3. Run `npm run db:check` against the staged release (62 model tables expected at
   this revision), then activate it. The migration creates four new tables and
   seeds missing trade settings; reruns preserve saved states and existing data.
4. Deploy the customer and admin/agent frontends. Confirm all four trades remain
   Coming soon until operations are deliberately ready.

The API namespace is `/home-care`: public `GET /services`; authenticated
`POST/GET /requests`, `GET /requests/:id`, `POST /requests/:id/actions`; agent-only
`GET /agent/jobs` and `GET /agent/profile`; admin-only `/admin/services` and `/admin/agents` endpoints.
Request actions require the current `revision`; stale edits return 409. Submissions
use an account-scoped UUID to deduplicate retries. The backend enforces ownership,
roles, matching trade verification and lifecycle transitions inside transactions.

Backend checks: `npm test` and `node scripts/test-home-care-integration.js`.
The latter uses a disposable local MySQL database, checks concurrent requests and
assignments, and deletes only that generated test database afterward. It refuses
production and remote database hosts. No test transactions are created in live data.

Agent registration also accepts `specialisations` on the admin-only `POST /accounts`
request (for example `["CLEANING", "HOUSING", "PLUMBING"]`). The dashboard requires
at least one selection. The backend saves the account, optional cleaning profile,
and other selected specialties in one transaction. New profiles are unverified and
OFFLINE until reviewed; account verification does not imply trade verification.
Older admin clients may omit this field. No schema migration is required for this
registration enhancement. Agent overview includes pending cleaning and home-care
offer counts, with trade-filtered links to assigned work.
