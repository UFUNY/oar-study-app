# OAR Study

A free, independent study website for the Officer Aptitude Rating (OAR). It includes email/password accounts, durable study history, lessons, flashcards, subject charts, dark mode and a sectioned practice exam. The same account API runs locally on Node/SQLite or on a hosted Worker with a managed D1 database. No paid API, external font, analytics service or package download is required.

**This is independent preparation, not an official Navy test or an audited production service.** The OAR itself must be administered through an authorized testing location. No official question bank, adaptive scoring model, pass prediction, or admissions guarantee is included. Email verification and password recovery are implemented; the live Brevo connection was configured and its delivery-check email confirmed in the owner's Inbox on December 22, 2026. Other deployments need their own sender settings; see [EMAIL_SETUP.md](EMAIL_SETUP.md).

## Run locally

Requirements: an existing **Node 24+** runtime with `node:sqlite`. Development used Node 24.22.3 on Windows. No dependencies need installing; do not run `npm install` for this project.

From the project directory in PowerShell:

```powershell
$env:PORT = '4173'
node server.mjs
```

Open **http://127.0.0.1:4173/**. The process binds only to `127.0.0.1`; it does not expose the app to your LAN. `localhost` is also permitted, but use the same hostname consistently because cookies are host-specific. The default without `PORT` is 3000.

The direct command occupies its terminal until stopped. For a local preview that leaves that terminal available, use the already installed Node executable in a hidden background process:

```powershell
$runtime = (Get-Command node).Source
$previewProcess = Start-Process -FilePath $runtime -ArgumentList 'server.mjs' -WorkingDirectory (Get-Location).Path -WindowStyle Hidden -PassThru
$previewProcess.Id
```

Set `PORT` first as above. Keep the returned process ID and stop **that process only** when finished. Do not launch a second server on the same port. The agent's preview may already occupy 4173; use it instead of starting another process. No firewall change, tunnel, or network exposure is needed.

If Node is not on your own terminal's PATH, use the absolute path to an existing Node executable. A bundled runtime was available in the development session, but its WindowsApps path is machine-specific. No runtime was installed by this project.

### Preview troubleshooting

- A blank page usually indicates a missing JavaScript module or a stopped/stale server. Check the browser Network/Console panel and run `node smoke.mjs` against the running preview.
- Restart the existing preview process after changing **server.mjs**. Frontend edits need only a reload. A running Node process does not automatically reload route changes.
- The server explicitly allows each public file, including `questions.js`, `bank.js`, `extended.js`, `curriculum.js`, `teaching.js`, and `gears.svg`. Integration tests request all of them. Files outside that allowlist, including `.data`, are not served.
- Gear artwork is original UTF-8 SVG, served as `image/svg+xml`. XML validity and the image response were checked after correcting an encoding error.
- If you see `EADDRINUSE`, another preview is still running. Do not terminate unrelated Node processes.
- An isolated tool sandbox may not share browser loopback connectivity. Development used an approved process outside that sandbox, still bound to loopback. Changing security settings is not required.

## Study features

| Area | Implemented behavior |
| --- | --- |
| Dashboard | OAR explanation, all three official subject areas, lesson-completion totals, recent answers and direct study links |
| Study library | 26 lessons: 11 math, 5 reading/reasoning, 10 mechanical; each includes a teaching sequence, three worked examples, a common-mistake note, and subject practice |
| Practice | Subject and topic filters, 5/10/20/30-question sessions, untimed or study sprints, untried questions, missed/assisted review |
| Solutions | A worked explanation for every item; an explicit stuck/solution button records an assisted answer, excluded from unassisted accuracy |
| Flashcards | 26 subject-filterable recall cards with reveal/hide and next controls |
| Final practice | Three timed sections, locked submissions, deferred ordinary correctness, explicit assisted solutions, per-subject results and expandable worked review |
| Progress | Saved recent answers, assisted counts, subject accuracy, weak-subject suggestion, lesson completion and recent worked explanations |
| Recovery | Unfinished question sessions and scratchpad notes resume after reload in the same browser tab; wall-clock deadlines remain in force |
| Accounts | Email/username/password registration, email/password login, server-side sessions, logout, persistent records, verification/resend and email password reset when a sender is configured |
| Owner | Explicit operator-provisioned access to aggregate registration and activity counts |

