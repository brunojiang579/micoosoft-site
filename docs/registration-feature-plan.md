# User Authentication module plan: Sign Up, Sign In, and Change Password

A plan for adding a User Authentication module (Sign Up, Sign In, and Change Password) to the existing static Angular site, using a mocked RESTful API service backed by a local JSON file. This document is the Product Owner plan/spec step in the workflow below and is for review only. It does not implement the feature, and this PR does not modify the mockup or any app code.

Workflow gates (implementation does not skip ahead):

1. Product Owner plan/spec (this document).
2. Dev Manager reviews for technical feasibility, edge cases, and codebase alignment; leaves notes/updates or explicitly approves to unblock UI/UX.
3. UI/UX creates an interactive HTML mockup covering Sign Up, Sign In, and Change Password, including error states (`registration-feature-mockup.html` or the standard mockups directory).
4. Human review gate: pause and notify the owner and Dev Manager to review the UI/UX mockup before assigning developers.
5. Only after that mockup human review gate do developers implement, following "Sequenced next steps" below.

> Route direction: this plan specifies separate `/sign-up`, `/sign-in`, and `/change-password` pages. That supersedes the earlier single-page mode-switcher mockup direction. The mockup is being revised separately (separate Sign Up/Sign In pages, independently navigable previews); the Change Password mockup waits for Dev Manager approval of this updated plan.

## Purpose and objective

Design, plan, and prototype a User Authentication module (Sign Up, Sign In, and Change Password) using a mocked RESTful API service backed by a local JSON file, so the three journeys can be designed, reviewed, and built before any real backend exists.

The owner's request, in substance:

- **Sign Up:** a header Sign Up link leads to a Sign Up page with username (email), password, and confirm password, plus Sign Up and Cancel actions and an "Already have an account? Sign In" link. Username must be a valid, not-yet-registered email (checked asynchronously); password must be 8+ characters with at least one special character; confirm password must match exactly.
- **Sign In:** a registered user signs in with username and password via the mocked authentication API. Wrong credentials show exactly `Username and Password don't match` in red.
- **Change Password:** a signed-in user verifies their current password and sets a new password (8+ characters, 1+ special character, matching confirmation) via Update Password / Cancel actions.
- **Mock backend:** a local JSON file pre-populated with 5 dummy users, and a local mock service layer mimicking RESTful API calls (including simulated network latency) for the async email check, login, registration, and password updates.

### Global rules (apply to every field in every form)

1. **Whitespace:** leading/trailing whitespace is disallowed on ALL input fields and is automatically rejected during validation. It is never silently trimmed away.
2. **Email case-insensitivity:** email addresses (usernames) are case-insensitive — `User@Example.com` is identical to `user@example.com`. Usernames are normalized (lower-cased) after synchronous validation passes, before any lookup/registration. Passwords remain case-sensitive and are taken exactly as typed (never lower-cased or trimmed).

## Scope and non-goals

In scope, after the workflow gates above:

- `/sign-up`, `/sign-in`, and `/change-password` pages, a Sign Up link (and optionally a Sign In link — see open question A6) in the shared header, and cross-links/navigation between the views.
- Client-side validation for every rule in the per-feature specifications below, including the global whitespace rule on every field and case-insensitive email normalization.
- A local mock auth service with a REST-shaped contract (see "Mock backend and data") covering the email-availability check, register, login, and change-password, and a JSON file holding exactly 5 dummy seed users.
- Unit/component tests for the rules below, plus a production build check.

Explicit non-goals:

- No real backend, API server, or database. No real endpoints are called.
- No real email verification, welcome email, or password reset / forgot-password flow.
- No production security: no hashing, encryption, tokens, or session cookies, and no claim that this mock protects anything. Seed passwords sit in plain text in the mock JSON only and must never be used in production. Dummy users and plaintext passwords in `mock-users.json` are NOT production credentials or a production auth pattern.
- No change to deployment: the site stays a static Angular build served as today. No new environment variables or hosting configuration.
- No new pages beyond Sign Up, Sign In, and Change Password, and no change to existing pages except the header link(s).
- No implementation before the mockup human review gate (step 4 above).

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
| `/change-password` | Change Password | `Change password — Micoosoft` |

Header change, the only change to existing markup: add a **Sign up** link to the main nav (`<a routerLink="/sign-up">Sign up</a>`), placed after Contact. A Sign In header link is optional per the owner's request (open question A6 carries the proposal: header gains Sign up, with Sign In added only if the Dev Manager/owner confirm). The "Start a conversation" pill stays as the contact call to action. How Change Password is reached from the header/account UI once signed in is an open product choice (C1); for the mockup it is shown as its own independently navigable page.

## User stories

