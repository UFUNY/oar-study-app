# OAR Study

A free, independent study website for the Officer Aptitude Rating (OAR). It runs locally with a real Node HTTP server, SQLite accounts, saved practice results, lessons, flashcards, and a sectioned practice exam. No paid API, hosted identity provider, external font, analytics service, package download, or build step is required.

**This is a local working application, not a production-ready public service or an official Navy test.** The OAR itself must be administered through an authorized testing location. No official question bank, adaptive scoring model, pass prediction, or admissions guarantee is included.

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
| Accounts | Email/username/password registration, email/password login, server-side sessions, logout, SQLite persistence |
| Owner | Explicit operator-provisioned access to aggregate registration and activity counts |

Guest results and lesson completion are kept in `sessionStorage` in the current tab. Signing into an account loads that account's record; **guest work is not merged into it**. Sign in before studying if you want a durable account record. Flashcard position is not persisted.

The latest **500 answered items** are retained per account. Correctness is self-reported by the client for learning purposes, not a secure examination credential. Simultaneous tabs use last-write-wins saving. Requests are serialized within a tab; failed saves show a retry banner, and sign-out waits for pending saves. If the server remains unavailable, keep the tab open and retry before leaving.

The unfinished session draft is tab-local, scoped to the current username, and cleared on sign-out/account change. It is not a cross-device exam resume system. Completed full-exam reviews and unanswered items remain in the current page's memory; answered items remain in account progress, but the complete finished exam report is not separately archived. Timed sections can expire while away; returning applies the wall-clock deadline. Browser storage restrictions can prevent local draft saving.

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

- Per-account random 16-byte salts and Node's established `scrypt` password derivation (64-byte result, Node default work parameters). Plaintext passwords are not stored.
- Timing-safe comparison of derived password hashes; a dummy derivation is performed for unknown emails.
- Random 32-byte session tokens; only SHA-256 digests are stored server-side. Seven-day absolute expiration, server-side logout revocation, and periodic expired-session cleanup.
- `HttpOnly`, `SameSite=Strict` session cookies; production mode adds `Secure`. Local HTTP mode omits `Secure` so loopback development works.
- Prepared SQLite statements, fixed static-file allowlist, CSP, `nosniff`, no-store responses, and origin/fetch-site checks on writes.
- Local Host validation, bounded request body and progress size, registration validation, and a 12–128-character password policy.
- Shared registration/login limit: **30 attempts per remote socket IP per 15 minutes**, including successful attempts; HTTP 429 includes `Retry-After: 900`. Expired rate buckets are cleaned periodically and the map is bounded.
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
- **Approximate recent guest sessions**: random browser-session cookie identifiers seen within five minutes, stored only as hashes in a bounded in-memory map. The guest cookie has no `Max-Age`/`Expires`; no IP analytics or persistent guest-activity table is created.

The open frontend calls `/api/me` initially and every **60 seconds**, for guests as well as signed-in users, keeping recent activity fresh. Login removes that guest identifier from the guest map. Guest records expire after five minutes of no requests and are cleared on server restart. Dashboard counts refresh on entry or through its Refresh button.

These are **recent activity counts, not live connections, people, concurrent sockets, or exact unique visitors**. Browser background throttling, cookie clearing, different browsers, shared accounts, bots, duplicated sessions, and restarts affect estimates. A browser may restore session cookies; an identifier can be reused, but its activity history is not stored beyond the short memory window. Signed-in activity times are part of the normal persistent session table.

### Production and email-verification limitations

Do not deploy this preview publicly as-is. In particular:

1. **Email ownership is not verified.** Registration only validates syntax. Do not treat a public account's email as verified identity. SMTP delivery, verification links, password reset, password change, account deletion/export UI, MFA and session-management UI are absent. No mail-service credentials were created.
2. **Abuse protection is basic and single-process.** The in-memory IP limit resets on restart. Shared networks share the limit; behind a proxy the socket IP will usually be the proxy, so users may all share one bucket. Distributed attackers and distributed hosting require more robust rate limiting, safe proxy trust configuration, monitoring, and account-level protections. `X-Forwarded-For` is intentionally not trusted here.
3. **Password hashing and SQLite operations are synchronous.** They block the Node event loop. Use a reviewed asynchronous/worker strategy and capacity testing before public traffic, with an appropriate scrypt cost policy. No load/security audit has been performed.
4. **Transport must be HTTPS publicly.** Production startup requires `NODE_ENV=production` and an `APP_ORIGIN` beginning with `https://`, sets Secure authentication cookies and HSTS, and rejects mismatched origins. This does not provision TLS. A trusted TLS reverse proxy must forward to the loopback backend and preserve the external Host header for write-origin checks. Validate your exact proxy setup before launch.
5. **Storage needs protection.** The SQLite file is not application-encrypted. Use restricted OS permissions, suitable disk protection, a private persistent volume, tested backups/restores and a retention/deletion policy. Do not serve `.data` through a static host or commit it. Do not run multiple unsynchronized replicas against separate copies of the database.
6. **Progress is a learning record, not trusted exam evidence.** It is client-submitted, limited to 500 answers, and last-write-wins between tabs. Finished full-exam reports and drafts are not durable cross-device records. No recovery workflow exists if users lose passwords.
7. **Operational readiness is incomplete.** Add lifecycle supervision, structured privacy-safe logs, alerting, accessibility review with assistive technology, legal/privacy notices appropriate to your audience, deployment tests and incident procedures. Content needs continued expert review and source rechecking.

