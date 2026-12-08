# Build log

## Production build workflow Node.js 24 update

- Updated `actions/checkout` and `actions/setup-node` to v7, which use the Node.js 24 action runtime, while preserving the project's Node.js 22 build version.
- Added workflow-level `contents: read` permission.
- YAML syntax was validated with Prettier, `git diff --check` passed, and `npm run build` succeeded.

## Visual mockup

- Added `mockup/index.html`, a self-contained responsive visual mockup for the Phase 1 home experience.
- The single-file artifact includes navigation/page direction for Services, How we work, About, Contact, Privacy, and Terms; the Home content covers the three plan-approved service offers and four-step engagement.
- Added visible draft markers for identity, company details/location, public inbox, legal details, and the mock-only contact form. No client claims, rates, booking links, analytics, or Phase 2 content were added.
- Included responsive layouts, semantic navigation and labels, visible keyboard focus styles, and reduced-motion handling.
- `docs/architecture.md`, `docs/review.md`, and the Dev Manager review referenced in the task context were not present in this checkout; implementation follows `docs/product-plan.md`.
- This is a review artifact, not a production site. The form does not send data and legal sections are placeholders.

## Angular implementation

- Scaffolded an Angular 22.3 standalone application with five routes: Home (`/`), Services (`/services`), How we work (`/how-we-work`), About (`/about`), and Contact (`/contact`). Shared header, footer, route titles, and responsive visual styles follow the mockup direction.
- Implemented the contact fields with Angular Signal Forms validation for name, email, and message. Submission only displays a notice; it does not send or store data because the public inbox and delivery service are not configured.
- Marked all three service offers as proposed with owner approval pending, and marked the “Micoosoft works alongside…” positioning as draft copy. Identity, location, inbox, and legal details remain draft; Privacy and Terms are page directions rather than legal text.
- The checkout did not contain `docs/architecture.md` or `docs/review.md` / Dev Manager review notes. Implementation proceeded from `docs/product-plan.md`, the supplied task requirements, and `mockup/index.html`.
- Verified with `npm run build` (successful). No tests were added or run.

## Dev Manager review follow-up

- Added `novalidate` to the contact form so malformed email values are handled by Signal Forms and the inline error UI. Name, email, and message errors now have stable IDs with conditional `aria-describedby` and `aria-invalid` attributes.
- Added Privacy and Terms routes and footer links. Both pages are explicitly marked as draft placeholders pending owner and legal review, preserving the five core content routes and adding the two phase 1 legal routes.
- Added route-specific description data and update the document description after each completed router navigation.
- Renamed `ProcessPage` to `HowWeWorkPage`.
- `npm run build` succeeded. No tests were added or run.
- Follow-up structure remains: the original primary pages are still co-located in `src/app/pages.ts`, process step markup is still duplicated, and templates remain inline there. Component-folder extraction and shared process-step rendering are not complete.
## Component extraction and shared process follow-up

- Split the seven routed page components into descriptive folders under `src/app/pages/`, each with its own TypeScript component, external HTML template, and CSS file. Route imports continue to cover Home, Services, How we work, About, Contact, Privacy, and Terms.
- Moved the proposed service offer data into `src/app/shared/offers.ts` and extracted the four process steps into shared data plus `ProcessStepsComponent`, rendered by both Home and How we work.
- Ran `npm run build` as a production smoke check; it completed successfully. No tests were added or run.

## Favicon cleanup

- Confirmed no application or build configuration references to public/favicon.ico; the three Micoosoft favicon links in src/index.html remain unchanged.
- Removed the unused Angular CLI generated asset public/favicon.ico.
-
pm run build succeeded. No tests were added or run.


## Development slider accessibility follow-up

- Updated mockup/development-slider.html to keep the rotation control first in the carousel region and place the slide picker inside that region.
- The slide content is the only live region: announcements are disabled during rotation and polite while paused, including manual changes; removed the separate live status region.
- Focus entering the carousel pauses rotation. It remains paused until Resume is explicitly selected; reduced-motion still prevents autoplay.


- Updated the standalone development slider per the latest Dev Manager review: removed aria-pressed while the visible Pause/Resume label changes, and preserved pre-focus autoplay state so the first pointer activation of Pause after focus-induced pausing remains paused. The user must activate Resume explicitly to restart; carousel control order, conditional polite live announcements, reduced-motion behavior, responsive layouts, and all five embedded draft illustrations remain intact. No tests were added or run.

- Fixed a keyboard regression in the standalone development slider: the pre-focus autoplay guard is now recorded on pointerdown and consumed only by the matching pointer click. Keyboard Enter/Space activation of Resume therefore resumes immediately, while a mouse click that caused focus-induced pausing stays paused and still requires explicit Resume. No tests were added or run.

- Updated the standalone development slider per the latest Dev Manager review: removed aria-pressed while the visible Pause/Resume label changes, and preserved pre-focus autoplay state so the first pointer activation of Pause after focus-induced pausing remains paused. The user must activate Resume explicitly to restart; carousel control order, conditional polite live announcements, reduced-motion behavior, responsive layouts, and all five embedded draft illustrations remain intact. No tests were added or run.

## Reduced-motion slider follow-up

- Updated mockup/development-slider.html so reduced motion disables the rotation toggle and exposes a concise explanation linked with aria-describedby; Previous, Next, and the slide picker remain available.
- Resume cannot claim rotation is running while reduced motion is active. Turning the preference off keeps the carousel stopped until the user explicitly selects Resume. Existing pointer-only click guard, keyboard Resume behavior, focus-induced pause, stable announcements, responsive layout, and five embedded draft SVG illustrations are retained. No tests were added or run.


## Slider focused-button pointer fix

- Limited the pointer click suppression guard to pointer presses that move focus to the Pause/Resume button while rotation is running. Clicking the already-focused button now toggles normally, while mouse focus pause and keyboard Resume behavior remain intact. The standalone mockup remains separate from the production app; no tests were run.


## Production home development slider

- Replaced the static home hero illustration with the approved five-frame responsive development carousel, using all five SVG illustrations embedded locally from `mockup/development-slider.html`.
- Added six-second autoplay, a 300 ms artwork fade when motion is allowed, pause-on-focus with explicit Resume, working pointer Pause behavior (including already-focused controls), and manual Previous, Next, and slide picker controls.
- Added a named carousel region with Pause/Resume first in its tab order, one conditional live region, and a reduced-motion explanation. Reduced motion disables autoplay and animation while preserving manual controls; clearing the preference leaves rotation stopped until Resume.
- Configured Angular's Vitest unit test target and added five interaction tests for timing/focus, keyboard activation, pointer focus behavior, reduced motion, manual navigation, and announcement mode.
- `npm test` passed (5 tests); `npm run build` passed. PR creation and hosted check/review ownership are blocked because GitHub CLI is not installed in this environment.

## Home slider width alignment

- Matched the Angular home hero grid to the approved slider mockup: changed desktop columns from 1.06fr/.94fr to .8fr/1.2fr and gap from 64px to 50px, giving the slider the same wider share of the hero container. Responsive breakpoints and all slider behavior and semantics remain unchanged.
- Ran npm run build as the requested production smoke check; no tests were added or run.