- **New visitor signing up:** As a new visitor, I want to create an account with my email address and a password I type twice, so that I can later sign in as a registered user. I also want to know immediately if that email is already registered, and to get from Sign Up to Sign In in one click if it is (or if I already have an account).
- **Registered user signing in:** As a registered user, I want to sign in with my email address and password (regardless of the capitalisation of my email address), so that I can use the site as a signed-in user. If my credentials are wrong, I want one clear red message — without being told which part was wrong.
- **Signed-in user changing password:** As a signed-in user, I want to prove I know my current password and set a new one (with confirmation), so that my password can be rotated without contacting anyone. If my current password is wrong, or my new passwords do not meet the rules or do not match, I want field-level errors that tell me what to fix.
- **User hitting validation or mismatch errors:** As a user filling in any of these forms, I want every field (including passwords) to reject leading/trailing whitespace instead of silently trimming it, email addresses to be treated case-insensitively, and mismatched/weak passwords and an already-registered email to be called out on the relevant field, so that I never submit a credential that differs from the one I think I entered.

## User flows

### Sign up

1. Visitor clicks **Sign up** in the header (or arrives by direct URL) and lands on `/sign-up`.
2. Visitor fills in username (email), password, and confirm password. Field-by-field rules are in the Sign Up specification below.
3. An automated (asynchronous, latency-simulated) check confirms the email is not already registered. Already-registered users are pointed to Sign In.
4. Visitor submits with **Sign up**. On success the mock service registers the username (in memory only, see the mock service section) and the app redirects to `/sign-in` with a confirmation notice, for example "Account created. Please sign in." and the username prefilled. *[Assumption A2 — see open questions.]*
5. **Cancel** clears the form and returns to the previous page, or home (`/`) if there is no safe previous page. *[Assumption A4.]*
6. A line under the buttons, "Already have an account? Sign In", links to `/sign-in`.

### Sign in

1. Visitor reaches `/sign-in` from the cross-link on the Sign Up page, the optional header link, or by direct URL. (How a signed-in user reaches Change Password is C1.)
2. Visitor enters username and password, then submits with **Log in**. Submission calls the mock login service.
3. On success the app redirects to home (`''`). *[Assumption A1: there is no account/dashboard page yet, so home is the only sensible landing. No session is persisted — see A3 and C3.]*
4. On failure (unknown email or wrong password) the exact red message `Username and Password don't match` is shown. Nothing reveals which half was wrong.
5. **Cancel** clears the form and returns as on Sign Up.
6. A line under the buttons, "Not registered yet? Sign Up", links to `/sign-up`.
7. Field problems (empty or malformed email, empty password) are shown as field errors before the service is called, so the red mismatch message means only "no such email/password pair".

### Change password

1. A signed-in (in mock terms: authenticated) user reaches `/change-password` — authenticated-only assumption: in the real module only a logged-in user can reach this page; in the mockup it is displayed as a standalone page for design review, and how the mock represents "logged in" (and what happens on direct URL access while not signed in) is open questions C1/C3. Proposal for implementation, pending Dev Manager approval: guard the route so a visitor with no signed-in mock user is redirected to `/sign-in`.
2. User enters Current Password, New Password, and Confirm New Password, then submits with **Update Password**. Submission calls the mock change-password service, which first verifies the current password against the logged-in user's stored (mock) password.
3. On success the mock service replaces that user's password (in memory only). What the user sees next — a confirmation notice on this page, a return home, or forced re-sign-in with the new password — is open question C2. The mockup must show a success state; the destination is not decided by this plan.
4. On failure: a wrong current password is reported on the Current Password field (proposed wording in the specification; final wording is C5); new-password complexity/match problems are field errors as in Sign Up. The stored password is unchanged unless every check passes.
5. **Cancel** clears the form and returns as on Sign Up/Sign In (previous page or home). *[Assumption A4, extended by C4.]*
6. There is no Sign Up/Sign In cross-link on this page (the user is already signed in); see C1 for any account-area navigation the mockup may propose.

## Structured specification

Both preceding forms follow the contact-page pattern: one labelled field per row, errors shown after a submit attempt (and, for the async email check, as soon as that check answers), `novalidate` on the form element, and a live-region status/summary (see "Accessibility"). The Change Password form follows the same pattern.

Shared definitions used by all three specifications:

- **"Special character"** means any character that is not a letter (`A-Z`, `a-z`), not a digit (`0-9`), and not whitespace — for example `! @ # $ % ^ & * ( ) - _ = + [ ] { } ; : ' " , . < > / ? \ | ~`. Internal spaces in a password are allowed and count toward length, but a space does not count as the special character. *[Assumption A5 — for reviewer confirmation.]*
- **Whitespace rule (every field, all three forms):** leading or trailing whitespace is a validation error, never silently trimmed away. Passwords are taken exactly as typed, so trimming them would change the credential the user thinks they set/entered. The username is checked on its raw value first; only after it passes (no edge whitespace, valid email) is it lower-cased and used for the registered-email check, registration, login, and (if it is ever sent) change-password account identification. Proposed wording: username — "Your email address must not start or end with whitespace."; passwords — "Your password must not start or end with whitespace." A value that is entirely whitespace counts as empty, so the required message is shown for it instead.
- **Case rule:** emails/usernames are normalized to lower-case before lookup; passwords are compared exactly (case-sensitive) and are never lower-cased or trimmed.
- **Proposed field error messages** (reviewer may reword; the rules are not negotiable) are tabulated per form below. Confirm-password matching is re-checked whenever either password field changes, the error sits on the confirm field, and it is only reported once both fields are non-empty; an empty confirm field reports "required" instead.