## Backend and hosting requirements

The user-count dashboard and accounts require the **Node backend plus persistent SQLite storage**. GitHub Pages/static-only hosting cannot provide them. The repository can be hosted on GitHub, but the full running site needs a server capable of Node 24+ and a durable writable data directory. No hosting account, domain, certificate, secret or external service has been created.

For a later deployment, choose and review a hosting environment first. Plan a single application instance, TLS termination, a protected durable `.data` directory, backups, process supervision, and production environment variables. `PORT` selects the loopback port; `APP_ORIGIN` specifies the exact external HTTPS origin; owner credentials are needed only during local provisioning, not normal startup. Hosting itself may have costs even though this application has no paywalls or paid runtime dependencies. This work does not publish anything.

## Tests and verification

Run the dependency-free automated suite:

```powershell
node --test
```

`accounts.test.mjs` launches a short-lived isolated server on loopback port 4174, creates a database in the OS temp directory, and removes that test directory afterward. It checks public modules/SVG serving, registration/login/logout, saved progress and lesson completion, hash/token storage, cross-origin rejection, owner provisioning/refusal to promote public users, dashboard authorization/counts, guest heartbeat de-duplication, invalid progress and authentication rate limiting. It does not create test users in the preview database.

`content.test.mjs` checks all 3,492 unique IDs/prompts, distinct choices and valid keys, solution presence, counts, 224 generated numerical keys against independent mathematical evaluators, and reviewed authored answer-key fixtures. `expansion.test.mjs` independently checks the 2,520 additional numerical answers and their displayed rounding, all 600 reading variants, selected logical models, family/subject-balanced selection, stable old IDs, aligned lesson material, and deferred-versus-practice answer presentation. Repeating an editorial key is regression protection, not a proof of semantic correctness; reading explanations still require human judgment and ongoing review.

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

The site is branded OAR Study and leads with the Navy Officer Aptitude Rating, not a separate lifestyle or engineering brand. The homepage explains the OAR and presents math skills, reading comprehension and mechanical comprehension equally, with direct subject links. Warm-white surfaces, a dark navy/slate overview, editorial typography, clear navigation states, and restrained orange actions support the study content. The earlier decorative gear feature has been removed from the homepage. Gear ratios remain a topic inside mechanical comprehension; teaching diagrams remain within their relevant exercises. The original legacy SVG remains in source but is not used on the homepage. The current palette uses Navy blue, yellow controls with dark text, pale blue surfaces, and gold progress accents. Wrong practice choices are red and correct options green with explicit labels. Worked solutions use blue; assisted reveals use yellow. Ordinary exam choices remain neutral until review. Representative foreground/background contrast ratios were calculated above 4.5:1; this is not a complete accessibility audit. Reference PNGs are not runtime assets and are ignored by Git.

Public design references were [Taste Skill](https://github.com/Leonxlnx/taste-skill), [Emil Kowalski's UI guidance](https://github.com/emilkowalski/skills), [Apple](https://www.apple.com/) and [NVIDIA](https://www.nvidia.com/). Their guidance was read as inspiration; nothing was installed or executed, and their branding/assets/layouts were not copied. Dimensionality is lightweight static SVG rather than WebGL or animation, so there is no motion dependency or rendering library.

The UI uses native controls, visible focus rings, skip navigation, labeled inputs, text alternatives for schematics, responsive stacked layouts, live save/error messages and reduced-motion rules. Timers use wall-clock deadlines and readable text without continuously interrupting screen readers. Manual assistive-technology testing and a complete WCAG audit remain outstanding.

## Local Git history and project layout

Real local milestones were committed as work progressed. There was no pre-existing commit history at the start; no historical versions were fabricated. Use `git log --oneline` and `git show <commit>` to inspect versions. No push has been performed. Publication is outside the scope of these local commits.

- `server.mjs`: HTTP API, SQLite schema, authentication, activity metrics and static routes.
- `provision-owner.mjs`: operator-only local owner bootstrap.
- `public/app.js`: study/account/exam UI and session state.
- `public/curriculum.js`, `teaching.js`: lessons, worked examples and recall content.
- `public/questions.js`, `bank.js`, `extended.js`: original question bank and accessible diagrams.
- `public/style.css`, `index.html`, `gears.svg`: responsive visual system and original artwork.
- `accounts.test.mjs`, `content.test.mjs`, `expansion.test.mjs`, `smoke.mjs`: automated checks.

`.gitignore` excludes `.data/`, `.env`, SQLite files, logs and the supplied concept PNGs. Never force-add credentials, databases, session tokens or account exports. Preview data may include earlier synthetic local smoke-test accounts; it is ignored and not part of any commit. The current tests use disposable temporary databases instead.
