# Registration feature plan: Sign Up and Sign In

A plan for adding user sign up and sign in to the existing static Angular site. This document is step 1 in the agreed flow and is for review only. It does not implement the feature.

1. Dev Manager reviews this plan.
2. UI/UX creates a mockup (`registration-feature-mockup.html`, or a meaningful name agreed at that stage), based on the current pages.
3. Owner and Dev Manager review the mockup.
4. Only after mockup approval do developers implement, following "Implementation steps" below.

## Purpose

Let a visitor register an account on the current static site and then sign in with that account, so the sign up and sign in journeys can be designed, reviewed, and built before any real backend exists. The owner's request, in full:

- **Sign up:** a Sign up link in the header leads to a Sign Up page with username (an email address), password, and confirmed password, plus Cancel and Sign up buttons. A link takes a registered user to the Sign In page.
- **Sign in:** a registered user can sign in. Wrong credentials show `Username and Password don't match` in red. Log in calls a REST-style API service; for now a local service mimics the call, backed by a JSON file with 5 users.

## Scope and non-goals

In scope, after mockup approval:

- `/sign-up` and `/sign-in` pages, a Sign up link in the shared header, and cross-links between the two pages.
- Client-side validation for every rule in "Form specification".
- A local mock auth service with a REST-shaped contract (see "Mock REST service") and a JSON file holding exactly 5 seed users.
- Unit/component tests for the rules below, plus a production build check.

Explicit non-goals:

- No real backend, API server, or database. No real endpoints are called.
- No real email verification, welcome email, or password reset / forgot-password flow.
- No production security: no hashing, encryption, tokens, or session cookies, and no claim that this mock protects anything. Seed passwords sit in plain text in the mock JSON only and must never be used in production.
- No change to deployment: the site stays a static Angular build served as today. No new environment variables or hosting configuration.
- No new pages beyond sign up and sign in, and no change to existing pages except the one header link.

## Current state this builds on

- Angular 22.3 standalone components, Signal Forms (`@angular/forms/signals`), Vitest 5 for tests (`npm test`), `npm run build` for the production build.
- Routes today: `''`, `services`, `how-we-work`, `about`, `contact`, `privacy`, `terms`, plus a `**` redirect to `''`. New routes below follow the same kebab-case, single-segment style.
- Shared header/footer live in `src/app/app.html`. The header nav shows Services, How we work, About, Contact, plus a "Start a conversation" pill to Contact.
- The contact page is the form pattern to follow: Signal Forms model, `required`/`email` validators, errors shown after a submit attempt, `<label for>` per field, `aria-invalid` and `aria-describedby` wired to per-field error text, and a polite live status line. The home slider shows the same care for `aria-live` regions and labelled controls.

## Proposed routes and header change

| Route | Page | Title (following existing pattern) |
| --- | --- | --- |
| `/sign-up` | Sign Up | `Sign up — Micoosoft` |
| `/sign-in` | Sign In | `Sign in — Micoosoft` |

Header change, the only change to existing markup: add a **Sign up** link to the main nav (`<a routerLink="/sign-up">Sign up</a>`), placed after Contact. The "Start a conversation" pill stays as the contact call to action. This plan does not add a Sign in header link — sign in is reached from the cross-link on the Sign Up page and by direct URL. See open question A6.

## User flows

### Sign up

1. Visitor clicks **Sign up** in the header (or arrives by direct URL) and lands on `/sign-up`.
2. Visitor fills in username (email), password, and confirm password. Field-by-field rules are in "Form specification".
3. An automated check confirms the email is not already registered. Already-registered users are pointed to Sign in.
4. Visitor submits with **Sign up**. On success the mock service registers the username (in memory only, see the mock service section) and the app redirects to `/sign-in` with a confirmation notice, for example "Account created. Please sign in." and the username prefilled. *[Assumption A2 — see open questions.]*
5. **Cancel** clears the form and returns to the previous page, or home (`/`) if there is no safe previous page. *[Assumption A4.]*
6. A line under the buttons, "Already registered? Sign in", links to `/sign-in`.

### Sign in

