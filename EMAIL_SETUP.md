# Email verification, recovery and owner setup

The website can keep its current `chatgpt.site` address. Website hosting and email delivery are separate services. The app and its database are live; email delivery requires a sender and an email API credential. No domain purchase is required to try the approved Brevo option.

## Enable the approved free Brevo option

1. Create your own [Brevo account](https://www.brevo.com/) on the Free plan. Complete its email/account verification and any sending-account approval. No paid plan or payment card is needed for its published Free plan; do not select a paid upgrade.
2. Add and verify the email sender you control in Brevo's **Senders, Domains & IPs** settings. Use the name **OAR Study**. A Gmail sender cannot authenticate its own domain. Brevo currently rewrites unauthenticated/free-email senders onto its delivery domain as a temporary measure. Test delivery to real inboxes; a domain you control remains the stronger long-term sender setup.
3. In Brevo's **SMTP & API → API Keys** area, create an API key for this application, with the narrowest sending permissions available. An SMTP password is not the API key. Keep it private.
4. For assisted configuration, put the key in the `apiKey` field of the temporary, Git-ignored `.data/mail-settings.json` template and confirm when ready. Do not paste it in a chat, issue, README or commit. The operator transfers it into the hosting service's secret settings and removes the temporary file after successful configuration. This temporary file is plaintext: use it only on your trusted machine; avoid retaining/syncing copies.
5. Configure the hosted values below, deploy, and test **actual inbox delivery** before calling recovery available. A successful provider API response means accepted for sending, not proof of inbox delivery. Check spam, provider activation, quotas, bounces and sender verification if delivery fails.

| Hosted setting | Value |
| --- | --- |
| `MAIL_PROVIDER` | `brevo` |
| `MAIL_API_KEY` | The private Brevo API key; mark secret |
| `MAIL_FROM` | The verified sender email; preferably mark secret |
| `APP_ORIGIN` | Exact HTTPS origin, currently `https://oar-study-navy.handymulberry128.chatgpt.site` (no trailing slash) |

No SDK or package installation is needed. `backend/mail.mjs` sends directly over HTTPS to the provider's fixed endpoint. It also supports `MAIL_PROVIDER=resend` with a Resend key and verified sender/domain. Never configure another person's email as a sender without their authorization.

Brevo's published free quota is 300 email sends per day. Password-change notifications also count. Provider account approval, sender policies and service limits can change; a free plan does not promise unlimited or guaranteed delivery. No marketing campaigns or contact-list uploads are implemented.

## What the app does

- Registration creates an unverified account and sends a verification email when configured. If delivery fails, the account remains usable and the profile offers resend. Unverified email is never treated as proof of identity or ownership.
- Verification links expire after 24 hours and require signing in to the same account followed by an explicit confirmation. Opening a link alone does not change the account; link scanners do not consume it. Resending invalidates the preceding verification link.
- **Forgot password?** requests an email link. Matching and nonmatching emails receive the same public response; requests are limited by IP and address. Recovery links expire after 30 minutes, work once and are stored only as digests in the database.
- Resetting requires a new 12–128-character password and confirmation. It creates a fresh salted password hash, signs out all previous sessions, invalidates outstanding recovery/verification tokens and confirms email ownership. Saved answers, completed lessons, reports and owner membership remain intact. A notification is sent after the password changes; notification failure does not roll back the reset.
- Email links use `/account#verify=…` or `/account#reset=…`. Tokens are read in memory and the fragment is promptly removed from the address bar; they are not sent as URL query parameters or stored in the application's browser storage. If you refresh before finishing, reopen the original email link.
- Without all email settings, recovery/resend controls clearly show setup pending and cannot pretend that an email was sent. Existing account sign-in and history still work. Delivery failures remove newly issued tokens; public recovery responses stay generic.

## Set up the owner

First create your normal account on the **live website**, choosing your own password. Do not send anyone your password. Tell the operator your username and intended email so the exact immutable account ID can be checked. Public signup never creates an owner, even if the email matches the intended owner.

For hosted provisioning, an authenticated operator temporarily configures:

- `OWNER_ACCOUNT_ID`: the exact user ID selected after checking the account.
- `OWNER_PROVISION_DIGEST`: SHA-256 digest of a fresh random 32-byte operator key, as a hosted secret. The raw key stays in operator memory and never in source or a URL.
- `OWNER_PROVISION_EXPIRES`: an explicit short expiry as epoch milliseconds.

After deploying that configuration, the operator posts the raw key over HTTPS to `/api/operator/provision-owner`. The endpoint is disabled (404) without valid unexpired configuration, grants only the configured ID, and refuses a second, different owner. Remove all three settings and redeploy immediately after success. Never configure them from a public signup form or promote an account merely by email. This endpoint is absent from the public UI and is not configured by default.

Sign out/in or reload after provisioning. The **Owner** tab displays registered accounts and recent signed-in activity from the shared database. Approximate guest activity is explicitly isolate-local on distributed hosting, not an exact global live-person count. The operator-only local SQLite provisioner remains available separately in `provision-owner.mjs`; it does not provision the hosted database.

## Verification and remaining work

Automated tests use synthetic inbox captures and verify token expiry/replay, account binding, concurrent resets, session revocation, old-login races, saved-history preservation, request limits, mail-provider errors and owner access restrictions. They do not prove real inbox delivery. The site still needs its actual provider credential, sender approval and a real email-link test before email recovery can be considered enabled. MFA, account deletion/export UI, session-management UI, independent security/load reviews, and tested database backup/restore remain outside this change.

References checked December 21, 2026: [Brevo free-plan limits](https://help.brevo.com/hc/en-us/articles/208580669-FAQs-What-are-the-limits-of-the-Free-plan), [sender compliance/replacement](https://help.brevo.com/hc/en-us/articles/14925263522578-Comply-with-Gmail-Yahoo-and-Microsoft-s-requirements-for-email-senders), [Brevo send API](https://developers.brevo.com/reference/send-transac-email), [Resend send API](https://resend.com/docs/api-reference/emails/send-email), and [OWASP recovery guidance](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html).