### A/B. Sign Up specification

- **Purpose:** let a new visitor register an account (email + password) in the mock user store.
- **Route/page:** `/sign-up`, title `Sign up — Micoosoft`.
- **Entry points:** header **Sign up** link; "Not registered yet? Sign Up" cross-link on `/sign-in`; direct URL.
- **Fields:**

  | Field | Label | Input type / autocomplete | Rules |
  | --- | --- | --- | --- |
  | Username | `Username (email address)` | `type="email"`, `autocomplete="email"` | Required; valid email format; no leading/trailing whitespace (global rule); case-insensitive (normalized to lower-case after sync validation); asynchronous already-registered check (below) |
  | Password | `Password` | `type="password"`, `autocomplete="new-password"` | Required; minimum 8 characters; at least one special character; no leading/trailing whitespace; case-sensitive, taken exactly as typed |
  | Confirm Password | `Confirm password` | `type="password"`, `autocomplete="new-password"` | Required; no leading/trailing whitespace; must match Password exactly (case-sensitive equality) |

- **Actions:** **Sign up** (`type="submit"`) and **Cancel** (`type="button"`, never submits; clears the form or navigates back — A4).
- **Validation (per field):** as in the table. Username: required → no edge whitespace → valid email format → async availability. Password: required → no edge whitespace → 8+ characters → 1+ special character. Confirm: required → no edge whitespace → exact match with Password.
- **Async / latency behaviour:** the already-registered check is asynchronous against the mock service with simulated network latency (see mock contract). Runs only when the username has passed all synchronous rules, so the service is never called with a malformed address. Timing (proposal): when the field loses focus with a valid value, and again debounced (~400 ms) while typing starts a new valid value; a newer check cancels any in-flight one, and stale answers are ignored. Pending state: a polite live-region text "Checking email address…" appears by the username field, and the **Sign up** button is disabled while a check is pending or has failed — the form cannot be submitted on an unchecked or rejected email. If the email is registered, the already-registered field error is shown with `aria-invalid`, and the Sign In cross-link is the way forward. If the check itself fails (mock service error), the "could not check" message blocks submission the same way. The mock `register` call re-checks before creating the account, so a duplicate slipping past the async check still fails with the same already-registered message on the username field.
- **Success state:** mock service registers the normalized username with the password exactly as typed (in memory only); app redirects to `/sign-in` with a confirmation notice (e.g. "Account created. Please sign in.") and the username prefilled. *[A2.]*
- **Error states:** field errors per the table below; already-registered and could-not-check errors block submission (above). No account is created on any error.
- **Cross-links / navigation:** "Already have an account? Sign In" → `/sign-in`. Cancel per A4.

Proposed Sign Up field error messages:

| Problem | Message |
| --- | --- |
| Username empty | Enter your email address. |
| Username not a valid email | Enter a valid email address. |
| Edge whitespace (any field) | As above — must not start or end with whitespace. |
| Email already registered | This email address is already registered. Please sign in instead. |
| Email check could not run | We could not check that email address. Please try again. |
| Password empty (either password field) | Enter a password. / Enter your password again. |
| Password under 8 characters | Use at least 8 characters. |
| Password with no special character | Include at least one special character. |
| Confirm password differs | Passwords do not match. |

### A/C. Sign In specification

- **Purpose:** let a registered user authenticate against the mock service with email + password.
- **Route/page:** `/sign-in`, title `Sign in — Micoosoft`.
- **Entry points:** optional header **Sign in** link (A6); "Already have an account? Sign In" cross-link on `/sign-up`; direct URL; redirect target when an authenticated-only page (Change Password) is reached while signed out (proposal, C3).
- **Fields:**

  | Field | Label | Input type / autocomplete | Rules |
  | --- | --- | --- | --- |
  | Username | `Username (email address)` | `type="email"`, `autocomplete="email"` | Required; valid email format; no leading/trailing whitespace (global rule); **case-insensitive** (lower-cased for lookup) |
  | Password | `Password` | `type="password"`, `autocomplete="current-password"` | Required; no leading/trailing whitespace (global rule); **case-sensitive** — taken exactly as typed |

