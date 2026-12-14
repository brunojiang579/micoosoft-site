# User Authentication module plan: Dynamic Header Navigation, Sign Up, Sign In, User Account and Change Password

A plan for adding a User Authentication module (Dynamic Header Navigation, Sign Up, Sign In, and a User Account page hosting Change Password and Sign Out) to the existing static Angular site, using a mocked RESTful API service backed by a local JSON file. This document is the Product Owner plan/spec step in the workflow below and is for review only. It does not implement the feature, and this PR does not modify the mockup or any app code.

Workflow gates (implementation does not skip ahead):

1. Product Owner plan/spec (this document).
2. Dev Manager reviews for technical feasibility, logged-in/logged-out header state management, edge cases, and codebase alignment; leaves notes/updates or explicitly approves to unblock UI/UX.
3. UI/UX creates an interactive HTML mockup covering both header states (logged-out and logged-in), Sign Up, Sign In, and the User Account page with its Change Password section, including error states (`registration-feature-mockup.html` or the standard mockups directory).
4. Human review gate: pause and notify the owner and Dev Manager to review the UI/UX mockup before assigning developers.
5. Only after that mockup human review gate do developers implement, following "Sequenced next steps" below.

> Route direction: this plan specifies separate `/sign-up` and `/sign-in` pages plus a User Account page at `/account` (proposal — see H4) hosting profile details, Sign Out, and the Change Password form as a section on that page. That supersedes the earlier single-page mode-switcher mockup direction and the standalone `/change-password` page direction in the previous version of this plan. The mockup is being revised separately (separate Sign Up/Sign In pages, independently navigable previews); the dynamic-header, User Account and Full Name mockup scope waits for Dev Manager approval of this updated plan.

## Purpose and objective

Design, plan, and prototype a User Authentication module (Dynamic Header Navigation, Sign Up, Sign In, and a User Account page hosting Change Password and Sign Out) using a mocked RESTful API service backed by a local JSON file and an in-memory mock session, so the journeys can be designed, reviewed, and built before any real backend exists.

The owner's request (2026-12-14), in substance:

- **A. Dynamic Header Navigation:** in the logged-out state the top header displays **only the Sign Up link** — Sign In and Change Password links are hidden from the top navigation (users reach Sign In via the link on the Sign Up page). In the logged-in state the Sign Up link is hidden and the top header displays **"Hello, \<user's full name\>"**, the greeting (or entire greeting) acting as a hyperlink to the **User Account** page, which hosts Change Password and Sign Out.
- **B. Sign Up:** a header Sign Up link leads to a Sign Up page with fields **Full Name**, Username (email), Password, and Confirm Password, plus Sign Up and Cancel actions and an "Already have an account? Sign In" link. Full Name is required (it supports the logged-in header greeting) with no leading/trailing whitespace; Username is required, must be a valid email format, and is asynchronously checked against existing users so it is not already registered; Password is required, 8+ characters with at least one special character (e.g. `!@#$%^&*`); Confirm Password is required and must match exactly.
- **C. Sign In:** a registered user signs in with Username (email) and Password via the mocked auth API, with Log In and Cancel actions and a "Not registered yet? Sign Up" link. Both fields are required and the username must be a valid email format. On failure the exact red error `Username and Password don't match` is displayed. On success the session state is updated so the header dynamically switches to "Hello, \<user's full name\>".
- **D. User Account & Change Password:** the User Account view is reached by clicking "Hello, \<full name\>" when logged in. It displays basic profile details, a Sign Out button, and the Change Password form/section (Current Password, New Password, Confirm New Password; Update Password and Cancel actions). The current password must match the logged-in user; the new password must meet the complexity rules (8+, special character, no leading/trailing whitespace) and match its confirmation.
- **E. Mock backend:** a local JSON file (e.g. `mock-users.json`) with 5 dummy users, each containing `id`, `fullName`, `email`, and `password`, and a local mock service mimicking RESTful calls with simulated latency for the async email check, login, registration, and password updates.

### Global rules (apply to every field in every form)

1. **Whitespace:** leading/trailing whitespace is disallowed on ALL input fields — including Full Name — and is automatically rejected during validation. It is never silently trimmed away.
2. **Email case-insensitivity:** email addresses (usernames) are case-insensitive — `User@Example.com` is identical to `user@example.com`. Usernames are normalized (lower-cased) after synchronous validation passes, before any lookup/registration. Passwords remain case-sensitive and are taken exactly as typed (never lower-cased or trimmed).

## Scope and non-goals

In scope, after the workflow gates above:

- `/sign-up`, `/sign-in`, and `/account` pages (User Account hosting the Change Password section), a **dynamic header** whose auth area switches between the logged-out state (only a Sign Up link) and the logged-in state ("Hello, \<fullName\>" link to `/account`) based on the mock session, and cross-links/navigation between the views (Sign In is reached from the Sign Up page, not from the logged-out header).
- An **in-memory mock session** (see "Session state specification") set on successful sign-in, cleared on Sign Out, and used to guard `/account`, render the header greeting, and identify the user for Change Password. Mock only — see non-goals.
- Client-side validation for every rule in the per-feature specifications below, including the global whitespace rule on every field (Full Name included) and case-insensitive email normalization.
- A local mock auth service with a REST-shaped contract (see "Mock backend and data") covering the email-availability check, register, login, and change-password, returning user profiles without passwords, and a JSON file holding exactly 5 dummy seed users shaped `{ id, fullName, email, password }`.
- Unit/component tests for the rules below, plus a production build check.

Explicit non-goals:

- No real backend, API server, or database. No real endpoints are called.
- No real email verification, welcome email, or password reset / forgot-password flow.
- No production session security: the mock session is in-memory only for this phase — no hashing, encryption, tokens, session cookies, or `localStorage` persistence is proposed (see A3/H6), and no claim is made that this mock protects anything. Seed passwords sit in plain text in the mock JSON only and must never be used in production. Dummy users and plaintext passwords in `mock-users.json` are NOT production credentials or a production auth pattern. The session object must never carry a password (see the session specification).
- No change to deployment: the site stays a static Angular build served as today. No new environment variables or hosting configuration.
- No new pages beyond Sign Up, Sign In, and User Account (which hosts Change Password), and no change to existing pages except making the shared header auth area dynamic.
- No implementation before the mockup human review gate (step 4 above).

## Current state this builds on

- Angular 22.3 standalone components, Signal Forms (`@angular/forms/signals`), Vitest 5 for tests (`npm test`), `npm run build` for the production build.
- Routes today: `''`, `services`, `how-we-work`, `about`, `contact`, `privacy`, `terms`, plus a `**` redirect to `''`. New routes below follow the same kebab-case, single-segment style.
- Shared header/footer live in `src/app/app.html`. Today the header nav is static: Services, How we work, About, Contact, plus a "Start a conversation" pill to Contact. This plan makes only the header's auth area dynamic (see "Dynamic Header Navigation"); the existing nav links and pill are unchanged.
- The contact page is the form pattern to follow: Signal Forms model, `required`/`email` validators, errors shown after a submit attempt, `<label for>` per field, `aria-invalid` and `aria-describedby` wired to per-field error text, and a polite live status line. The home slider shows the same care for `aria-live` regions and labelled controls.

## Dynamic Header Navigation

The shared header (`src/app/app.html`) gains an auth area whose contents depend solely on whether a mock session exists (see "Session state specification"). The existing main-nav links (Services, How we work, About, Contact) and the "Start a conversation" pill render unchanged in both states; only the auth area switches.

| Header auth area          | Logged-out (no mock session)                                                                                     | Logged-in (mock session present)                                                                                                |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Sign Up link (`/sign-up`) | **Shown — the only auth link in the top header**                                                                 | Hidden                                                                                                                          |
| Sign In link (`/sign-in`) | **Hidden** — reached via "Already have an account? Sign In" on the Sign Up page (or direct URL / guard redirect) | Hidden                                                                                                                          |
| Change Password link      | **Hidden** — Change Password is a section on `/account`, reached via the greeting link                           | Hidden as a top-nav link; reached via the greeting link                                                                         |
| Greeting link             | Not shown                                                                                                        | **"Hello, \<fullName\>" shown, acting as a hyperlink to `/account`** (User Account: profile, Sign Out, Change Password section) |

