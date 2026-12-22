# Verification record

Date: December 20, 2026. Existing Node 24.22.3; no dependencies or software installed. Preview remains loopback-only at http://127.0.0.1:4173/.

## Email recovery and owner provisioning — December 21, 2026

- **32 automated tests pass** after adding recovery coverage. Verification links are account-bound, rotated, expiring and single-use. Password reset is tested for replay/concurrent use, wrong-purpose/expired links, preservation of history/lessons, revocation of multiple sessions, and successful new-password sign-in. A pending old-password sign-in and a legacy-hash upgrade cannot override the reset or recreate an old session.
- Request limits, absent email configuration and provider failures are tested. Provider adapters are tested against fake HTTP responses; no provider API key, real email or paid resource was used by the suite.
- Client-controller tests cover unavailable-mail disclosure, fragment removal, malformed links, confirmation mismatch and reset success. Earlier desktop/mobile/browser study findings remain below.
- A fresh owner email-invitation flow is tested: only an operator with a valid temporary key can reserve a new owner, the random initial password is discarded, and the recipient sets their password through the emailed reset link. An existing public account using that email cannot claim the invitation or gain owner access.
- On December 22, 2026 the user completed Brevo Free setup and verified the sender. The API key was transferred to hosted secret settings and its temporary Git-ignored local file removed. Brevo returned 201 for a delivery check and the user confirmed receipt in Inbox. The live site reports `emailConfigured: true`.
- The user separately approved owner provisioning. A fresh `site_owner` identity was reserved and its password-setup email sent. The managed database confirms one owner record. The user completed password setup/sign-in and confirmed the visible Owner dashboard by screenshot and text: two registered accounts (owner plus the retained synthetic hosting-validation record), one recent signed-in account, zero approximate guests. No password or reset token was requested in chat.
- The host briefly retained an older operator environment revision after removal. Active key/target values were removed and then overwritten with disabled sentinels. The Worker cache is tested to refresh on environment changes with the same D1 binding; the first-owner route now also closes permanently once an owner record exists. A nonsecret build fingerprint in `/api/health` allows checking the actual deployed artifact. Anonymous dashboard access remains 401.
- Final live check on December 22, 2026 matched build **49758a64a7b4** to the packaged Worker after propagation. Health returned 200, email configuration was true, and the operator provisioning route returned 404. The owner separately confirmed the real Inbox email, completed password setup, and showed the working authenticated dashboard. The temporary email-key file no longer exists locally; live secrets are not committed.
- Source changes preserve the existing database binding and append migration `0001_account_recovery`; old migration history is unchanged. No app-user data, sender credential, bootstrap key or reference PNG is included in source.

## Previous account, hosting and theme checks — December 21, 2026

- **24 automated tests passed**, including 532 archived answers across a server restart, duplicate/concurrent saves, paginated history, independent accounts, display-name updates, persisted completed reports with unanswered items, logout/relogin, HTTPS defaults, owner denial/provisioning and authentication rate limiting.
- The actual client controller is tested with a minimal DOM boundary: marketing/account-mode switching, practice feedback, deferred exam feedback, full-report saving, offline-save error/retry visibility, refusal to discard unsaved work on sign-out, and a recovered 620-answer outbox split into safe batches. This is controller coverage, not browser automation or a layout test.
- Built the dependency-free hosted Worker and tested it against a D1-compatible adapter using isolated SQLite. This exercises the same API through its hosted entry point, not just the Node server.
- Actual managed deployment succeeded privately. HTTPS synthetic-account checks passed registration, Secure cookies, profile update, answer save, sign-out and fresh sign-in with restored history. The service was then made public under the user's authorization. No hosting/source credentials or test databases are committed. One synthetic hosted validation account remains in the managed database; it is not an owner.
- Browser inspected the new marketing-only landing page in both dark and light mode, switched theme, and inspected the create-account dialog's labeled inputs and disclosure. Phone emulation at 320px and 390px showed stacked content without horizontal page overflow. The visible DevTools console contained zero messages at inspection. No user authentication dialog was automated. Earlier browser study/sign-in findings below describe the preceding UI; account/history backend changes have fresh automated and hosted HTTP coverage.
- Lifetime dashboard subject bars distinguish missing data from 0%, exclude assisted answers and avoid unweighted averaging. Dark mode follows the system initially and stores an explicit preference only on that device.
- Hosted owner bootstrap remains an operator step: the local SQLite provisioner is not a D1 administration tool. All public registrants remain non-owners. Email verification, password recovery, a load/security audit and tested backup/restore remain outstanding.