The public `/` page contains marketing information and sign-in/create-account actions. The study desk at `/app` requires an account. Registration asks for email, username and password; the profile page saves a display name and shows the actual email-verification status. Flashcard position is not persisted. Theme preference is device-local, follows system preference initially, and can be changed with the Light/Dark control.

All saved answered items are archived on the server. The most recent **500** load into the study desk for quick missed/untried filters; History pages through older answers. Subject bars use lifetime server totals, with assisted answers excluded from unassisted accuracy. Correctness is client-submitted for learning, not trusted examination evidence. Unique event IDs prevent duplicate answers when retrying or saving from multiple tabs. Lesson lists still use the most recently saved list. Requests are serialized within a tab, failed saves show a retry banner, and sign-out waits for pending saves. The pending-answer/report outbox is tab-local: keep the tab open and retry if the server is unavailable.

The unfinished session draft is tab-local, scoped to the current username, and cleared on sign-out/account change. It is not a cross-device unfinished-exam resume system. Completed practice/exam reports, including unanswered items, are stored separately on the server and can be reviewed after signing in elsewhere. History currently lists the latest 100 reports; older reports remain stored but do not have a UI pagination control. Timed sections can expire while away; returning applies the wall-clock deadline. Browser storage restrictions can prevent local draft/outbox saving.

## Real content counts and limits

There are **3,492 original practice questions**:

| Domain | Questions |
| --- | ---: |
| Math skills | 1,573 |
| Reading comprehension | 692 |
| Mechanical comprehension | 1,227 |
| **Total** | **3,492** |

These are not 3,492 independently authored official-style exam items. The bank contains:

- 64 foundation questions, including repeated numerical patterns.
- 224 original numerical variants across 28 math/mechanics families.
- 2,160 new numerical variants across 36 families, each with three problem forms (direct calculation, rearrangement or transfer).
- 360 supplemental numerical variants across 15 families: inequalities, quadratics, factoring, circles, surface area, tables, polynomials, compound percentages, scaled units, momentum, friction, heat, inclined planes, switches and center of mass.
- 64 short reading exercises across 8 repeated reasoning families and 8 contexts.
- 600 paragraph-length reading variants across 12 repeated reasoning families, with changed contexts and facts. These are not 600 independently authored passage structures.
- 16 questions on 8 individually authored paragraph-length passages.
- 4 original mechanical schematics with descriptive SVG alternatives.

Every prompt and ID is distinct. Numerical variants and reworded reading contexts intentionally repeat methods. Distractors and difficulty are not psychometrically calibrated. Topics follow the published Navy overview: arithmetic, algebra, geometry, probability/data; passage evidence and inference; forces, simple machines, gears, fluids/gases, electricity, weight distribution and engines. “Thinking” is taught through reading and reasoning strategies, **not described as a fourth OAR subtest**.

The 26 lessons have three worked examples each, step-by-step guidance and common mistakes. They remain an introductory curriculum, not an exhaustive textbook. Broader calibrated difficulty progression, more independently authored long passages, and a wider range of diagram-based mechanics would strengthen it. No test outcome or exact current item coverage is guaranteed.

### Practice exam format

Our full mock uses the historical fixed-form structure in the Marine Corps-hosted overview:

| Practice section | Items | Timed work |
| --- | ---: | ---: |
| Math skills | 30 | 25 minutes |
| Reading comprehension | 27 | 25 minutes |
| Mechanical comprehension | 30 | 15 minutes |
| **Total** | **87** | **65 minutes** |

Instructions, section transitions and review make this approximately a 1–2 hour study sitting. Section-transition time is untimed. The Navy's current FAQ gives a general OAR administration window of roughly 1–2 hours and describes adaptive tests with variable item counts; **this historical fixed-form preset is not a claim about current APEX section lengths**. Other published prep sites use different clocks. Confirm actual administration details with your recruiter/test administrator.

