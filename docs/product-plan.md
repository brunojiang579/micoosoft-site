# Launch micoosoft.com

A professional site for a software development and consulting firm. The repo `micoosoft-site` (`C:/Development/micoosoft-site`) has no site code yet. `micoosoft.com` does not resolve.

## Offer

Micoosoft designs, builds, and improves software, and advises leaders on what to build and how to ship it.

Three services for phase 1:

1. **Custom software.** For a company that needs a product, an internal tool, or an integration, and wants to own the result. They get a scoped build, working software in their repository, and a handover. It starts with a short discovery and a written scope.
2. **Technical consulting.** For a leader who needs an architecture choice, a delivery plan, or a review of a system already in flight. They get a written recommendation, the tradeoffs, and a next-step plan. It starts with a working session and access to the people who know the system.
3. **Dedicated teams.** For a company that wants named engineers inside its own process for a defined period. They get named people, a shared backlog, and a visible cadence. It starts with a fit conversation.

Best fit: a company with someone who owns the outcome. Every public claim must come from a fact the owner provides. No invented clients, logos, metrics, awards, headcount, or years.

## Who it is for

Primary: founders, CTOs, and operations leaders who need software built or a technical decision made. Secondary: people deciding whether to work with Micoosoft.

## Phase 1 pages

Build these in `micoosoft-site` with Next.js and Tailwind, which the project notes already name. Developer may propose a different stack only if this one blocks these pages.

**Home.** Navigation (Services, How we work, About, Contact) and a contact button. Hero: "We build software and help you decide what to build." Short subhead. Primary action: Start a conversation. Secondary: See how we work. Then the three services, the four-step engagement, a short about strip, and a closing contact action.

**Services.** The three offers above. Each block says who it is for, what the client gets, and how it starts.

**How we work.** Discover, shape, build, hand over. The client owns the code and the accounts. Working software is shown on a regular cadence. One person on our side is accountable for the engagement. Commercial shape is named only as project, retainer, or dedicated team, with scope agreed on a call. No rates until the owner sets them.

**About.** Who Micoosoft is, where it operates, and who a visitor is meeting. Publish only facts the owner supplies. Until then the page stays short and honest.

**Contact.** Fields: name, work email, company, service (the three offers), message. The form validates, confirms on screen, and sends to a named inbox. A failed send is visible. A mailto link is the fallback. A booking link is added when the owner shares a calendar URL.

**Privacy and Terms.** Accurate and short. Name any tracker before it is added. Leave governing law blank until the owner confirms it.

**Case studies.** The project notes ask for them. Design the page pattern now. Keep it out of the navigation until one real engagement can be described.

Shared on every page: header, footer, unique title, meta description. Footer includes the public email, Privacy, and Terms.

## Out of phase 1

Blog, careers, client login, pricing page, chatbot, extra languages, analytics scripts, and a case-studies link in the nav.

## Acceptance

Phase 1 is done when all of this is true:

- Home, Services, How we work, About, Contact, Privacy, and Terms are live at `micoosoft.com` over HTTPS.
- Navigation and footer work on every page.
- The contact form validates, confirms, and arrives in the named inbox. Failure is visible.
- A phone layout and keyboard use both work for navigation and the form.
- Production copy contains only facts the owner has given us.
- QA has checked this list and recorded the result.

## Team

- Product owner: page purpose, copy structure, acceptance, and which claims are allowed.
- Dev Manager: build order and scope control for phase 1.
- Developer: implement the site in `micoosoft-site`.
- QA: test pages, the form, and phone and keyboard paths against the acceptance list.
- DevOps: domain, HTTPS, hosting, and contact-form delivery.

No build starts until the owner approves the three services.

## Facts still needed before production

- Public contact email.
- Whether `micoosoft.com` is already registered.
- Calendar URL, if booking should be on the page.
- Legal or trading name, and city or remote.
- One paragraph on who the company is.
- Names and roles that should appear.
- Any real project that may be described.

Draft copy can live in the repo for review. Production fails if placeholders are still published.

## Risks

- The name Micoosoft is close to Microsoft. Have a qualified person check it before paid brand, ads, or a logo system. This plan uses the name as given.
- `micoosoft.com` does not resolve. DevOps needs the registrar, or a decision to register it.
- GitHub on this computer is not signed in. Pull requests wait on `gh auth login`. Local work can start without it.

## Phase 2

After phase 1 is live: one real case study, a short insights section, and analytics named in the privacy page.