Rules:

- **Logged-out state:** display **only** the Sign Up link in the top header. Sign In and Change Password links are not present in the top navigation.
- **Logged-in state:** hide the Sign Up link and display `Hello, <fullName>` in the top header, where `<fullName>` is the signed-in user's full name from the session (entered on Sign Up, or from the seed record). The greeting — the entire greeting text — is a hyperlink (`<a routerLink="/account">Hello, Jane Doe</a>` in shape) to the User Account page. It must be a real link: keyboard-focusable, visible focus style, descriptive accessible name (see "Accessibility").
- **Re-rendering:** the header re-renders immediately whenever the session changes:
  - successful sign-in sets the session → header switches to the logged-in greeting;
  - Sign Out clears the session → header switches back to the logged-out Sign Up-only state;
  - successful registration sets a session **only if** Sign Up auto-signs-in — that is open question **H1** (proposal below keeps the previous A2 behaviour: no session on registration, redirect to Sign In). If H1 is resolved the other way, registration must set the session the same way sign-in does and the header must switch in the same render.
  - a failed sign-in, failed registration, or failed password change never changes the session, so the header is unchanged (still logged-out after a failed sign-in).
- **A6 resolved:** the previous version of this plan left "optionally a Sign In header link" open (old A6). The owner's dynamic-header requirement supersedes it: **Sign In is NOT in the logged-out top header**. A6 is marked resolved in "Open questions" below and is no longer an open choice.

## Proposed routes and header change

| Route      | Page                                                      | Title (following existing pattern) |
| ---------- | --------------------------------------------------------- | ---------------------------------- |
| `/sign-up` | Sign Up                                                   | `Sign up — Micoosoft`              |
| `/sign-in` | Sign In                                                   | `Sign in — Micoosoft`              |
| `/account` | User Account (profile, Sign Out, Change Password section) | `Your account — Micoosoft`         |

The standalone `/change-password` route proposed in the previous version of this plan is superseded: Change Password is now a form/section on the User Account page at `/account` (proposed route — the `/account/change-password` alternative is open question **H4**). The header change, the only change to existing markup beyond the auth area described above, is: add the dynamic auth area to the main nav (Sign Up link after Contact when logged out; greeting link when logged in). The "Start a conversation" pill stays as the contact call to action.

## Session state specification (mock)

The mock needs just enough session state for the header greeting, the `/account` guard, and Change Password identity. This is a **mock/in-memory session only** — it is not a production session mechanism, carries no token/cookie, and makes no security claim. Dev Manager review explicitly covers this state management (workflow step 2).

**What a session holds** — exactly the signed-in user's profile, never credentials:

```text
{ "id": "…", "fullName": "…", "email": "…" }   // email stored lower-cased
```

- The session object **never contains a password**, and neither the header greeting nor the User Account profile rendering may read or display a password. (The mock service keeps the plain-text password in its own in-memory user store, behind the API contract; pages only ever receive the profile above.)
- There is at most one session at a time (single-user mock). No session means logged-out.

**How it is set:**

- On **successful sign-in**, the Sign In page stores the profile returned by the mock `login` response (`{ id, fullName, email }`, no password) as the current session. The header re-renders to the logged-in greeting in the same update.
- On **successful registration**, a session is set **only if** H1 resolves to auto-sign-in; otherwise no session is created and the previous "redirect to Sign In" proposal (A2) stands. Flagged here because the header consequence differs (see H1).

**How it is cleared:**

- **Sign Out** (button on `/account`) clears the session locally — no mock logout call is proposed (see "Mock backend and data"). The header immediately re-renders to the logged-out state (Sign Up link only), and because `/account` is guarded, the now-sessionless user can no longer reach it. Post-sign-out landing is open question **H5** (proposal: home `''`).

**Guard:**

- `/account` (profile + Sign Out + Change Password section) is reachable **only when logged in**. A visitor with no session who requests `/account` directly is redirected to `/sign-in`. _[Assumption — flagged as open question H5 for Dev Manager/owner confirmation; redirecting to Sign In is the proposal, since logged-out users have no Sign In header link to find it by.]_ The guard also covers any future `/account` sub-route if H4 chooses `/account/change-password`.
- In the mockup (before implementation), the guard is represented as a described state/flow, not enforced — the standalone previews are for design review.

**Lifetime:** the session lives in memory for the page's lifetime (SPA navigation preserves it; a page reload clears it and restores the logged-out header). Persisting it (e.g. `localStorage`) is open question **H6/A3** — not proposed for this mock phase.

Where the session lives in code (implementation detail for Dev Manager confirmation, step 5): held by the mock auth service (or a small session store it owns) so the header, guard, and pages all read one source of truth and the header re-renders on change. Pages never keep a second copy of the "current user".

## User stories

- **New visitor signing up:** As a new visitor, I want to create an account with my full name, my email address, and a password I type twice, so that I can later sign in as a registered user — and so the site can greet me by name once I'm signed in. I also want to know immediately if that email is already registered, and to get from Sign Up to Sign In in one click if it is (or if I already have an account).
- **Visitor seeing the header logged-out:** As a visitor who is not signed in, I want the top header to offer me only **Sign up**, so I always have one clear way to start; I reach Sign In from the link on the Sign Up page when I already have an account.
- **Registered user signing in:** As a registered user, I want to sign in with my email address and password (regardless of the capitalisation of my email address), so that I can use the site as a signed-in user — greeted in the header as "Hello, \<my full name\>". If my credentials are wrong, I want one clear red message — without being told which part was wrong — and I want the header to stay signed-out.
- **Signed-in user opening their account:** As a signed-in user, I want clicking "Hello, \<my name\>" in the header to open my User Account page, so I can see my profile details, sign out, and change my password in one place.
- **Signed-in user changing password:** As a signed-in user on my account page, I want to prove I know my current password and set a new one (with confirmation), so that my password can be rotated without contacting anyone. If my current password is wrong, or my new passwords do not meet the rules or do not match, I want field-level errors that tell me what to fix.
- **Signed-in user signing out:** As a signed-in user, I want a Sign Out button on my account page that immediately returns the header to its signed-out state (Sign Up link only) and closes my account page to me, so I can hand the device/browser to someone else without leaving myself visibly signed in.
- **Signed-out user blocked from the account page:** As a signed-out visitor who follows a bookmark or typed `/account` directly, I want to be sent to Sign In instead of seeing an account page, so nobody can open account controls without signing in first.
- **User hitting validation or mismatch errors:** As a user filling in any of these forms, I want every field (including Full Name and passwords) to reject leading/trailing whitespace instead of silently trimming it, email addresses to be treated case-insensitively, and mismatched/weak passwords and an already-registered email to be called out on the relevant field, so that I never submit a credential that differs from the one I think I entered.

## User flows

### Header (session-driven)

1. On first load there is no session: the header shows the Sign Up link only (no Sign In, no Change Password link).
2. Successful sign-in sets the session (see "Session state specification"): the Sign Up link disappears and "Hello, \<fullName\>" appears as a link to `/account`, on every page (the header is shared).
3. Clicking the greeting navigates to `/account`.
4. Sign Out clears the session: the greeting disappears, the Sign Up link returns, and `/account` is guarded again.
5. Any failed auth attempt (sign-in mismatch, registration validation, password-change errors) leaves the session — and therefore the header — exactly as it was.

### Sign up