Answers lock when submitted. Ordinary submissions do not reveal correctness until final results. The explicit solution button is a learning accommodation and records assisted review; it is not a feature of the real exam. Finish-early and timed expiration mark remaining items unanswered in the session report. Results are raw correct counts and percentages, with no conversion to the official OAR score scale. The current app selects a fixed randomized bank, not an adaptive examination. Within sessions it rotates across subjects (for mixed practice) and question families to reduce repetitive runs of one template. “How the OAR works” explains APEX, locked answers, variable length, general duration and calculator rules with official links. Supporting algebra and physics coverage is not a guarantee that every listed topic appears on an actual administration. Use paper/the provided scratchpad rather than a calculator.

## Accounts and security

Data is stored in **`.data/app.sqlite`**, with SQLite WAL/SHM sidecars where applicable, relative to the process's working directory. Start the server and provision command from the same project/data directory. Public files are resolved relative to the application code, independently of that data directory.

Implemented protections:

- Per-account random 16-byte salts and established asynchronous `scrypt` password derivation (64-byte result, N=32768, r=8, p=3). At most two derivations run concurrently; overload returns 503. Legacy hashes are upgraded on successful login. Plaintext passwords are not stored.
- Timing-safe comparison of derived password hashes; a dummy derivation is performed for unknown emails.
- Random 32-byte session tokens; only SHA-256 digests are stored server-side. Seven-day absolute expiration, server-side logout revocation, and periodic expired-session cleanup.
- `HttpOnly`, `SameSite=Strict` session cookies; production mode adds `Secure`. Local HTTP mode omits `Secure` so loopback development works.
- Prepared SQLite statements, fixed static-file allowlist, CSP, `nosniff`, no-store responses, and origin/fetch-site checks on writes.
- Local Host validation, bounded request body and progress size, registration validation, and a 12–128-character password policy.
- Database-backed registration/login limits: **30 attempts per IP and 15 per email per 15 minutes**, including successful attempts. Limits survive process restarts and return HTTP 429 with `Retry-After: 900`. Node uses the remote socket IP; the Worker uses Cloudflare's platform-provided client IP. Untrusted forwarded headers are not used.
- Single-use email tokens stored as digests, with 24-hour verification/30-minute recovery expiry, request limits, explicit verification confirmation and session revocation on reset. Recovery preserves study records and sends a password-change notification.
- Owner authorization uses a separate `owners` table keyed by an operator-created random user ID; a matching email address gives no owner privilege.

### Provision the owner locally

No owner is seeded, and no real owner password or hosted-service credential is committed or configured. Provision the owner through the local terminal using an email you control and a fresh username. The command refuses to promote any existing public registrant, including one using the intended owner email.

In PowerShell, prompt for the credentials rather than typing a password into shell history:

```powershell
$ownerCredential = Get-Credential -Message 'New local OAR owner: email and a 12–128 character password'
$env:OWNER_EMAIL = $ownerCredential.UserName
$env:OWNER_PASSWORD = $ownerCredential.GetNetworkCredential().Password
$env:OWNER_USERNAME = 'site_owner'
try {
    node provision-owner.mjs
} finally {
    Remove-Item Env:OWNER_PASSWORD -ErrorAction SilentlyContinue
    Remove-Item Env:OWNER_EMAIL -ErrorAction SilentlyContinue
    Remove-Item Env:OWNER_USERNAME -ErrorAction SilentlyContinue
    $ownerCredential = $null
}
```

The password is temporarily present in the child process environment, so run this only on a trusted machine. The provisioner creates a new account and inserts its owner record in a transaction. It can initialize a fresh database; normal server startup applies the current schema additions. Then sign in through the site's normal login form. The Owner tab appears only for a provisioned owner; direct API access is also checked server-side.

If an email was publicly registered already, choose another operator-controlled email. Do not automatically promote the public account. There is no web-based owner claim, fallback password or email-match authorization. No real owner was provisioned during development; automated tests use temporary databases and synthetic accounts.

### Owner metrics and privacy

`GET /api/dashboard` requires an authenticated provisioned owner and returns:

- **Registered accounts**: all rows in the persistent users table, not current visitors.
- **Recent signed-in accounts**: distinct accounts whose unexpired sessions made a request in the last five minutes.
- **Approximate recent guest sessions**: random browser-session cookie identifiers seen within five minutes, stored only as hashes in a bounded in-memory map per running process/isolate. The guest cookie has no `Max-Age`/`Expires`; no IP analytics or persistent guest-activity table is created.