- **Actions:** **Log in** (`type="submit"`) and **Cancel** (`type="button"`; clears the form or navigates back — A4).
- **Validation:** both fields required, username valid email format, edge whitespace rejected on both. Field problems are shown as field errors (empty → "Enter your email address." / "Enter a password."; malformed email → "Enter a valid email address."; edge whitespace → the whitespace messages above) and the service is not called in that case. Sign-in does **not** re-apply the sign-up strength rules (length, special character): an old or seed password that breaks today's rules can still sign in; anything wrong at the service comes back as the one mismatch message.
- **Async / latency behaviour:** on submit (only after synchronous validation passes) the page calls the mocked authentication API (`POST /auth/login`) with simulated latency; the submit control shows a pending state and should not allow a duplicate submit while the call is in flight.
- **Success state:** mock service confirms the (normalized-email, exact-password) pair; app redirects to home (`''`). *[A1/A3: no session persisted in the proposal; whether/how a signed-in state is represented for reaching Change Password is C3.]*
- **Error states:** for an unknown email *and* for a wrong password alike, show exactly `Username and Password don't match` in red, in a `role="alert"` region at the top of the form (see "Accessibility" for focus handling). No field-level hint about which part was wrong — the red mismatch message therefore means only "no such email/password pair".
- **Cross-links / navigation:** "Not registered yet? Sign Up" → `/sign-up`. Cancel per A4.

### D. Change Password specification

- **Purpose:** let a signed-in user change their password by proving knowledge of the current password and choosing a new one, via the mock API.
- **Route/page:** `/change-password`, title `Change password — Micoosoft`.
- **Entry points:** authenticated-only assumption — only reachable by a logged-in user in the mock. Proposed entry point for Dev Manager/owner confirmation is open question **C1** (e.g. an account/header link shown when signed in, or a link from a future account area); until then the mockup shows the page standalone and implementation guards it (redirect to `/sign-in` when there is no signed-in mock user — proposal, C3). Every unresolved choice here is listed as a C-question below, not silently decided.
- **Fields:**

  | Field | Label | Input type / autocomplete | Rules |
  | --- | --- | --- | --- |
  | Current Password | `Current password` | `type="password"`, `autocomplete="current-password"` | Required; no leading/trailing whitespace (global rule); case-sensitive, exactly as typed; **must match the logged-in user's password** (verified via the mock API — below) |
  | New Password | `New password` | `type="password"`, `autocomplete="new-password"` | Required; standard complexity: minimum 8 characters and at least one special character; no leading/trailing whitespace (global rule); case-sensitive |
  | Confirm New Password | `Confirm new password` | `type="password"`, `autocomplete="new-password"` | Required; no leading/trailing whitespace (global rule); must match New Password exactly (case-sensitive equality) |

- **Actions:** **Update Password** (`type="submit"`) and **Cancel** (`type="button"`, never submits; clears the form or navigates back — A4/C4).
- **Validation:** Current Password: required → no edge whitespace → (on submit) verified against the logged-in user's stored mock password via the mock API; a mismatch is reported on the Current Password field and nothing is changed. New Password: required → no edge whitespace → 8+ characters → 1+ special character (same complexity as Sign Up). Confirm New Password: required → no edge whitespace → exact match with New Password, re-checked whenever either new-password field changes. Whether the new password may equal the current password is open question C6 (proposal: allow unless owner/Dev Manager decide otherwise; it is not in the owner's stated rules).
- **Async / latency behaviour:** the current-password verification and the update happen in one mock API call (`POST /auth/change-password`) with simulated latency (see mock contract); synchronous field rules run first and the API is not called while they fail. The Update Password control shows a pending state and should not allow a duplicate submit while the call is in flight. The mock service re-verifies the current password and the new-password rules server-side-style before changing anything, so a stale or bypassed client check still cannot change the password.
- **Success state:** mock service replaces the signed-in user's password in its in-memory copy (old password stops working for this mock session; the new password works for a subsequent mock sign-in). User-visible result (confirmation notice, landing page, or forced re-sign-in) is **open question C2** — the mockup must include a success state, but this plan does not decide the destination.
- **Error states:** current-password mismatch → field error on Current Password, e.g. proposed "Your current password is incorrect." *[Wording: C5.]*; new-password problems → the Sign Up password messages ("Use at least 8 characters.", "Include at least one special character.", edge-whitespace message) on New Password; mismatch → "Passwords do not match." on Confirm New Password; service failure → a form-level polite alert (e.g. "We could not update your password. Please try again.") with the stored password unchanged. In all error states the form keeps the user's typed values except where a security/usability choice is later agreed (e.g. clearing only Current Password — not proposed here).
- **Cross-links / navigation:** no Sign Up/Sign In cross-link (user is already signed in). Cancel returns as on the other forms (A4/C4). Any link to/from an account area depends on C1.

Proposed Change Password field error messages:

| Problem | Message |
| --- | --- |
| Current password empty | Enter your current password. |
| Current password does not match the logged-in user | Your current password is incorrect. *[C5]* |
| Edge whitespace (any field) | Your password must not start or end with whitespace. |
| New password empty | Enter a new password. |
| New password under 8 characters | Use at least 8 characters. |
| New password with no special character | Include at least one special character. |
| Confirm new password empty | Enter your new password again. |
| Confirm new password differs | Passwords do not match. |
| Update could not run (mock service error) | We could not update your password. Please try again. |

## Mock backend and data