1. Visitor reaches `/sign-in` from the cross-link on the Sign Up page or by direct URL.
2. Visitor enters username and password, then submits with **Log in**. Submission calls the mock login service.
3. On success the app redirects to home (`''`). *[Assumption A1: there is no account/dashboard page yet, so home is the only sensible landing. No session is persisted — see A3.]*
4. On failure (unknown email or wrong password) the exact red message `Username and Password don't match` is shown. Nothing reveals which half was wrong.
5. **Cancel** clears the form and returns as on Sign Up.
6. A line under the buttons, "Not registered yet? Sign up", links to `/sign-up`.
7. Field problems (empty or malformed email, empty password) are shown as field errors before the service is called, so the red mismatch message means only "no such email/password pair".

## Form specification

Both forms follow the contact-page pattern: one labelled field per row, errors shown after a submit attempt (and, for the async email check, as soon as that check answers), `novalidate` on the form element, and a live-region status/summary (see "Accessibility").

### Sign Up fields

| Field | Label | Input type / autocomplete | Rules |
| --- | --- | --- | --- |
| Username | `Username (email address)` | `type="email"`, `autocomplete="email"` | Required; valid email; must not start or end with whitespace; async already-registered check (below) |
| Password | `Password` | `type="password"`, `autocomplete="new-password"` | Required; at least 8 characters; at least one special character; must not start or end with whitespace |
| Confirm password | `Confirm password` | `type="password"`, `autocomplete="new-password"` | Required; must not start or end with whitespace; must equal password exactly |

Buttons: **Cancel** (`type="button"`, never submits) and **Sign up** (`type="submit"`). Cross-link: "Already registered? Sign in" → `/sign-in`.

**"Special character"** means any character that is not a letter (`A-Z`, `a-z`), not a digit (`0-9`), and not whitespace — for example `! @ # $ % ^ & * ( ) - _ = + [ ] { } ; : ' " , . < > / ? \ | ~`. Internal spaces in a password are allowed and count toward length, but a space does not count as the special character. *[Assumption A5 — for reviewer confirmation.]*

**Whitespace rule (all three fields, both forms):** leading or trailing whitespace is a validation error, never silently trimmed away. Passwords are taken exactly as typed, so trimming them would change the credential the user thinks they set. The username is checked on its raw value first; only after it passes (no edge whitespace, valid email) is it lower-cased and used for the registered-email check and for registration. Proposed wording: username — "Your email address must not start or end with a space."; passwords — "Your password must not start or end with a space." A value that is entirely whitespace counts as empty, so the required message is shown for it instead.

Proposed field error messages (reviewer may reword; the rules are not negotiable):

| Problem | Message |
| --- | --- |
| Username empty | Enter your email address. |
| Username not a valid email | Enter a valid email address. |
| Edge whitespace (any field) | As above — must not start or end with a space. |
| Email already registered | This email address is already registered. Please sign in instead. |
| Email check could not run | We could not check that email address. Please try again. |
| Password empty (either password field) | Enter a password. / Enter your password again. |
| Password under 8 characters | Use at least 8 characters. |
| Password with no special character | Include at least one special character. |
| Confirm password differs | Passwords do not match. |

Confirm-password matching is re-checked whenever either password field changes, and the error sits on the confirm field. It is only reported once both fields are non-empty; an empty confirm field reports "required" instead.

**Async already-registered check:**

- Runs only when the username has passed all synchronous rules (required, valid email, no edge whitespace), so the service is never called with a malformed address.
- Timing (proposal): when the field loses focus with a valid value, and again debounced (~400 ms) while typing starts a new valid value; a newer check cancels any in-flight one, and stale answers are ignored.
- Pending state: a polite live-region text "Checking email address…" appears by the username field, and the **Sign up** button is disabled while a check is pending or has failed — the form cannot be submitted on an unchecked or rejected email.
- If the email is registered, the field error above is shown with `aria-invalid`, and the "Sign in" cross-link is the way forward. If the check itself fails (mock service error), the "could not check" message above blocks submission the same way.
- The mock `register` call re-checks server-side-style before creating the account, so a duplicate slipping past the async check (for example a form submitted before the answer returned) still fails with the same already-registered message on the username field.