The following sections retain the earlier milestone findings; their smaller counts and old 500-answer storage limit are historical and superseded above.

## Earlier automated checks

`node --test` passes six tests (the account test contains many assertions):

1. Isolated account/backend integration: every static module and SVG loads, registration/login/logout, saved progress and lesson completion, salted password/hash and hashed-token storage, cross-origin rejection, invalid-progress rejection, unauthenticated dashboard 401, ordinary-user dashboard 403, provisioned-owner dashboard success, refusal to promote an existing public account, actual registration counts, guest session cookie/de-duplicated heartbeat, and rate limiting (429 plus Retry-After).
2. All 372 questions have distinct IDs/prompts, four distinct choices, valid keys and explanations; extended reading questions have paragraph-length context.
3. 224 numerical variants match independent formula evaluators.
4. Foundation and authored passage/diagram keys match manually reviewed editorial fixtures. This guards regression, not semantic correctness by itself.
5. Subject counts match 157 math, 92 reading, 123 mechanical, sufficient for the fixed-form mock.

Tests use disposable databases under the OS temp directory. Test-only credentials are synthetic. No real owner was provisioned. `smoke.mjs` now checks static responses only and creates no users; the earlier smoke script did create a synthetic preview account in ignored local data.

6. Production refuses a non-HTTPS APP_ORIGIN; production authentication cookies have Secure and responses include HSTS. Cross-origin production requests are rejected. The 500-entry progress retention limit is also exercised.

## Browser checks actually performed

- Fresh local page loads and renders all 372 questions' bank modules; gear artwork loads with nonzero natural width. Fixed the earlier missing module route and invalid SVG encoding failures.
- Reviewed dashboard and exam setup at desktop width 1440. Reviewed dashboard and assisted-practice screen at mobile widths 390 and 320. Mobile question text, controls and feedback stack without page-width overflow. Shortened mobile navigation labels were rechecked at 320px, retaining full accessible names and fitting without horizontal navigation overflow.
- Completed **all 87 exam items** through the visible UI: 30 math, section transition, 27 reading, section transition, 30 mechanical, then results. Section clocks started at 25/25/15 minutes. Ordinary submissions consistently showed locked-answer text without worked feedback. One explicit assisted solution was used in the mechanical section. Results showed 87 expandable review items, 1 assisted, 0 unanswered; per-subject counts reconciled. Opened the first result to verify the selected answer, correct answer and worked solution.
- Mobile mechanical subject/topic filtering and a five-question session start worked. Revealing a solution disabled choices, displayed the calculation and marked the result assisted/excluded from accuracy. Retry save was hidden for that successful/guest state.
- Keyboard Tab moved from Home to Study with a visible solid focus outline. Native controls and dialog controls are keyboard-addressable.
- User independently reported that sign-out/sign-in, saved progress, lesson completion after reload, guide navigation, assisted solutions, missed review, tab resume, flashcard reveal/next, deferred exam feedback, finish-early results and review passed in their browser.

## Scope and limitations of verification

- The full 65-minute wall-clock expiration sequence was **not** waited out end to end. The browser test completed items quickly. Timeout, browser-background throttling and unusual clock/storage conditions still need dedicated testing.
- Guest refresh/de-duplication is integration-tested by repeating `/api/me` with its ephemeral session cookie. The client calls that endpoint every 60 seconds for guests and signed-in accounts. A five-minute real-time expiry soak test has not been performed.
- The real owner path is API-tested in an isolated database, not exercised with a real owner login in the shared preview. Authentication browser persistence was also independently checked by the user.
- No load test, external penetration test, full assistive-technology audit, actual mobile-device test, public TLS/proxy deployment test or screen-reader test was performed.
- Reduced-motion rules are present, and the dimensional SVG is static with no continuous animation. OS-level reduced-motion toggling was not performed.
- Contrast was visually reviewed; a complete automated WCAG audit was not run. Small decorative text and disabled answers should receive further accessibility review.
- The question bank is original and formula/key-checked, but repeated families, limited difficulty calibration and modest diagram variety remain content limitations. No official exam scoring equivalence is asserted.