1. Visitor clicks **Sign up** in the header (the only auth link when logged out) or arrives by direct URL and lands on `/sign-up`.
2. Visitor fills in **Full Name**, username (email), password, and confirm password. Field-by-field rules are in the Sign Up specification below.
3. An automated (asynchronous, latency-simulated) check confirms the email is not already registered. Already-registered users are pointed to Sign In.
4. Visitor submits with **Sign up**. On success the mock service registers the full name, normalized email, and password (in memory only, see the mock service section). _[Open question H1/A2: proposal — redirect to `/sign-in` with a confirmation notice, e.g. "Account created. Please sign in.", and the username prefilled, creating **no** session. Alternative — auto-sign-in: set the session from the registration response and switch the header to the greeting.]_
5. **Cancel** clears the form and returns to the previous page, or home (`/`) if there is no safe previous page. _[Assumption A4.]_
6. A line under the buttons, "Already have an account? Sign In", links to `/sign-in` — for a logged-out visitor this is the way to reach Sign In.

### Sign in

1. Visitor reaches `/sign-in` from the "Already have an account? Sign In" cross-link on the Sign Up page, by direct URL, or via the `/account` guard redirect. (There is deliberately no Sign In link in the logged-out top header.)
2. Visitor enters username and password, then submits with **Log in**. Submission calls the mock login service.
3. On success the app stores the returned profile (`{ id, fullName, email }`) as the session, so the header immediately switches from the Sign Up link to "Hello, \<fullName\>", and lands the user per _[open question A1 — revised: home (`''`) or `/account`; proposal home, since the header now communicates the signed-in state on every page]_.
4. On failure (unknown email or wrong password) the exact red message `Username and Password don't match` is shown, no session is set, and the header remains in its logged-out state. Nothing reveals which half was wrong.
5. **Cancel** clears the form and returns as on Sign Up.
6. A line under the buttons, "Not registered yet? Sign Up", links to `/sign-up`.
7. Field problems (empty or malformed email, empty password) are shown as field errors before the service is called, so the red mismatch message means only "no such email/password pair".

### User Account & Change Password

1. A signed-in user clicks **"Hello, \<fullName\>"** in the header (or, once signed in, navigates directly) and lands on `/account`. A signed-out visitor requesting `/account` is redirected to `/sign-in` by the guard (proposal H5).
2. The page shows the user's basic profile details (**full name and email — never the password**), a **Sign Out** button, and the **Change Password** form/section: Current Password, New Password, Confirm New Password, with **Update Password** and **Cancel** actions.
3. The user enters the three passwords and submits with **Update Password**. Submission calls the mock change-password service, which verifies the current password against the **session user's** stored (mock) password. New-password rules are as in Sign Up.
4. On success the mock service replaces that user's password (in memory only). What the user sees next — a confirmation notice staying on `/account`, a return home, or forced re-sign-in — is open question **H2/C2** (proposal: confirmation notice on `/account`, stay signed in). The mockup must show a success state; the destination is not decided by this plan.
5. On failure: a wrong current password is reported on the Current Password field (proposed wording in the specification; final wording is C5); new-password complexity/match problems are field errors as in Sign Up. The stored password is unchanged unless every check passes, and the session/header are unchanged.
6. **Sign Out** clears the session locally (no mock call — see "Mock backend and data"), restores the logged-out header, and leaves `/account` (landing per H5).
7. **Cancel** (on the Change Password section) clears that form and returns as on Sign Up/Sign In (previous page or home). _[Assumption A4, extended by C4.]_ There is no Sign Up/Sign In cross-link on this page (the user is already signed in).

## Structured specification

Both preceding forms follow the contact-page pattern: one labelled field per row, errors shown after a submit attempt (and, for the async email check, as soon as that check answers), `novalidate` on the form element, and a live-region status/summary (see "Accessibility"). The Change Password section on `/account` follows the same pattern. The header greeting is a link, not a form control.

Shared definitions used by all specifications:

- **"Special character"** means any character that is not a letter (`A-Z`, `a-z`), not a digit (`0-9`), and not whitespace — for example `! @ # $ % ^ & * ( ) - _ = + [ ] { } ; : ' " , . < > / ? \ | ~`. Internal spaces in a password are allowed and count toward length, but a space does not count as the special character. _[Assumption A5 — for reviewer confirmation.]_
- **Whitespace rule (every field, all forms — Full Name included):** leading or trailing whitespace is a validation error, never silently trimmed away. Passwords are taken exactly as typed, so trimming them would change the credential the user thinks they set/entered. The username is checked on its raw value first; only after it passes (no edge whitespace, valid email) is it lower-cased and used for the registered-email check, registration, login, and (if it is ever sent) change-password account identification. Proposed wording: Full Name — "Your full name must not start or end with whitespace."; username — "Your email address must not start or end with whitespace."; passwords — "Your password must not start or end with whitespace." A value that is entirely whitespace counts as empty, so the required message is shown for it instead. **Internal spaces are allowed** where they make sense (Full Name: "Mary Jane Watson"; passwords) — only leading/trailing whitespace is rejected.
- **Case rule:** emails/usernames are normalized to lower-case before lookup; passwords are compared exactly (case-sensitive) and are never lower-cased or trimmed. Full Name is **not** case-normalized: it is stored and displayed exactly as typed (after passing the no-edge-whitespace rule, so there is nothing to trim).
- **Greeting rule:** the logged-in header greeting is exactly `Hello, <fullName>` using the session's `fullName` **verbatim** — no trimming, re-casing, shortening, or fallback transformation (fallback for a missing/empty `fullName` is open question H3). Because Sign Up rejects edge whitespace in Full Name, the verbatim value never renders with stray edge spaces.
- **Proposed field error messages** (reviewer may reword; the rules are not negotiable) are tabulated per form below. Confirm-password matching is re-checked whenever either password field changes, the error sits on the confirm field, and it is only reported once both fields are non-empty; an empty confirm field reports "required" instead.

### A/B. Sign Up specification

- **Purpose:** let a new visitor register an account (full name + email + password) in the mock user store, supplying the `fullName` the logged-in header greeting will display.
- **Route/page:** `/sign-up`, title `Sign up — Micoosoft`.
- **Entry points:** header **Sign up** link (the only auth link shown when logged out); "Not registered yet? Sign Up" cross-link on `/sign-in`; direct URL.
- **Fields:**

  | Field            | Label                      | Input type / autocomplete                        | Rules                                                                                                                                                                                                  |
  | ---------------- | -------------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
  | Full Name        | `Full name`                | `type="text"`, `autocomplete="name"`             | **Required**; no leading/trailing whitespace (global rule — rejected, never trimmed); internal spaces allowed; stored and later displayed (header greeting, User Account profile) **exactly as typed** |
  | Username         | `Username (email address)` | `type="email"`, `autocomplete="email"`           | Required; valid email format; no leading/trailing whitespace (global rule); case-insensitive (normalized to lower-case after sync validation); asynchronous already-registered check (below)           |
  | Password         | `Password`                 | `type="password"`, `autocomplete="new-password"` | Required; minimum 8 characters; at least one special character; no leading/trailing whitespace; case-sensitive, taken exactly as typed                                                                 |
  | Confirm Password | `Confirm password`         | `type="password"`, `autocomplete="new-password"` | Required; no leading/trailing whitespace; must match Password exactly (case-sensitive equality)                                                                                                        |