### Sign In fields

| Field | Label | Input type / autocomplete | Rules |
| --- | --- | --- | --- |
| Username | `Username (email address)` | `type="email"`, `autocomplete="email"` | Required; valid email; no leading/trailing whitespace; **case-insensitive** |
| Password | `Password` | `type="password"`, `autocomplete="current-password"` | Required; no leading/trailing whitespace; **case-sensitive** — taken exactly as typed |

Buttons: **Cancel** (`type="button"`) and **Log in** (`type="submit"`). Cross-link: "Not registered yet? Sign up" → `/sign-up`.

- **Case handling:** the username is lower-cased (normalized) before lookup, so `User@Example.com` signs in the account registered as `user@example.com`. The password is never lower-cased or trimmed; `Password1!` and `password1!` are different passwords.
- Sign-in does **not** re-apply the sign-up strength rules (length, special character). An old or seed password that breaks today's sign-up rules can still sign in; anything wrong comes back as the one mismatch message.
- **Failure message:** for an unknown email *and* for a wrong password alike, show exactly `Username and Password don't match` in red, in a `role="alert"` region at the top of the form (see "Accessibility" for focus handling). No field-level hint about which part was wrong. Field-level messages for empty/invalid input are the required/valid-email/whitespace messages from the Sign Up table, shown on their fields instead, and the service is not called in that case.

## Mock REST service

A local Angular service mimics REST calls so the pages are written against the contract a real API would expose; swapping in a real backend later means changing the service internals, not the pages. Proposed location: `src/app/shared/auth/mock-auth.service.ts`, returning RxJS `Observable`s with simulated latency (default ~300 ms, configurable to 0 in tests) and a test-only way to force the next call to fail, so the error paths above are testable.

Proposed contract (paths are logical — nothing is called over the network in this phase):

| Call | Request | Success | Failure |
| --- | --- | --- | --- |
| `GET /auth/check-email?email=…` | `email` query parameter — normalized (lower-cased) address | `200 { "email": "…", "registered": true \| false }` | `422 { "error": "invalid_email" }` if malformed (client should pre-validate and never call it that way) |
| `POST /auth/register` | `{ "username": "…", "password": "…" }` | `201 { "username": "…" }` (never echoes the password) | `409 { "error": "email_already_registered" }`; `400` for validation problems the service re-checks |
| `POST /auth/login` | `{ "username": "…", "password": "…" }` | `200 { "username": "…" }` | `401 { "error": "invalid_credentials" }` for unknown email and wrong password alike |

Service methods mirror the calls: `checkEmail(email)`, `register({ username, password })`, `login({ username, password })`. Lookup always compares the lower-cased email; passwords compare exactly.

**Seed data:** `src/app/shared/auth/mock-users.json` holds exactly 5 users, shape:

```json
[
  { "username": "user1@example.com", "password": "Password1!" },
  { "username": "user2@example.com", "password": "Password2@" },
  { "username": "user3@example.com", "password": "Password3#" },
  { "username": "user4@example.com", "password": "Password4$" },
  { "username": "user5@example.com", "password": "Password5%" }
]
```

Rules for the file:

- Usernames are fictional `example.com` addresses, stored lower-case; lookups normalize to lower-case anyway. Seed passwords should satisfy the sign-up strength rules so manual testing is consistent.
- This is replaceable test data: editing the file changes who can sign in. New registrations during a session are added to an in-memory copy only and are lost on page reload; the JSON file itself is never written to. *[Assumption A7.]*
- Passwords are plain text in this mock only. Real credentials must never be put in this file, and no production system may reuse this pattern.

## Accessibility

Follow the contact page and home slider patterns already in the site:

- Every field has a visible `<label for>`, the correct `type` and `autocomplete`; placeholders are examples only, never labels.
- Errors: `aria-invalid="true"` on the field and `aria-describedby` pointing at its error (and hint, where both exist) element, matching the contact page. Errors are text, not colour alone; the red sign-in mismatch message additionally uses the exact sentence required by the owner.
- Failed submit: an error summary at the top of the form receives focus (`tabindex="-1"`) and lists each problem as a link to its field; inline field errors remain. A failed sign-in credential check puts focus on the alert region carrying `Username and Password don't match`. Status changes (checking email, account created) use a polite live region, as the contact form's status line does.
- Keyboard: native inputs, buttons, and links only — full keyboard use with a visible focus style, Enter submits, Cancel never submits, tab order follows reading order. The mockup step checks contrast (including the red error text) and a keyboard-only pass before implementation.

## Testing plan

Tests are colocated `*.spec.ts` files (Vitest, as today), stubbing the mock auth service where noted. Every rule above gets a case:

**Validators / form model**

- Username: empty or all-whitespace → required; `not-an-email` → valid-email; ` user@example.com` and `user@example.com ` → whitespace error; valid address passes.
- Password: 7 characters → length error, 8 characters passes length; no special character (letters/digits/internal space only) → special-character error; each of `!`, `@`, `#` satisfies it; leading/trailing space → whitespace error; internal space allowed.
- Confirm password: empty → required; differs from password → mismatch on the confirm field; matches → passes; editing the password after a match brings the mismatch back; editing confirm to match clears it.

**Sign Up page**

- Renders the three fields, Cancel, Sign up, and the "Already registered? Sign in" link to `/sign-in`.
- Submitting empty/invalid shows the field messages and does not call `register`.
- Async check: not called while the username is sync-invalid; called with the lower-cased address once valid; pending state shows "Checking email address…" and disables Sign up; registered email → already-registered message and blocked submit; available email clears it; service error → "could not check" message and blocked submit; a stale answer arriving after a newer edit is ignored.
- Success: `register` receives the normalized username and the password exactly as typed; a `409` answer maps back to the already-registered field message; success redirects to `/sign-in` with the confirmation notice and prefilled username.
- Cancel clears all fields and errors and navigates home/previous per A4.

**Sign In page**

- Renders username, password, Cancel, Log in, and "Not registered yet? Sign up" → `/sign-up`.
- Empty username/password and malformed email show field messages and do not call `login`; edge whitespace is a field error, not a silent trim.
- Case-insensitive username: signing in as `USER1@EXAMPLE.COM` against seed `user1@example.com` succeeds.
- Case-sensitive password: same username with differently-cased password fails.
- Unknown email and wrong password each show the exact red text `Username and Password don't match`, with no indication of which failed.
- Success calls `login` with the normalized username and redirects home; Cancel clears and navigates as on Sign Up.

**Mock service**

- Loads exactly 5 seed users from the JSON; `checkEmail` answers case-insensitively; `register` adds a user in memory and rejects a duplicate (any casing) with the already-registered result; `login` succeeds/fails as above; no response ever contains a password; forced-failure hook produces an error the pages map to the "could not check" path.

**Site wiring and build**

- Header shows the Sign up link pointing to `/sign-up`; both new routes resolve with their titles; the `**` fallback is unchanged.
- `npm test` passes and `npm run build` succeeds. Manual pass: keyboard-only completion of both forms, phone-width layout, and screen-reader announcement of the async-check and mismatch messages.

## Implementation steps (after mockup approval)

1. Dev Manager reviews this plan; resolve or accept the assumptions below.
2. UI/UX builds the mockup from the current pages' styles, including error, pending, and success states; owner and Dev Manager approve it.
3. Add the header Sign up link and the `/sign-up` and `/sign-in` routes with titles/descriptions, following `app.routes.ts`.
4. Add `mock-auth.service.ts` and `mock-users.json` (exactly 5 seed users) per the contract above. Importing JSON may need `resolveJsonModule` in `tsconfig.app.json` — a small, flagged config change for that implementation PR.
5. Build the Sign Up page with Signal Forms: synchronous validators, whitespace rule, confirm matching, then the debounced async email check with its pending/blocked states.
6. Build the Sign In page: field validation, case-insensitive lookup via the service, case-sensitive password, and the red mismatch alert.
7. Wire Cancel, cross-links, success redirects/notices, and the accessibility details (summary focus, live regions).
8. Add the tests listed above; run `npm test` and `npm run build`; open the implementation PR for review. No real backend work starts from this plan.