See README.md for setup, data locations, operator-only owner provisioning, production risks, privacy and source provenance.

## OAR-focused visual refinement

- Renamed the visible product and browser title to OAR Study. Removed the Fieldwork branding and gear-specific homepage feature after user feedback.
- Homepage now explains the OAR, cites Navy Medicine, and links separately to math, reading and mechanical study guides. Gear ratios are retained only as relevant mechanical curriculum, not the app's identity.
- Added an actual lesson-completion meter and refined navigation states, typography, lesson rows, practice setup, answer buttons, scratchpad, exam schedule and flashcard surfaces. The meter is self-reported lesson completion, not a readiness prediction.
- Rechecked the rendered dashboard and practice-question layout in Chrome, including 390px and 320px device emulation. Read the visible DevTools console (no messages at the time inspected). Restored normal desktop view afterward.
- Re-ran the six automated tests and JavaScript syntax checks. Account, question-bank and exam behavior were not intentionally changed. No installation, hosted credential changes or push performed for this refinement.

## Bank expansion, Navy palette and answer feedback (December 21, 2026)

- Current bank: **3,492 questions** (1,573 math, 692 reading, 1,227 mechanical). All IDs/prompts and four options per item are distinct. Existing question IDs remain valid for saved progress.
- The bank includes repeated templates: 2,160 new numerical variants across 36 families; 360 supplemental variants across 15 families; and 600 paragraph-reading variants across 12 families. Alongside the earlier 28 numerical and 8 reading families, these make 99 parameterized families. No official exam item or difficulty-calibration claim is made.
- The latest suite has **15 passing tests**. Independent formula checks cover all 2,744 parameterized numerical answers (224 original plus 2,520 new), including rounding. Reading keys have editorial fixtures and basic logical-model checks, not a proof of all natural-language semantics. The new session picker is tested for balanced subjects, family rotation, stable IDs, no duplicated selections, and empty/short filters.
- Guides and cards: **26**, with aligned teaching sequences and three worked examples per guide. New foundations address inequalities, factoring, circles/surface area/scaled units, tables, momentum and heat. Useful supplementary coverage is distinguished from a guaranteed official blueprint.
- Practice-answer presentation is tested: a wrong selected option is marked incorrect, the correct option is marked correct, an assisted answer is labeled revealed, and ordinary exam choices remain recorded/neutral until review. Wrong and correct options are red/green with text; solution panels are blue or assisted yellow. This replaces the earlier ambiguous pale-green feedback panel.
- The live desktop preview was inspected with its Navy-blue/yellow theme and new 3,492-item count. The user began interacting with the practice session during visual checks; further answer clicks were stopped to avoid interfering. Automated grading-state checks passed, but a controlled browser check of every new feedback color state was not completed in this pass.
- Calculated representative text contrast: navy on yellow 9.32:1; body text 5.66:1; incorrect option 8.62:1; correct option 9.05:1; blue solution text 7.47:1; assisted-yellow solution text 7.57:1. The gold progress fill was darkened after an initial track contrast of 2.96:1. These are token checks, not a complete rendered-page accessibility audit.
- Official Navy FAQ/topic descriptions were rechecked. The app does not repeat unofficial exact timing ranges, a fixed “extra points for harder items” formula, or an unverified majority-diagram claim. Historical practice clocks remain clearly labeled.
- The current practice-history cap remains 500 recent answered items; the expanded bank does not turn the progress record into a full lifetime archive. Diagram practice still has only four original schematics, and reading variants repeat 12 new structures.