A local Angular service mimics REST calls so the pages are written against the contract a real API would expose; swapping in a real backend later means changing the service internals, not the pages. Proposed location: `src/app/shared/auth/mock-auth.service.ts`, returning RxJS `Observable`s with simulated latency (default ~300 ms, configurable to 0 in tests) and a test-only way to force the next call to fail, so the error paths above are testable. Simulated latency applies to the async email check, login, registration, and password updates alike.

Proposed contract (paths are logical — nothing is called over the network in this phase). All flows: usernames are normalized (lower-cased) for lookup/storage after client sync validation; the service also normalizes defensively. Passwords are compared/stored exactly as typed in the mock and are never returned in any response.

| Call | Used by | Request | Success | Failure |
| --- | --- | --- | --- | --- |
| `GET /auth/check-email?email=…` | Sign Up (async check) | `email` query parameter — normalized (lower-cased) address | `200 { "email": "…", "registered": true \| false }` | `422 { "error": "invalid_email" }` if malformed (client should pre-validate and never call it that way); service error → client shows "could not check" and blocks submit |
| `POST /auth/register` | Sign Up (submit) | `{ "username": "…", "password": "…" }` | `201 { "username": "…" }` (never echoes the password) | `409 { "error": "email_already_registered" }` (any casing); `400` for validation problems the service re-checks (whitespace, email format, password complexity) |
| `POST /auth/login` | Sign In (submit) | `{ "username": "…", "password": "…" }` | `200 { "username": "…" }` | `401 { "error": "invalid_credentials" }` for unknown email and wrong password alike → client shows the exact red `Username and Password don't match` |
| `POST /auth/change-password` | Change Password (submit) | `{ "username": "…", "currentPassword": "…", "newPassword": "…" }` — proposal: the mock has no real session/token, so the signed-in user's normalized username identifies the account *[C3]*; a real API would derive the user from an authenticated session instead | `200 { "username": "…" }` (never echoes any password); the stored password for that user is replaced in the in-memory copy | `401 { "error": "invalid_current_password" }` if the current password does not match (nothing changes); `400` for validation problems the service re-checks (whitespace on any password, new-password complexity); `404 { "error": "user_not_found" }` if there is no such/signed-in mock user; service error → client shows "could not update" *[C3 covers how "signed-in user" is represented]* |

Service methods mirror the calls: `checkEmail(email)`, `register({ username, password })`, `login({ username, password })`, `changePassword({ username, currentPassword, newPassword })`. Lookup always compares the lower-cased email; passwords compare exactly. Failure modes for every call include the simulated-latency delay itself (pending UI state), a forced/test failure, and the status errors above; pages map failures as described in each specification and never display a password.

**Seed data:** `src/app/shared/auth/mock-users.json` holds exactly 5 dummy users, shape:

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

- **Prototype-only warning:** these 5 dummy users and their plaintext passwords are NOT production credentials and must never be reused as a production auth pattern. Real credentials must never be put in this file.
- Usernames are fictional `example.com` addresses, stored lower-case; lookups normalize to lower-case anyway. Seed passwords should satisfy the sign-up strength rules so manual testing is consistent. *[A9: owner/Dev Manager to confirm these placeholders.]*
- This is replaceable test data: editing the file changes who can sign in. New registrations and password changes during a session are applied to an in-memory copy only and are lost on page reload; the JSON file itself is never written to. *[Assumptions A7 (registrations) and C7 (password changes, same treatment proposed).]*

## Accessibility

Follow the contact page and home slider patterns already in the site, on all three forms:

- Every field has a visible `<label for>`, the correct `type` and `autocomplete`; placeholders are examples only, never labels.
- Errors: `aria-invalid="true"` on the field and `aria-describedby` pointing at its error (and hint, where both exist) element, matching the contact page. Errors are text, not colour alone; the red sign-in mismatch message additionally uses the exact sentence required by the owner.
- Failed submit: an error summary at the top of the form receives focus (`tabindex="-1"`) and lists each problem as a link to its field; inline field errors remain. A failed sign-in credential check puts focus on the alert region carrying `Username and Password don't match`. A failed change-password current-password check puts focus on/summarizes that field error the same way. Status changes (checking email, account created, password updated) use a polite live region, as the contact form's status line does.
- Keyboard: native inputs, buttons, and links only — full keyboard use with a visible focus style, Enter submits, Cancel never submits, tab order follows reading order. The mockup step checks contrast (including the red error text) and a keyboard-only pass before implementation.

## Testing plan

Tests are colocated `*.spec.ts` files (Vitest, as today), stubbing the mock auth service where noted. Every rule above gets a case.

**Validators / form model (all forms)**