## Acceptance criteria

Mapped to the owner's request; all must hold for the implementation PR:

- [ ] Header has a **Sign up** link; it opens the Sign Up page at `/sign-up`.
- [ ] Sign Up form: username (email), password, confirm password, Cancel, Sign up.
- [ ] Username is required, must be a valid email, and is asynchronously checked for already-registered; a registered email blocks sign up with a clear message.
- [ ] Password is at least 8 characters with at least one special character; confirm password is required and must match password exactly.
- [ ] Leading/trailing whitespace is rejected on username, password, and confirm password — never silently trimmed.
- [ ] Sign Up page links registered users to Sign in (`/sign-in`).
- [ ] Sign In form: username, password, Cancel, Log in; both required, username a valid email, compared case-insensitively (lower-cased for lookup); password case-sensitive.
- [ ] Wrong credentials (unknown email or wrong password) show `Username and Password don't match` in red, without saying which part failed.
- [ ] Sign In page links not-registered users to Sign up.
- [ ] Log in (and register/check) go through a local REST-shaped mock service; a JSON file holds exactly 5 seed users, marked as replaceable plain-text test data.
- [ ] Keyboard use, labels, `aria-invalid`/`aria-describedby`, error summary/focus, and live regions work as in the existing contact/slider patterns.
- [ ] `npm test` and `npm run build` pass, including the test cases enumerated above.

## Open questions and assumptions for Dev Manager and owner review

Please confirm or override each assumption; implementation follows the answers, or these defaults if nobody objects.

- **A1 — Post-sign-in landing (open question).** Proposal: redirect to home (`''`), since no account page exists. Is there a preferred landing page, or should a minimal "signed in" state be shown instead?
- **A2 — Post-sign-up landing (open question).** Proposal: redirect to `/sign-in` with an "Account created. Please sign in." notice and the username prefilled, rather than logging the user in automatically. Confirm, or prefer auto-login to home?
- **A3 — Session persistence (open question).** Proposal: none. A successful sign-in is an in-memory, in-page result for this mock phase — no cookie or `localStorage`, and the header does not change. Confirm this is enough for the mockup/demo, or should a signed-in display name in the header be mocked too?
- **A4 — Cancel destination (assumption).** Proposal: Cancel clears the form and returns to the previous page, falling back to home (`/`) when there is none. Flagged here because browsers and deep links make "previous" fuzzy; home-only is the simpler alternative.
- **A5 — Special character definition (assumption).** Proposal: any non-alphanumeric, non-whitespace character (`!@#$%^&*…`); internal spaces are allowed in passwords but do not count as special. Confirm, or restrict to a listed set such as `!@#$%^&*()-_=+`?
- **A6 — Sign in in the header? (open question).** Proposal: header gains only the requested Sign up link; Sign in is reached via cross-links and direct URL. Add a header Sign in link too?
- **A7 — Persistence of newly registered users (assumption).** Proposal: registrations live in memory for the session only — they survive SPA navigation (sign up, then sign in works) but a page reload restores the 5 JSON seed users. Confirm, or should the mock persist registrations in `localStorage` for demos?
- **A8 — Error wording and async timing (assumptions).** The already-registered, whitespace, and "could not check" messages, and the ~400 ms debounce with submit disabled while pending, are proposals for the mockup/review to adjust; the rules behind them are fixed by the owner's request.
- **A9 — Seed users (open question).** The plan uses fictional `user1…user5@example.com` accounts with rule-compliant passwords in `mock-users.json`. Owner/Dev Manager to confirm these placeholders, or supply preferred demo credentials (still fictional, still mock-only).

## Risks

- The mock looks like real auth if nobody reads the labels: pages and code must keep saying it does not send or store accounts anywhere real, mirroring the contact page's prototype honesty. Seed passwords in plain text are the standing reminder.
- Checking email availability before registration lets anyone probe which emails have accounts. Acceptable for a local mock; a real backend decision belongs to the future API plan, not this one.