The open frontend calls `/api/me` initially and every **60 seconds**, for guests as well as signed-in users, keeping recent activity fresh. Login removes that guest identifier from the guest map. Guest records expire after five minutes of no requests and are cleared on server restart. Dashboard counts refresh on entry or through its Refresh button. On distributed Worker hosting, guest counts are isolate-local and can undercount or vary by request; they are not a global visitor total. Registered/recent signed-in counts use the shared database.

These are **recent activity counts, not live connections, people, concurrent sockets, or exact unique visitors**. Browser background throttling, cookie clearing, different browsers, shared accounts, bots, duplicated sessions, and restarts affect estimates. A browser may restore session cookies; an identifier can be reused, but its activity history is not stored beyond the short memory window. Signed-in activity times are part of the normal persistent session table.

### Production and email-verification limitations

The account/history flows are tested, but this is a small independent application, not a security-audited service. In particular:

1. **Email needs an approved sender.** Registration begins unverified. Verification and recovery are implemented and tested with synthetic inboxes, but real delivery requires a configured email provider and sender approval. The live UI accurately reports setup pending until configured. Account deletion/export UI, MFA and session-management UI remain absent. See [EMAIL_SETUP.md](EMAIL_SETUP.md) for the approved free Brevo path, quotas, sender-replacement limitations and secret setup.
2. **Abuse protection has limits.** Database-backed IP and account limits survive restarts. Shared networks share an IP bucket. The local Node adapter behind a proxy sees the proxy address and intentionally ignores `X-Forwarded-For`; use the hosted platform adapter or a reviewed trusted-proxy configuration. Distributed attackers, account lockout abuse and capacity limits still require monitoring and an operational response. Expired buckets are periodically cleaned.
3. **Capacity is not load-tested.** Password derivation is asynchronous and concurrency-bounded; SQLite operations in the local adapter are synchronous. Hosted D1 calls are asynchronous. Worker CPU/memory and database plan limits apply; do not infer unlimited capacity from passing functional tests.
4. **Transport must be HTTPS publicly.** Production startup requires `NODE_ENV=production` and an `APP_ORIGIN` beginning with `https://`, sets Secure authentication cookies and HSTS, and rejects mismatched origins. This does not provision TLS. A trusted TLS reverse proxy must forward to the loopback backend and preserve the external Host header for write-origin checks. Validate your exact proxy setup before launch.
5. **Storage needs protection.** The SQLite file is not application-encrypted. Use restricted OS permissions, suitable disk protection, a private persistent volume, tested backups/restores and a retention/deletion policy. Do not serve `.data` through a static host or commit it. Do not run multiple unsynchronized replicas against separate copies of the database.
6. **Progress is a learning record, not trusted exam evidence.** It is client-submitted. Saved answers and finished reports are durable; unfinished drafts and failed-save outboxes remain tab-local. Lesson completion lists use last-write-wins saving. Recovery depends on access to the registered email and a functioning provider; there is no manual identity-recovery process.
7. **Operational readiness is incomplete.** Add lifecycle supervision, structured privacy-safe logs, alerting, accessibility review with assistive technology, legal/privacy notices appropriate to your audience, deployment tests and incident procedures. Content needs continued expert review and source rechecking.

## Backend and hosting requirements

Accounts and the user-count dashboard require a backend and persistent database. GitHub Pages alone cannot run them. This repository supports two adapters sharing `backend/api.mjs`: a Node 24 HTTP server with local SQLite, and a Cloudflare Worker with managed D1 storage. The approved Sites project is `oar-study-navy`; deployment status and actual hosted checks are recorded in TESTING.md. Its project ID is configuration, not a secret. Hosting source credentials are temporary and never saved in this repository.

For managed hosting, `node hosting/build.mjs` emits `dist/server/index.js` with all public assets embedded. No dependency installation is needed. `.openai/hosting.json` binds D1 as `DB`. The versioned SQL in `drizzle/` must be applied by the managed deployment system before serving requests; the Worker does not create tables per request. Keep build output, archives and hosting checkout out of Git. Updates must preserve the same managed database binding. Test backup/restore and establish retention before depending on the service for irreplaceable records.