- **Actions:** **Sign up** (`type="submit"`) and **Cancel** (`type="button"`, never submits; clears the form or navigates back — A4).
- **Validation (per field):** as in the table. Full Name: required → no edge whitespace (internal spaces fine; not email-format-checked, not length-checked beyond required — any further rule is for the reviewer, none is proposed). Username: required → no edge whitespace → valid email format → async availability. Password: required → no edge whitespace → 8+ characters → 1+ special character. Confirm: required → no edge whitespace → exact match with Password.
- **Async / latency behaviour:** the already-registered check is asynchronous against the mock service with simulated network latency (see mock contract). Runs only when the username has passed all synchronous rules, so the service is never called with a malformed address. Timing (proposal): when the field loses focus with a valid value, and again debounced (~400 ms) while typing starts a new valid value; a newer check cancels any in-flight one, and stale answers are ignored. Pending state: a polite live-region text "Checking email address…" appears by the username field, and the **Sign up** button is disabled while a check is pending or has failed — the form cannot be submitted on an unchecked or rejected email. If the email is registered, the already-registered field error is shown with `aria-invalid`, and the Sign In cross-link is the way forward. If the check itself fails (mock service error), the "could not check" message blocks submission the same way. The mock `register` call re-checks before creating the account, so a duplicate slipping past the async check still fails with the same already-registered message on the username field.
- **Success state:** mock service registers the full name (verbatim), normalized email, and password exactly as typed (in memory only), assigns the new user an `id`, and returns the profile `{ id, fullName, email }` (never the password). What the app does with that profile — session + header switch, or redirect to Sign In — is **H1/A2** (proposal: no session; redirect to `/sign-in` with a confirmation notice, e.g. "Account created. Please sign in.", username prefilled).
- **Error states:** field errors per the table below; already-registered and could-not-check errors block submission (above). No account is created on any error, and no session is set on any error.
- **Cross-links / navigation:** "Already have an account? Sign In" → `/sign-in`. Cancel per A4.

Proposed Sign Up field error messages:

| Problem                                | Message                                                           |
| -------------------------------------- | ----------------------------------------------------------------- |
| Full Name empty                        | Enter your full name.                                             |
| Full Name edge whitespace              | Your full name must not start or end with whitespace.             |
| Username empty                         | Enter your email address.                                         |
| Username not a valid email             | Enter a valid email address.                                      |
| Edge whitespace (username/passwords)   | As above — must not start or end with whitespace.                 |
| Email already registered               | This email address is already registered. Please sign in instead. |
| Email check could not run              | We could not check that email address. Please try again.          |
| Password empty (either password field) | Enter a password. / Enter your password again.                    |
| Password under 8 characters            | Use at least 8 characters.                                        |
| Password with no special character     | Include at least one special character.                           |
| Confirm password differs               | Passwords do not match.                                           |

### A/C. Sign In specification

- **Purpose:** let a registered user authenticate against the mock service with email + password and establish the mock session.
- **Route/page:** `/sign-in`, title `Sign in — Micoosoft`.
- **Entry points:** "Already have an account? Sign In" cross-link on `/sign-up` (the primary logged-out route — there is **no** Sign In header link when logged out); direct URL; redirect target when `/account` is reached while signed out (proposal H5).
- **Fields:**

  | Field    | Label                      | Input type / autocomplete                            | Rules                                                                                                                     |
  | -------- | -------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
  | Username | `Username (email address)` | `type="email"`, `autocomplete="email"`               | Required; valid email format; no leading/trailing whitespace (global rule); **case-insensitive** (lower-cased for lookup) |
  | Password | `Password`                 | `type="password"`, `autocomplete="current-password"` | Required; no leading/trailing whitespace (global rule); **case-sensitive** — taken exactly as typed                       |

- **Actions:** **Log in** (`type="submit"`) and **Cancel** (`type="button"`; clears the form or navigates back — A4).
- **Validation:** both fields required, username valid email format, edge whitespace rejected on both. Field problems are shown as field errors (empty → "Enter your email address." / "Enter a password."; malformed email → "Enter a valid email address."; edge whitespace → the whitespace messages above) and the service is not called in that case. Sign-in does **not** re-apply the sign-up strength rules (length, special character): an old or seed password that breaks today's rules can still sign in; anything wrong at the service comes back as the one mismatch message.
- **Async / latency behaviour:** on submit (only after synchronous validation passes) the page calls the mocked authentication API (`POST /auth/login`) with simulated latency; the submit control shows a pending state and should not allow a duplicate submit while the call is in flight.
- **Success state:** mock service confirms the (normalized-email, exact-password) pair and returns the user profile `{ id, fullName, email }` (never the password). The app stores that profile as the session, so the shared header **dynamically switches** — Sign Up link hidden, "Hello, \<fullName\>" link shown — and redirects per _[open question A1, revised: home (`''`) proposed; `/account` is the alternative now that an account page exists]_.
- **Error states:** for an unknown email _and_ for a wrong password alike, show exactly `Username and Password don't match` in red, in a `role="alert"` region at the top of the form (see "Accessibility" for focus handling). No field-level hint about which part was wrong — the red mismatch message therefore means only "no such email/password pair". A failed sign-in sets **no session** and leaves the header in its logged-out state.
- **Cross-links / navigation:** "Not registered yet? Sign Up" → `/sign-up`. Cancel per A4.

### D. User Account & Change Password specification

- **Purpose:** give a signed-in user one account page showing their basic profile, a way to end the mock session (Sign Out), and the Change Password form — reached by clicking "Hello, \<fullName\>" in the header.
- **Route/page:** `/account`, title `Your account — Micoosoft` _(proposal — `/account/change-password` is the H4 alternative; pick one before UI/UX: whichever wins, Sign Out and the profile stay on the User Account page and Change Password is a section of it or its sub-page per H4)_.
- **Entry points:** the header greeting link when logged in (primary); direct URL when logged in. Signed-out direct requests hit the guard (redirect to `/sign-in`, proposal H5 — see "Session state specification").
- **Page contents:**

  | Region                  | Contents                                                                                              | Rules                                                                                                                                                                                                       |
  | ----------------------- | ----------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | Profile details         | The session user's **full name** and **email** (e.g. a definition list: "Full name — …", "Email — …") | Rendered from the session profile only; **never the password** (the session holds none). Full name shown verbatim. Heading should greet or name the account, e.g. "Your account".                           |
  | Sign Out                | **Sign Out** button (`type="button"`)                                                                 | Clears the mock session locally (no mock logout call — see mock contract), restores the logged-out header, and leaves the page (landing per H5, proposal home). Must never submit the Change Password form. |
  | Change Password section | The form below (Current / New / Confirm New + **Update Password** / **Cancel**)                       | Acts on the **session user** (see fields). Section heading distinct from the page heading, e.g. "Change password".                                                                                          |

- **Change Password fields** (tied explicitly to the logged-in session user: "must match the logged-in user's password" means the user identified by the session `{ id, fullName, email }`, verified by the mock service against its in-memory store):

  | Field                | Label                  | Input type / autocomplete                            | Rules                                                                                                                                                                    |
  | -------------------- | ---------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
  | Current Password     | `Current password`     | `type="password"`, `autocomplete="current-password"` | Required; no leading/trailing whitespace (global rule); case-sensitive, exactly as typed; **must match the session user's password** (verified via the mock API — below) |
  | New Password         | `New password`         | `type="password"`, `autocomplete="new-password"`     | Required; standard complexity: minimum 8 characters and at least one special character; no leading/trailing whitespace (global rule); case-sensitive                     |
  | Confirm New Password | `Confirm new password` | `type="password"`, `autocomplete="new-password"`     | Required; no leading/trailing whitespace (global rule); must match New Password exactly (case-sensitive equality)                                                        |

- **Actions:** **Update Password** (`type="submit"`) and **Cancel** (`type="button"`, never submits; clears the form or navigates back — A4/C4).
- **Validation:** Current Password: required → no edge whitespace → (on submit) verified against the session user's stored mock password via the mock API; a mismatch is reported on the Current Password field and nothing is changed. New Password: required → no edge whitespace → 8+ characters → 1+ special character (same complexity as Sign Up). Confirm New Password: required → no edge whitespace → exact match with New Password, re-checked whenever either new-password field changes. Whether the new password may equal the current password is open question C6 (proposal: allow unless owner/Dev Manager decide otherwise; it is not in the owner's stated rules).
- **Async / latency behaviour:** the current-password verification and the update happen in one mock API call (`POST /auth/change-password`) with simulated latency (see mock contract); synchronous field rules run first and the API is not called while they fail. The Update Password control shows a pending state and should not allow a duplicate submit while the call is in flight. The mock service re-verifies the current password and the new-password rules before changing anything, so a stale or bypassed client check still cannot change the password.
- **Success state:** mock service replaces the session user's password in its in-memory copy (old password stops working for this mock session; the new password works for a subsequent mock sign-in). The session itself is unchanged (same user, still signed in). User-visible result (confirmation notice on `/account`, landing page, or forced re-sign-in) is **open question H2/C2** — the mockup must include a success state, but this plan does not decide the destination.
- **Error states:** current-password mismatch → field error on Current Password, e.g. proposed "Your current password is incorrect." _[Wording: C5.]_; new-password problems → the Sign Up password messages ("Use at least 8 characters.", "Include at least one special character.", edge-whitespace message) on New Password; mismatch → "Passwords do not match." on Confirm New Password; service failure → a form-level polite alert (e.g. "We could not update your password. Please try again.") with the stored password unchanged. In all error states the form keeps the user's typed values except where a security/usability choice is later agreed (e.g. clearing only Current Password — not proposed here) and the header/session are unchanged.
- **Cross-links / navigation:** no Sign Up/Sign In cross-link on `/account` (the user is signed in; the header greeting is the way back). Cancel returns as on the other forms (A4/C4). Sign Out per H5.