- Username: empty or all-whitespace → required; `not-an-email` → valid-email; ` user@example.com` and `user@example.com ` → whitespace error (rejected, never trimmed); valid address passes; mixed-case valid address passes and normalizes to lower-case for lookup.
- Password (Sign Up, New Password, Confirm fields): 7 characters → length error, 8 characters passes length; no special character (letters/digits/internal space only) → special-character error; each of `!`, `@`, `#` satisfies it; leading/trailing whitespace → whitespace error on *every* password field, including Current Password and Confirm New Password; internal space allowed; all-whitespace → required.
- Confirm password (both pairs): empty → required; differs → mismatch on the confirm field; matches → passes; editing the first password after a match brings the mismatch back; editing confirm to match clears it. Password match is exact/case-sensitive (`Password1!` ≠ `password1!`).

**Sign Up page**

- Renders the three fields, Cancel, Sign up, and the "Already have an account? Sign In" link to `/sign-in`.
- Submitting empty/invalid shows the field messages and does not call `register`.
- Async check: not called while the username is sync-invalid (including edge whitespace — no silent trim before the call); called with the lower-cased address once valid; `USER@EXAMPLE.COM` is checked as `user@example.com`; simulated-latency pending state shows "Checking email address…" and disables Sign up; registered email (any casing) → already-registered message and blocked submit; available email clears it; service error → "could not check" message and blocked submit; a stale answer arriving after a newer edit is ignored.
- Success: `register` receives the normalized username and the password exactly as typed; a `409` answer maps back to the already-registered field message; success redirects to `/sign-in` with the confirmation notice and prefilled username.
- Cancel clears all fields and errors and navigates home/previous per A4.

**Sign In page**

- Renders username, password, Cancel, Log in, and "Not registered yet? Sign Up" → `/sign-up`.
- Empty username/password and malformed email show field messages and do not call `login`; edge whitespace on either field is a field error, not a silent trim.
- Case-insensitive username: signing in as `USER1@EXAMPLE.COM` against seed `user1@example.com` succeeds. Case-sensitive password: same username with differently-cased password fails.
- Unknown email and wrong password each show the exact red text `Username and Password don't match`, with no indication of which failed.
- Success calls `login` with the normalized username and redirects home; Cancel clears and navigates as on Sign Up.

**Change Password page**

- Renders Current Password, New Password, Confirm New Password, Update Password, and Cancel; no Sign Up/Sign In cross-link.
- Empty fields, edge whitespace on *any* of the three fields (including Current Password), a new password under 8 characters, and a new password with no special character each show their field messages and do not call `changePassword`.
- Confirm New Password differing from New Password (including by case) → mismatch on the confirm field; editing either field re-checks.
- Current-password mismatch: the mock answers `401 invalid_current_password` → error on the Current Password field, stored password unchanged (the old password still signs in afterwards).
- Success against the mock: correct current password + compliant, matching new password → `200`, stored password replaced in memory; afterwards the old password fails sign-in with the red mismatch message and the new password succeeds; no response ever contains a password.
- Forced service failure → "could not update" form-level message, stored password unchanged, no duplicate submit while pending.
- Cancel clears all fields and errors and navigates home/previous per A4/C4. Guard behaviour (redirect to `/sign-in` when not signed in) is tested once C3 is decided.

**Mock service**

- Loads exactly 5 seed users from the JSON; `checkEmail` answers case-insensitively (and reflects a registration made earlier in the session); `register` adds a user in memory and rejects a duplicate (any casing) with the already-registered result; `login` succeeds/fails as above; `changePassword` verifies the current password case-sensitively, rejects non-compliant new passwords, replaces the password only on full success, and rejects unknown users; no response ever contains a password; forced-failure hook produces an error the pages map to the "could not check"/"could not update" paths; latency is simulated by default and collapsible to 0 in tests.

**Site wiring and build**

- Header shows the Sign up link pointing to `/sign-up` (and the Sign in link too, if A6 is confirmed); all three new routes resolve with their titles; the `**` fallback is unchanged.
- `npm test` passes and `npm run build` succeeds. Manual pass: keyboard-only completion of all three forms, phone-width layout, and screen-reader announcement of the async-check, mismatch, and update-result messages.

## Acceptance criteria

Mapped to every owner bullet (A–E and the global rules); all must hold for the implementation PR. The mockup gate precedes implementation (see next steps).

**Global rules**

- [ ] Leading/trailing whitespace is rejected during validation on ALL input fields in all three forms — never silently trimmed (all-whitespace counts as empty/required).
- [ ] Email addresses are case-insensitive everywhere (`User@Example.com` ≡ `user@example.com`): async check, registration duplicate detection, sign-in lookup, and any username handling for change-password. Passwords remain case-sensitive and exactly as typed.

**A. Navigation (header)**

- [ ] The global header has a Sign Up link routing to `/sign-up` (and a Sign In link to `/sign-in` if A6 is confirmed).

**B. Sign Up page**

- [ ] Fields: Username (email), Password, Confirm Password. Actions: Sign Up (submit) and Cancel (clears the form or navigates back).
- [ ] Link "Already have an account? Sign In" routes to Sign In (`/sign-in`).
- [ ] Username: required, valid email format, and asynchronously checked (with simulated latency) that it is not already registered; a registered email blocks sign-up with a clear message.
- [ ] Password: required, minimum 8 characters, at least one special character (e.g. `!@#$%^&*`).
- [ ] Confirm Password: required and must match Password exactly.