For a conventional Node deployment, use persistent private storage (`DATA_DIR`, default `.data`), TLS termination, process supervision and tested backups. `PORT` selects the port; `HOST` defaults to loopback. Production requires `NODE_ENV=production` and the exact external HTTPS `APP_ORIGIN`. Owner credentials are needed only during operator provisioning. Never copy the preview database into source or serve it as an asset. Hosting may have service limits/costs even though the app has no paywalls or paid runtime dependencies.

**Hosted owner access is closed by default.** The local provisioner operates on local SQLite only. Hosted provisioning supports either an explicit existing account ID or a fresh email invitation, using a short-lived operator secret. It refuses a second different owner and never promotes an existing public account by matching email. The live `site_owner` identity was provisioned by the operator on December 22, 2026 and sent a password-setup link; its random initial password was discarded. All temporary operator settings were removed and the endpoint disabled again. The recipient chooses their own password through email recovery. See [EMAIL_SETUP.md](EMAIL_SETUP.md) for the procedure; never request an owner's password in chat. Both owner and ordinary-user authorization are tested.

Live website: [OAR Study](https://oar-study-navy.handymulberry128.chatgpt.site). The managed deployment uses HTTPS and a persistent D1 database. It is separate from the loopback preview and its accounts/data.

## Tests and verification

Run the dependency-free automated suite:

```powershell
node --test
```

`accounts.test.mjs` launches a short-lived isolated server on loopback port 4174, creates a database in the OS temp directory, and removes that test directory afterward. It checks public modules/SVG serving, registration/login/logout, saved progress and lesson completion, hash/token storage, cross-origin rejection, owner provisioning/refusal to promote public users, dashboard authorization/counts, guest heartbeat de-duplication, invalid progress and authentication rate limiting. It does not create test users in the preview database.

`content.test.mjs` checks all 3,492 unique IDs/prompts, distinct choices and valid keys, solution presence, counts, 224 generated numerical keys against independent mathematical evaluators, and reviewed authored answer-key fixtures. `expansion.test.mjs` independently checks the 2,520 additional numerical answers and their displayed rounding, all 600 reading variants, selected logical models, family/subject-balanced selection, stable old IDs, aligned lesson material, and deferred-versus-practice answer presentation. Repeating an editorial key is regression protection, not a proof of semantic correctness; reading explanations still require human judgment and ongoing review.

`recovery.test.mjs` checks account-bound verification, token rotation/expiry/replay, one-time concurrent reset, old-login/legacy-upgrade races, session revocation, history preservation, provider errors, request limits, safe provider payloads and temporary exact-ID owner provisioning. `client.test.mjs` also exercises recovery screens, token-fragment removal and password confirmation. These synthetic tests do not prove inbox delivery.

`node smoke.mjs` checks the running preview's public pages and modules without creating an account. Set `PREVIEW_URL` to override its default `http://127.0.0.1:4173`.

Browser review in this development session verified fresh rendering, gear image, guide navigation/completion, saved progress after login, solution-on-demand, missed review, flashcard reveal/next, session resume, deferred ordinary exam feedback, finish-early results and review. Some of those checks were independently reported by the user. Exact desktop/mobile findings and any uncompleted checks are recorded in `TESTING.md`; do not interpret the automated suite as a full accessibility or production-security certification.

## Sources and content maintenance

Exam claims were researched on December 20, 2026 and the Navy FAQ/topic overview rechecked on December 21, 2026, prioritizing these public authoritative sources:

- [Navy Medicine — Operational Psychology / ASTB overview](https://www.med.navy.mil/Navy-Medicine-Operational-Training-Command/Naval-Aerospace-Medical-Institute/Department-53OP-Operational-Psychology/): identifies the OAR subtests and topic scope.
- [Navy Medicine — ASTB FAQ](https://www.med.navy.mil/Navy-Medicine-Operational-Training-Command/Naval-Aerospace-Medical-Institute/ASTB-FAQ/): adaptive administration, calculator policy, general duration, recruiter/program guidance. It does not provide our app's calibrated scoring or a fixed current adaptive item count.
- [Official ASTB sample items, May 13, 2014](https://www.med.navy.mil/Portals/62/Documents/NMFSC/NMOTC/NAMI/Clinical%20Medicine/Operational%20Psychology/ASTB_SampleQuestions_13May14.pdf): older illustrative sample formats, explicitly not exhaustive coverage. Direct retrieval was intermittently unavailable in the research tool; the official indexed sample/answer listing and user-provided context were available. The app links it for further reading and does not reproduce its items.
- [Marine Corps-hosted historical ASTB overview](https://officer.marines.com/docs/oso/aviation/ASTB_Overview.pdf): historical fixed-form practice lengths/clocks, not a current APEX specification.

[Mometrix's ASTB overview](https://www.mometrix.com/academy/astb-e/) was consulted as secondary context. Reddit anecdotes, commercial pass rates and unofficial exam claims are not authority for this app. No proprietary prep questions or unlawfully distributed books were used. The suggested [App Store listing](https://apps.apple.com/ye/app/oar-test-practice-prep-2026/id6785844765) could not be retrieved by the research tool; its screenshots were not inspected and its marketing claims were not adopted. General category progress, flashcards and practice features were implemented independently.

Recheck official sources before each public release; change the source date only after review. Recruiters/testing offices are the appropriate source for current administration rules and program requirements. This app does not automatically update its curriculum from the internet.

## Design and accessibility

The site is branded OAR Study and leads with the Navy Officer Aptitude Rating, not a separate lifestyle or engineering brand. The homepage explains the OAR and presents math skills, reading comprehension and mechanical comprehension equally, with sign-in/create-account actions. Inside the signed-in desk, direct subject links, editorial typography and clear navigation states support study. The earlier decorative gear feature has been removed from the homepage. Gear ratios remain a topic inside mechanical comprehension; teaching diagrams remain within their relevant exercises. The original legacy SVG remains in source but is not used on the homepage. The current palette uses Navy blue, yellow controls with dark text, pale blue surfaces, and gold progress accents. Wrong practice choices are red and correct options green with explicit labels. Worked solutions use blue; assisted reveals use yellow. Ordinary exam choices remain neutral until review. Representative foreground/background contrast ratios were calculated above 4.5:1; this is not a complete accessibility audit. Reference PNGs are not runtime assets and are ignored by Git.

Public design references were [Taste Skill](https://github.com/Leonxlnx/taste-skill), [Emil Kowalski's UI guidance](https://github.com/emilkowalski/skills), [Apple](https://www.apple.com/) and [NVIDIA](https://www.nvidia.com/). Their guidance was read as inspiration; nothing was installed or executed, and their branding/assets/layouts were not copied. Dimensionality is lightweight static SVG rather than WebGL or animation, so there is no motion dependency or rendering library.

The UI uses native controls, visible focus rings, skip navigation, labeled inputs, text alternatives for schematics, responsive stacked layouts, live save/error messages and reduced-motion rules. Timers use wall-clock deadlines and readable text without continuously interrupting screen readers. Manual assistive-technology testing and a complete WCAG audit remain outstanding.

## Local Git history and project layout

Real milestones were committed as work progressed; no historical versions were fabricated. Use `git log --oneline` and `git show <commit>` to inspect versions. GitHub source publication and the running backend are separate: making the repository public does not deploy accounts or a database.

- `server.mjs`: Node HTTP/static adapter; `backend/api.mjs`: shared accounts/history/activity API; `backend/node-db.mjs`: local SQLite migration/adapter.
- `hosting/build.mjs`, `.openai/hosting.json`, `drizzle/`: hosted Worker build, managed binding and versioned database schema.
- `provision-owner.mjs`: operator-only local owner bootstrap.
- `public/app.js`: study/account/exam UI and session state.
- `public/curriculum.js`, `teaching.js`: lessons, worked examples and recall content.
- `public/questions.js`, `bank.js`, `extended.js`: original question bank and accessible diagrams.
- `public/style.css`, `theme.js`, `index.html`, `gears.svg`: responsive visual system, theme preference and original artwork.
- `accounts.test.mjs`, `durability.test.mjs`, `analytics.test.mjs`, `content.test.mjs`, `expansion.test.mjs`, `smoke.mjs`: automated checks.

`.gitignore` excludes `.data/`, `.env`, SQLite files, logs and the supplied concept PNGs. Never force-add credentials, databases, session tokens or account exports. Preview data may include earlier synthetic local smoke-test accounts; it is ignored and not part of any commit. The current tests use disposable temporary databases instead.