Proposed Change Password field error messages:

| Problem                                          | Message                                              |
| ------------------------------------------------ | ---------------------------------------------------- |
| Current password empty                           | Enter your current password.                         |
| Current password does not match the session user | Your current password is incorrect. _[C5]_           |
| Edge whitespace (any field)                      | Your password must not start or end with whitespace. |
| New password empty                               | Enter a new password.                                |
| New password under 8 characters                  | Use at least 8 characters.                           |
| New password with no special character           | Include at least one special character.              |
| Confirm new password empty                       | Enter your new password again.                       |
| Confirm new password differs                     | Passwords do not match.                              |
| Update could not run (mock service error)        | We could not update your password. Please try again. |

## Mock backend and data

A local Angular service mimics REST calls so the pages are written against the contract a real API would expose; swapping in a real backend later means changing the service internals, not the pages. Proposed location: `src/app/shared/auth/mock-auth.service.ts`, returning RxJS `Observable`s with simulated latency (default ~300 ms, configurable to 0 in tests) and a test-only way to force the next call to fail, so the error paths above are testable. Simulated latency applies to the async email check, login, registration, and password updates alike. The service also owns the mock session (see "Session state specification"): set by a successful `login` (and by `register` only if H1 chooses auto-sign-in), cleared locally by Sign Out, cleared on page reload by virtue of being in-memory.

Proposed contract (paths are logical — nothing is called over the network in this phase). All flows: emails are normalized (lower-cased) for lookup/storage after client sync validation; the service also normalizes defensively. Passwords are compared/stored exactly as typed in the mock and are **never returned in any response** — `register` and `login` return the user **profile** `{ id, fullName, email }`, which is exactly what the session holds. The UI labels the email field "Username (email address)"; the stored/contract field name is `email` everywhere (seed, requests, responses), per the owner's user shape E.

| Call                            | Used by                               | Request                                                                                                                                                                                                                                                          | Success                                                                                                                                                                                                    | Failure                                                                                                                                                                                                                                                                                                                                                                                             |
| ------------------------------- | ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /auth/check-email?email=…` | Sign Up (async check)                 | `email` query parameter — normalized (lower-cased) address                                                                                                                                                                                                       | `200 { "email": "…", "registered": true \| false }`                                                                                                                                                        | `422 { "error": "invalid_email" }` if malformed (client should pre-validate and never call it that way); service error → client shows "could not check" and blocks submit                                                                                                                                                                                                                           |
| `POST /auth/register`           | Sign Up (submit)                      | `{ "fullName": "…", "email": "…", "password": "…" }` — full name verbatim (already passed the no-edge-whitespace rule), email normalized                                                                                                                         | `201 { "id": "…", "fullName": "…", "email": "…" }` (profile only — never echoes the password; the app sets a session from it only if H1 chooses auto-sign-in)                                              | `409 { "error": "email_already_registered" }` (any casing); `400` for validation problems the service re-checks (Full Name whitespace, email format, password complexity)                                                                                                                                                                                                                           |
| `POST /auth/login`              | Sign In (submit)                      | `{ "email": "…", "password": "…" }`                                                                                                                                                                                                                              | `200 { "id": "…", "fullName": "…", "email": "…" }` (profile only — the app stores it as the session and the header switches to the greeting)                                                               | `401 { "error": "invalid_credentials" }` for unknown email and wrong password alike → client shows the exact red `Username and Password don't match`, sets no session, header unchanged                                                                                                                                                                                                             |
| `POST /auth/change-password`    | User Account (Change Password submit) | `{ "currentPassword": "…", "newPassword": "…" }` — proposal: the mock service identifies the user from its in-memory session (set by `login`) _[C3, revised — see open questions]_; a real API would derive the user from an authenticated session/token instead | `200 { "id": "…", "fullName": "…", "email": "…" }` (profile only — never echoes any password); the stored password for the session user is replaced in the in-memory copy; the session itself is unchanged | `401 { "error": "invalid_current_password" }` if the current password does not match the session user (nothing changes); `400` for validation problems the service re-checks (whitespace on any password, new-password complexity); `401 { "error": "no_session" }` if there is no signed-in mock user (client/guard should prevent reaching this); service error → client shows "could not update" |
| _(none)_ Sign Out               | User Account (Sign Out button)        | —                                                                                                                                                                                                                                                                | Local only: the app/service clears the in-memory session; the header re-renders logged-out and `/account` is guarded again                                                                                 | —                                                                                                                                                                                                                                                                                                                                                                                                   |

**Sign Out needs no mock call.** Proposal: Sign Out is purely local session clearing — there is no server-side session to invalidate in this mock, so no `POST /auth/logout` endpoint is needed. (A real API would invalidate a token server-side; that belongs to the future API plan.)

Service methods mirror the calls: `checkEmail(email)`, `register({ fullName, email, password })`, `login({ email, password })`, `changePassword({ currentPassword, newPassword })`, plus session accessors the header/guard/pages share (e.g. `currentUser()` / a session signal, `signOut()` clearing it locally). Lookup always compares the lower-cased email; passwords compare exactly. Failure modes for every call include the simulated-latency delay itself (pending UI state), a forced/test failure, and the status errors above; pages map failures as described in each specification and never display a password.

**Seed data:** `src/app/shared/auth/mock-users.json` holds exactly 5 dummy users, **each with exactly the shape `{ id, fullName, email, password }`**:

```json
[
  {
    "id": "user-1",
    "fullName": "User One",
    "email": "user1@example.com",
    "password": "Password1!"
  },
  {
    "id": "user-2",
    "fullName": "User Two",
    "email": "user2@example.com",
    "password": "Password2@"
  },
  {
    "id": "user-3",
    "fullName": "User Three",
    "email": "user3@example.com",
    "password": "Password3#"
  },
  {
    "id": "user-4",
    "fullName": "User Four",
    "email": "user4@example.com",
    "password": "Password4$"
  },
  {
    "id": "user-5",
    "fullName": "User Five",
    "email": "user5@example.com",
    "password": "Password5%"
  }
]
```

(The `fullName` values above are placeholders pending A9 confirmation; the field, shape, and rule-compliance are the proposal.)

Rules for the file:

- **Prototype-only warning:** these 5 dummy users and their plaintext passwords are NOT production credentials and must never be reused as a production auth pattern. Real credentials must never be put in this file.
- Emails are fictional `example.com` addresses, stored lower-case, with stable dummy `id`s; lookups normalize to lower-case anyway. Every seed user has a non-empty `fullName` (the greeting needs one — see H3 for the legacy/missing case). Seed passwords should satisfy the sign-up strength rules so manual testing is consistent. _[A9: owner/Dev Manager to confirm these placeholders, including the full names, or supply preferred demo values (still fictional, still mock-only).]_
- This is replaceable test data: editing the file changes who can sign in. New registrations and password changes during a session are applied to an in-memory copy only and are lost on page reload; the JSON file itself is never written to. _[Assumptions A7 (registrations) and C7 (password changes, same treatment proposed); session lifetime likewise in-memory — H6.]_