**C. Sign In page**

- [ ] Fields: Username (email), Password. Actions: Log In (submit) and Cancel.
- [ ] Link "Not registered yet? Sign Up" routes to Sign Up (`/sign-up`).
- [ ] Both fields required; username must be a valid email format.
- [ ] On submit the mocked authentication API is called; if credentials fail, the exact error `Username and Password don't match` is displayed in red, without indicating which part failed.

**D. Change Password page**

- [ ] Fields: Current Password, New Password, Confirm New Password. Actions: Update Password and Cancel.
- [ ] Page is authenticated-only in the mock (only reachable by a logged-in user; C1/C3 decide entry and the signed-out behaviour).
- [ ] Current Password must match the logged-in user's password, verified via the mock API; a mismatch is a field error and changes nothing.
- [ ] New Password meets the standard complexity (8+ characters, 1+ special character, no leading/trailing whitespace) and matches Confirm New Password exactly.

**E. Mock backend and data**

- [ ] A local JSON file (`mock-users.json`) pre-populated with exactly 5 dummy users, marked prototype-only (plaintext passwords are not production credentials).
- [ ] A local mock service layer mimics RESTful API calls — email-availability check, register, login, and change-password — including simulated network latency for the async email check, login, registration, and password updates, with the failure modes in the contract above.

**Quality gates**

- [ ] Keyboard use, labels, `aria-invalid`/`aria-describedby`, error summary/focus, and live regions work as in the existing contact/slider patterns, on all three forms.
- [ ] `npm test` and `npm run build` pass, including the test cases enumerated above.
- [ ] Implementation started only after Dev Manager approval of this plan and the owner + Dev Manager human review of the UI/UX mockup covering all three flows including error states.

## Sequenced next steps (split by owner)

Implementation does **not** start before the mockup human review gate (step 3). No step may be skipped ahead.

1. **Product Owner — plan/spec (this document).** Done when this PR is open for Dev Manager review.
2. **Dev Manager — review/approval gate.** Review for technical feasibility, edge cases, and codebase alignment (routes, Signal Forms pattern, mock service placement, JSON import, test approach); leave notes or update this doc, resolve/accept the A- and C-questions, and explicitly approve to unblock UI/UX.
3. **UI/UX — interactive mockup.** After Dev Manager approval only: create/refresh the interactive HTML mockup (`registration-feature-mockup.html` or the standard mockups directory) covering **all three flows** — Sign Up, Sign In, and Change Password — including error states (field errors, async-check pending/already-registered, the exact red sign-in mismatch message on a failed login, current-password mismatch, and success states), as separately navigable pages matching `/sign-up`, `/sign-in`, `/change-password`. Contrast and keyboard-only pass included.
4. **Owner + Dev Manager — human review gate.** Pause. Notify the owner and Dev Manager to review the UI/UX mockup. Developers are assigned only after this gate approves the mockup. *[This is the gate the earlier Sign Up/Sign In mockup revision also sits behind for its changes.]*
5. **Developers — implementation (after gate 4 only).**
   1. Add the header Sign up link (and Sign In link if A6 confirmed) and the `/sign-up`, `/sign-in`, `/change-password` routes with titles/descriptions, following `app.routes.ts`; add the authenticated-only guard for Change Password as decided in C3.
   2. Add `mock-auth.service.ts` and `mock-users.json` (exactly 5 seed users) per the contract above, including `changePassword`. Importing JSON may need `resolveJsonModule` in `tsconfig.app.json` — a small, flagged config change for that implementation PR.
   3. Build the Sign Up page with Signal Forms: synchronous validators, global whitespace rule, confirm matching, then the debounced async email check with its pending/blocked states.
   4. Build the Sign In page: field validation, case-insensitive lookup via the service, case-sensitive password, and the red mismatch alert with the exact owner wording.
   5. Build the Change Password page: current/new/confirm fields, re-use of the password complexity and whitespace validators, current-password verification via the mock API, and the success/error states decided in C2/C5.
   6. Wire Cancel, cross-links, header/entry navigation, success redirects/notices, and the accessibility details (summary focus, live regions).
   7. Add the tests listed above; run `npm test` and `npm run build`; open the implementation PR for review. No real backend work starts from this plan.

## Open questions and assumptions for Dev Manager and owner review

Please confirm or override each assumption; implementation follows the answers, or these defaults if nobody objects.

Still-open items carried forward from the approved Sign Up/Sign In plan:

- **A1 — Post-sign-in landing (open question).** Proposal: redirect to home (`''`), since no account page exists. Is there a preferred landing page, or should a minimal "signed in" state be shown instead?
- **A2 — Post-sign-up landing (open question).** Proposal: redirect to `/sign-in` with an "Account created. Please sign in." notice and the username prefilled, rather than logging the user in automatically. Confirm, or prefer auto-login to home?
- **A3 — Session persistence (open question).** Proposal: none. A successful sign-in is an in-memory, in-page result for this mock phase — no cookie or `localStorage`, and the header does not change. Confirm this is enough for the mockup/demo, or should a signed-in display name in the header be mocked too? *(Directly affects C1/C3.)*
- **A4 — Cancel destination (assumption).** Proposal: Cancel clears the form and returns to the previous page, falling back to home (`/`) when there is none. Flagged here because browsers and deep links make "previous" fuzzy; home-only is the simpler alternative.
- **A5 — Special character definition (assumption).** Proposal: any non-alphanumeric, non-whitespace character (`!@#$%^&*…`); internal spaces are allowed in passwords but do not count as special. Confirm, or restrict to a listed set such as `!@#$%^&*()-_=+`?
- **A6 — Sign in in the header? (open question).** The owner allows a Sign Up link "and optionally a Sign In link" in the header. Proposal: add both — significantly, a Sign In entry point is also the natural home for a signed-in user's Change Password entry (see C1). Add a header Sign in link too?
- **A7 — Persistence of newly registered users (assumption).** Proposal: registrations live in memory for the session only — they survive SPA navigation (sign up, then sign in works) but a page reload restores the 5 JSON seed users. Confirm, or should the mock persist registrations in `localStorage` for demos?
- **A8 — Error wording and async timing (assumptions).** The already-registered, whitespace, and "could not check" messages, and the ~400 ms debounce with submit disabled while pending, are proposals for the mockup/review to adjust; the rules behind them are fixed by the owner's request.
- **A9 — Seed users (open question).** The plan uses fictional `user1…user5@example.com` accounts with rule-compliant passwords in `mock-users.json`. Owner/Dev Manager to confirm these placeholders, or supply preferred demo credentials (still fictional, still mock-only).

New Change Password questions:

- **C1 — How is Change Password reached? (open question)** The page is authenticated-only, but there is no account page (A1) and no session persistence (A3) yet. Options for reviewer choice: (a) a header/account link shown only when a mock user is signed in; (b) a link from a minimal signed-in state on home; (c) direct URL only, for mockup/demo purposes. Proposal for the mockup: show the page as independently navigable; implementation follows the chosen option.
- **C2 — Post-change destination (open question).** After a successful update: show a confirmation notice on `/change-password`, return home, or force re-sign-in with the new password? Proposal: confirmation notice on the page with a route home, and no forced re-sign-in in the mock — confirm or override.
- **C3 — "Logged-in user" in the mock (open question).** With no real session/token (A3), how does the mock know whose password to check/change, and what happens on a direct visit to `/change-password` while signed out? Proposal: the mock service holds an in-memory "current user" set by a successful `login` (and cleared on reload); the change-password request carries that normalized username (as in the contract table); the route guard redirects to `/sign-in` when there is no current user. A real API would instead derive the user from an authenticated session. Confirm the mock simplification, or prefer `localStorage`-backed current user so demos survive reload (ties to A7)?
- **C4 — Change Password Cancel destination (open question).** Same proposal as A4 (clear + previous page, fallback home)? For a signed-in user, home lands them signed-in in mock terms — is that acceptable, or should Cancel return to wherever C1's entry point lives?
- **C5 — Current-password error wording (open question).** Proposal: field error on Current Password, "Your current password is incorrect." Unlike sign-in, saying the *current password* half was wrong is the point of this form — confirm this does not need the sign-in-style single message. Also confirm the form-level service-failure wording ("We could not update your password. Please try again.").
- **C6 — May the new password equal the current password? (open question)** Not addressed by the owner's stated rules. Proposal: allowed (subject to complexity/match) unless the owner/Dev Manager want a "must differ" rule; if forbidden, the error sits on New Password.
- **C7 — Persistence of password changes (assumption).** Proposal mirrors A7: password changes apply to the in-memory copy only and are lost on page reload (the JSON file is never written to). Confirm, or persist like registrations if A7 moves to `localStorage`?
- **C8 — Does Change Password re-apply Sign Up complexity to the *current* password? (assumption)** Proposal: no — the current password is only checked for required/no-edge-whitespace and exact match via the API (a legacy/seed password that breaks today's rules can still be changed *from*). New Password gets full complexity. Confirm.

## Risks

- The mock looks like real auth if nobody reads the labels: pages and code must keep saying it does not send or store accounts anywhere real, mirroring the contact page's prototype honesty. Seed passwords in plain text are the standing reminder.
- Checking email availability before registration lets anyone probe which emails have accounts. Acceptable for a local mock; a real backend decision belongs to the future API plan, not this one.
- Change Password in a mock with no real session (C3) can look like proof that "being on the page" is authentication. The mockup and implementation must keep the authenticated-only assumption visible (guard + current-password verification) while making clear no real session protects anything yet.
- Scope creep across the gates: the Change Password mockup must wait for Dev Manager approval of this plan, and no implementation starts before the mockup human review — the gates are the control.