## Accessibility

Follow the contact page and home slider patterns already in the site, on all three forms and the account page:

- Every field has a visible `<label for>`, the correct `type` and `autocomplete` (`name` for Full Name, `email` for Username, `new-password`/`current-password` for passwords); placeholders are examples only, never labels.
- Errors: `aria-invalid="true"` on the field and `aria-describedby` pointing at its error (and hint, where both exist) element, matching the contact page. Errors are text, not colour alone; the red sign-in mismatch message additionally uses the exact sentence required by the owner.
- Failed submit: an error summary at the top of the form receives focus (`tabindex="-1"`) and lists each problem as a link to its field; inline field errors remain. A failed sign-in credential check puts focus on the alert region carrying `Username and Password don't match`. A failed change-password current-password check puts focus on/summarizes that field error the same way. Status changes (checking email, account created, password updated, signed in/out) use a polite live region, as the contact form's status line does — including announcing the header switch on sign-in/sign-out if the header text change alone would not be announced.
- Header greeting link: the visible text `Hello, <fullName>` is the link text; keep it a single native `<a>` (no nested interactive elements — Sign Up link and greeting never render together), keyboard-focusable in nav order with a visible focus style. The signed-in/sign-out announcement (above) covers screen-reader users when the auth area swaps.
- User Account page: one page heading, profile details as structured text (not read out as a bare string), Sign Out as a native `<button type="button">` clearly labelled "Sign Out", and the Change Password section under its own heading. Guard redirects are ordinary navigations (no traps).
- Keyboard: native inputs, buttons, and links only — full keyboard use with a visible focus style, Enter submits, Cancel never submits, tab order follows reading order. The mockup step checks contrast (including the red error text) and a keyboard-only pass before implementation.

## Testing plan

Tests are colocated `*.spec.ts` files (Vitest, as today), stubbing the mock auth service where noted. Every rule above gets a case.

**Validators / form model (all forms)**

- Full Name: empty or all-whitespace → required; ` Jane Doe` and `Jane Doe ` → whitespace error (rejected, never trimmed); `Jane Doe` and `Mary Jane Watson` (internal spaces) pass; the accepted value is kept verbatim (no trim/case change) for storage and greeting.
- Username: empty or all-whitespace → required; `not-an-email` → valid-email; ` user@example.com` and `user@example.com ` → whitespace error (rejected, never trimmed); valid address passes; mixed-case valid address passes and normalizes to lower-case for lookup.
- Password (Sign Up, New Password, Confirm fields): 7 characters → length error, 8 characters passes length; no special character (letters/digits/internal space only) → special-character error; each of `!`, `@`, `#` satisfies it; leading/trailing whitespace → whitespace error on _every_ password field, including Current Password and Confirm New Password; internal space allowed; all-whitespace → required.
- Confirm password (both pairs): empty → required; differs → mismatch on the confirm field; matches → passes; editing the first password after a match brings the mismatch back; editing confirm to match clears it. Password match is exact/case-sensitive (`Password1!` ≠ `password1!`).

**Dynamic header**

- Logged-out rendering: header shows the Sign Up link to `/sign-up` and contains **no** Sign In link and **no** Change Password link in the top nav (existing Services/How we work/About/Contact links and the contact pill still render).
- Logged-in rendering: with a session present, the header hides the Sign Up link and shows `Hello, <fullName>` as a link to `/account`; the greeting text interpolates the session user's full name verbatim (seed user and newly registered user cases, internal spaces preserved).
- State transitions: successful sign-in swaps the header to the greeting without a page reload; Sign Out swaps it back to Sign-Up-only; a failed sign-in leaves the logged-out header untouched; a failed password change leaves the logged-in header untouched. If H1 resolves to auto-sign-in, successful registration also swaps the header (test added when decided).

**Sign Up page**

- Renders the four fields (Full Name, Username, Password, Confirm Password), Cancel, Sign up, and the "Already have an account? Sign In" link to `/sign-in`.
- Full Name cases: empty → "Enter your full name." and `register` not called; edge whitespace → whitespace message and `register` not called.
- Submitting empty/invalid (other fields) shows the field messages and does not call `register`.
- Async check: not called while the username is sync-invalid (including edge whitespace — no silent trim before the call); called with the lower-cased address once valid; `USER@EXAMPLE.COM` is checked as `user@example.com`; simulated-latency pending state shows "Checking email address…" and disables Sign up; registered email (any casing) → already-registered message and blocked submit; available email clears it; service error → "could not check" message and blocked submit; a stale answer arriving after a newer edit is ignored.
- Success: `register` receives the verbatim full name, normalized email, and the password exactly as typed; a `409` answer maps back to the already-registered field message; success follows the H1/A2 behaviour (no-session redirect to `/sign-in` with notice and prefilled username, or session-setting auto-sign-in if so decided); no response ever contains a password.
- Cancel clears all fields and errors and navigates home/previous per A4.

**Sign In page**

- Renders username, password, Cancel, Log in, and "Not registered yet? Sign Up" → `/sign-up`; no Sign In header link is relied on (page is reached via cross-link/direct URL/guard).
- Empty username/password and malformed email show field messages and do not call `login`; edge whitespace on either field is a field error, not a silent trim.
- Case-insensitive username: signing in as `USER1@EXAMPLE.COM` against seed `user1@example.com` succeeds. Case-sensitive password: same username with differently-cased password fails.
- Unknown email and wrong password each show the exact red text `Username and Password don't match`, with no indication of which failed.
- Success calls `login` with the normalized email, stores the returned profile `{ id, fullName, email }` (no password) as the session so the header switches to `Hello, <fullName>`, and redirects per A1; Cancel clears and navigates as on Sign Up. Failed sign-in sets no session (header stays logged-out).

**User Account page & Change Password section**

- Guard: with no session, navigating to `/account` redirects to `/sign-in` (proposal H5) and renders no profile/Sign Out/Change Password content; with a session it renders.
- Renders profile details showing the session user's full name and email — and nowhere renders a password; renders the Sign Out button and the Change Password section (Current Password, New Password, Confirm New Password, Update Password, Cancel); no Sign Up/Sign In cross-link.
- Sign Out: clears the session, restores the logged-out header (Sign Up only), and the guard blocks `/account` again afterwards; no mock logout call is made (assert the service exposes no network logout / pages make no such call).
- Empty fields, edge whitespace on _any_ of the three fields (including Current Password), a new password under 8 characters, and a new password with no special character each show their field messages and do not call `changePassword`.
- Confirm New Password differing from New Password (including by case) → mismatch on the confirm field; editing either field re-checks.
- Current-password mismatch: the mock answers `401 invalid_current_password` → error on the Current Password field, stored password unchanged (the old password still signs in afterwards), session/header unchanged.
- Success against the mock: correct current password + compliant, matching new password → `200` profile response, stored password replaced in memory, session unchanged (same user still signed in); afterwards the old password fails sign-in with the red mismatch message and the new password succeeds; no response ever contains a password.
- Forced service failure → "could not update" form-level message, stored password unchanged, no duplicate submit while pending.
- Cancel clears all fields and errors and navigates home/previous per A4/C4.

**Mock service**

- Loads exactly 5 seed users from the JSON, each with exactly `{ id, fullName, email, password }` and a non-empty `fullName`; `checkEmail` answers case-insensitively (and reflects a registration made earlier in the session); `register` adds a user in memory (verbatim full name, normalized email), assigns an `id`, returns `{ id, fullName, email }` with no password, and rejects a duplicate (any casing) with the already-registered result; `login` succeeds/fails as above and returns the profile without a password; `changePassword` acts on the session user, verifies the current password case-sensitively, rejects non-compliant new passwords, replaces the password only on full success, rejects unknown/absent session users, and returns no password; forced-failure hook produces an error the pages map to the "could not check"/"could not update" paths; latency is simulated by default and collapsible to 0 in tests.
- Session behaviour: `login` success sets the session profile (never a password); Sign Out clearing empties it; a fresh service instance / page reload has no session.

**Site wiring and build**

- Header auth area matches the session state (cases above); all three new routes (`/sign-up`, `/sign-in`, `/account`) resolve with their titles; the `**` fallback is unchanged.
- `npm test` passes and `npm run build` succeeds. Manual pass: keyboard-only completion of all three forms and the account page, phone-width layout, and screen-reader announcement of the async-check, mismatch, update-result, and header-switch messages.

## Acceptance criteria

Mapped to every owner bullet (A–E and the global rules); all must hold for the implementation PR. The mockup gate precedes implementation (see next steps).

**Global rules**

- [ ] Leading/trailing whitespace is rejected during validation on ALL input fields in all forms — Full Name, usernames, and passwords — never silently trimmed (all-whitespace counts as empty/required). Internal spaces remain allowed.
- [ ] Email addresses are case-insensitive everywhere (`User@Example.com` ≡ `user@example.com`): async check, registration duplicate detection, sign-in lookup, and password-change account identification. Passwords remain case-sensitive and exactly as typed.

**A. Dynamic Header Navigation**

- [ ] Logged-out header shows **only** the Sign Up link (`/sign-up`) as its auth link — no Sign In link and no Change Password link in the top navigation; Sign In is reached via the link on the Sign Up page.
- [ ] Logged-in header hides the Sign Up link and shows `Hello, <fullName>` using the signed-in user's full name verbatim.
- [ ] The greeting is a hyperlink to the User Account page (`/account` per H4), usable by keyboard with a visible focus style.
- [ ] The header re-renders on session change: it switches to the greeting on successful sign-in and back to Sign-Up-only on Sign Out (and on successful registration only if H1 chooses auto-sign-in).
- [ ] A failed sign-in leaves the header in its logged-out state (no session set).

**B. Sign Up page**

- [ ] Fields: Full Name, Username (email), Password, Confirm Password. Actions: Sign Up (submit) and Cancel (clears the form or navigates back).
- [ ] Link "Already have an account? Sign In" routes to Sign In (`/sign-in`) — the logged-out route to Sign In.
- [ ] Full Name: required, no leading/trailing whitespace (internal spaces allowed), stored/displayed verbatim for the greeting and profile.
- [ ] Username: required, valid email format, and asynchronously checked (with simulated latency) that it is not already registered; a registered email blocks sign-up with a clear message.
- [ ] Password: required, minimum 8 characters, at least one special character (e.g. `!@#$%^&*`).
- [ ] Confirm Password: required and must match Password exactly.

**C. Sign In page**

- [ ] Fields: Username (email), Password. Actions: Log In (submit) and Cancel.
- [ ] Link "Not registered yet? Sign Up" routes to Sign Up (`/sign-up`).
- [ ] Both fields required; username must be a valid email format.
- [ ] On submit the mocked authentication API is called; if credentials fail, the exact error `Username and Password don't match` is displayed in red, without indicating which part was wrong.
- [ ] On success the session is set from the returned profile so the header dynamically switches to "Hello, \<fullName\>".

**D. User Account & Change Password**

- [ ] The User Account page is reached by clicking "Hello, \<full name\>" when logged in, and displays basic profile details: full name and email — never the password.
- [ ] The page hosts a Sign Out button that clears the session, restores the logged-out header, and re-guards the page; no mock logout call is needed (local clearing only).
- [ ] The page is guarded: reachable only when logged in; a signed-out visit is redirected to Sign In (proposal H5).
- [ ] Change Password is a form/section on the User Account page. Fields: Current Password, New Password, Confirm New Password. Actions: Update Password and Cancel.
- [ ] Current Password must match the **session (logged-in) user's** password, verified via the mock API; a mismatch is a field error and changes nothing.
- [ ] New Password meets the standard complexity (8+ characters, 1+ special character, no leading/trailing whitespace) and matches Confirm New Password exactly.

**E. Mock backend and data**

- [ ] A local JSON file (`mock-users.json`) pre-populated with exactly 5 dummy users, each with exactly `{ id, fullName, email, password }`, marked prototype-only (plaintext passwords are not production credentials).
- [ ] A local mock service layer mimics RESTful API calls — email-availability check, register, login, and change-password — including simulated network latency for the async email check, login, registration, and password updates, with the failure modes in the contract above.
- [ ] `register` and `login` (and `change-password`) responses return the user profile `{ id, fullName, email }` — never a password; the session holds that profile only.

**Quality gates**

- [ ] Keyboard use, labels, `aria-invalid`/`aria-describedby`, error summary/focus, and live regions work as in the existing contact/slider patterns, on all three forms, the account page, and the header greeting link.
- [ ] `npm test` and `npm run build` pass, including the test cases enumerated above.
- [ ] Implementation started only after Dev Manager approval of this plan (including the header/session state-management review) and the owner + Dev Manager human review of the UI/UX mockup covering both header states and all views including error states.

## Sequenced next steps (split by owner)

Implementation does **not** start before the mockup human review gate (step 4). No step may be skipped ahead.

1. **Product Owner — plan/spec (this document).** Done when this PR is open for Dev Manager review.
2. **Dev Manager — review/approval gate.** Review for technical feasibility, **logged-in/logged-out header state management** (session ownership, header re-render on sign-in/sign-out, `/account` guard, greeting interpolation), edge cases, and codebase alignment (routes, Signal Forms pattern, mock service placement, JSON import, test approach); leave notes or update this doc, resolve/accept the A-, C- and H-questions, and explicitly approve to unblock UI/UX.
3. **UI/UX — interactive mockup.** After Dev Manager approval only: create/refresh the interactive HTML mockup (`registration-feature-mockup.html` or the standard mockups directory) covering **both header states** (logged-out Sign-Up-only; logged-in greeting link) and **all views** — Sign Up (incl. Full Name), Sign In, and User Account with its Change Password section (profile, Sign Out) — including error states (field errors, async-check pending/already-registered, the exact red sign-in mismatch message on a failed login, current-password mismatch, and success states), as separately navigable pages matching `/sign-up`, `/sign-in`, `/account`, with a visibly switchable header state so reviewers can see logged-out vs logged-in. Contrast and keyboard-only pass included.
4. **Owner + Dev Manager — human review gate.** Pause. Notify the owner and Dev Manager to review the UI/UX mockup. Developers are assigned only after this gate approves the mockup. _[This is the gate the earlier Sign Up/Sign In mockup revision also sits behind for its changes.]_
5. **Developers — implementation (after gate 4 only).**
   1. Make the shared header auth area dynamic (Sign Up-only when logged out; `Hello, <fullName>` link to `/account` when logged in) and add the `/sign-up`, `/sign-in`, `/account` routes with titles/descriptions, following `app.routes.ts`; add the `/account` guard (redirect to `/sign-in` when signed out) as decided in H5.
   2. Add `mock-auth.service.ts` and `mock-users.json` (exactly 5 seed users shaped `{ id, fullName, email, password }`) per the contract above, including `changePassword`, profile-only responses, the in-memory session, and local-only Sign Out (no logout call). Importing JSON may need `resolveJsonModule` in `tsconfig.app.json` — a small, flagged config change for that implementation PR.
   3. Build the Sign Up page with Signal Forms: Full Name field, synchronous validators, global whitespace rule, confirm matching, then the debounced async email check with its pending/blocked states.
   4. Build the Sign In page: field validation, case-insensitive lookup via the service, case-sensitive password, the red mismatch alert with the exact owner wording, and session-setting on success so the header switches.
   5. Build the User Account page: profile details (full name, email — never password), Sign Out button, and the Change Password section (current/new/confirm fields against the session user, re-used complexity/whitespace validators, current-password verification via the mock API, success/error states decided in H2/C5).
   6. Wire Cancel, cross-links, header/entry navigation, success redirects/notices, guard behaviour, and the accessibility details (summary focus, live regions, header-switch announcement).
   7. Add the tests listed above; run `npm test` and `npm run build`; open the implementation PR for review. No real backend work starts from this plan.

## Open questions and assumptions for Dev Manager and owner review

Please confirm or override each assumption; implementation follows the answers, or these defaults if nobody objects.

Resolved by the owner's 2026-12-14 dynamic-header requirement (no longer open):

- **A6 — Sign in in the header? (resolved).** Sign In is **not** in the logged-out top header. Logged-out header auth area = Sign Up link only; Sign In is reached via the Sign Up page link (or direct URL/guard redirect). See "Dynamic Header Navigation".
- **C1 — How is Change Password reached? (resolved in substance).** Via the header greeting link to the User Account page, which hosts the Change Password form/section. Only the route shape remains open (H4).

Still-open items carried forward from the approved Sign Up/Sign In plan (revised where the new requirement touches them):

- **A1 — Post-sign-in landing (open question, revised).** Previously: redirect home since no account page existed. Now that `/account` exists, options are home (`''`) or `/account`. Proposal: home — the header greeting now communicates the signed-in state on every page. Confirm, or prefer landing on `/account`?
- **A2 — Post-sign-up landing (open question, now H1).** See H1 below; the previous "redirect to `/sign-in`, no auto-login" proposal is carried into H1.
- **A3 — Session persistence (open question, revised).** Previously: "no session". Superseded in part: an in-memory mock session is now required (header greeting, guard, Change Password identity — see "Session state specification"). Still open: proposal remains **in-memory only** — no cookie or `localStorage`, so a reload returns to logged-out. Confirm this is enough for the mockup/demo, or should the session survive reload (ties to A7/H6)?
- **A4 — Cancel destination (assumption).** Proposal: Cancel clears the form and returns to the previous page, falling back to home (`/`) when there is none. Flagged here because browsers and deep links make "previous" fuzzy; home-only is the simpler alternative.
- **A5 — Special character definition (assumption).** Proposal: any non-alphanumeric, non-whitespace character (`!@#$%^&*…`); internal spaces are allowed in passwords but do not count as special. Confirm, or restrict to a listed set such as `!@#$%^&*()-_=+`?
- **A7 — Persistence of newly registered users (assumption).** Proposal: registrations live in memory for the session only — they survive SPA navigation (sign up, then sign in works) but a page reload restores the 5 JSON seed users. Confirm, or should the mock persist registrations in `localStorage` for demos?
- **A8 — Error wording and async timing (assumptions).** The already-registered, whitespace, and "could not check" messages, and the ~400 ms debounce with submit disabled while pending, are proposals for the mockup/review to adjust; the rules behind them are fixed by the owner's request.
- **A9 — Seed users (open question).** The plan uses fictional `user1…user5@example.com` accounts with dummy `id`s, placeholder full names, and rule-compliant passwords in `mock-users.json`. Owner/Dev Manager to confirm these placeholders (including full names), or supply preferred demo values (still fictional, still mock-only).

Change Password questions carried forward (revised for the User Account page):

- **C2 — Post-change destination (open question, now H2).** See H2 below.
- **C3 — "Logged-in user" in the mock (largely resolved, remainder open).** Resolved: the mock service holds the in-memory session profile (`{ id, fullName, email }`) set by a successful `login`; Change Password acts on that session user; `/account` is guarded. Still open: whether the change-password request should carry the username explicitly (as in the previous contract) or rely on the service-side session as now proposed, and whether the guard's signed-out redirect target is `/sign-in` (see H5). A real API would derive the user from an authenticated session. Persistence across reload ties to A3/H6.
- **C4 — Change Password Cancel destination (open question).** Same proposal as A4 (clear + previous page, fallback home)? On `/account`, "previous page" for a signed-in user is typically wherever the greeting was clicked — acceptable, or should Cancel just clear the section and stay on `/account`? Proposal: clear the section and stay on `/account` unless A4 decides otherwise globally.
- **C5 — Current-password error wording (open question).** Proposal: field error on Current Password, "Your current password is incorrect." Unlike sign-in, saying the _current password_ half was wrong is the point of this form — confirm this does not need the sign-in-style single message. Also confirm the form-level service-failure wording ("We could not update your password. Please try again.").
- **C6 — May the new password equal the current password? (open question)** Not addressed by the owner's stated rules. Proposal: allowed (subject to complexity/match) unless the owner/Dev Manager want a "must differ" rule; if forbidden, the error sits on New Password.
- **C7 — Persistence of password changes (assumption).** Proposal mirrors A7: password changes apply to the in-memory copy only and are lost on page reload (the JSON file is never written to). Confirm, or persist like registrations if A7 moves to `localStorage`?
- **C8 — Does Change Password re-apply Sign Up complexity to the _current_ password? (assumption)** Proposal: no — the current password is only checked for required/no-edge-whitespace and exact match via the API (a legacy/seed password that breaks today's rules can still be changed _from_). New Password gets full complexity. Confirm.

New dynamic-header / User Account questions:

- **H1 — Does successful Sign Up auto-sign-in? (open question)** If yes: registration sets the session from its profile response and the header immediately switches to "Hello, \<fullName\>" (landing page then follows A1). If no (proposal, carried from A2): redirect to `/sign-in` with "Account created. Please sign in." and prefilled username, no session, header unchanged. The owner's text requires the session switch on **sign-in** success (C) and is silent on registration — decide explicitly, since the header behaviour differs.
- **H2 — Post-Change-Password destination (open question).** After a successful update: confirmation notice staying on `/account` (proposal — session unchanged, user stays signed in), return home, or forced re-sign-in with the new password? The mockup must show a success state either way.
- **H3 — Greeting fallback if `fullName` is empty/missing (open question).** Sign Up guarantees a non-empty, no-edge-whitespace full name, and all 5 seeds carry one — but a legacy/edited seed without one would render "Hello, ". Proposal: fall back to the email address (`Hello, <email>`) rather than a dangling greeting; alternatives: generic "Hello" / "Hello, Account". Dev Manager/owner to pick; the mockup should show the chosen fallback only if it is reachable in demo data.
- **H4 — Account route shape (open question).** Proposal: **`/account`** hosting profile + Sign Out + the Change Password section (one page, section anchor if needed). Alternative: `/account` for profile/Sign Out plus `/account/change-password` for the form. Pick one before UI/UX; this plan's routes, guard, and tests assume `/account`.
- **H5 — Guard target and Sign Out landing (assumption/open question).** Proposals: signed-out visits to `/account` redirect to `/sign-in` (there is no Sign In header link to discover otherwise); Sign Out lands on home (`''`) with the logged-out header. Confirm both, or prefer Sign Out → `/sign-in`?
- **H6 — Session lifetime across reload (assumption).** Proposal: in-memory only; reload clears the session (header back to Sign-Up-only, `/account` guarded) while seed registrations/changes are likewise lost (A7/C7). Confirm, or persist the mock session in `localStorage` for demos (ties to A3/A7)?

## Risks

- The mock looks like real auth if nobody reads the labels: pages and code must keep saying it does not send or store accounts anywhere real, mirroring the contact page's prototype honesty. Seed passwords in plain text are the standing reminder.
- Checking email availability before registration lets anyone probe which emails have accounts. Acceptable for a local mock; a real backend decision belongs to the future API plan, not this one.
- A mock session with no real protection (plus a guard and a greeting in the shared header) can look like proof that "seeing Hello, \<name\>" means authenticated. The mockup and implementation must keep the mock nature visible (guard + current-password verification + in-memory-only labelling) while making clear no real session protects anything yet. The session must never carry a password — header/profile rendering reads the profile only.
- The greeting puts the user's full name in the header of every page. That is the owner's stated design for this mock; a real product would need a privacy review of name exposure (shoulder-surfing, screenshots, analytics) — out of scope here, noted for the future API plan.
- Scope creep across the gates: the dynamic-header/User Account/Full Name mockup must wait for Dev Manager approval of this plan, and no implementation starts before the mockup human review — the gates are the control.
