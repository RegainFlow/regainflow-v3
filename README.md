# RegainFlow — website

Marketing site for RegainFlow: historical intelligence for manufacturers.

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · pnpm.
The commercial site draws machines as hologram blueprints in plain WebGL 2, from small files in
`public/records/`, with a still image where WebGL 2 is missing. Its fonts and styles live in
`app/(site)/`. Government pages keep their own layout and styles. Start with
[docs/WEBSITE.md](docs/WEBSITE.md) and [docs/DESIGN.md](docs/DESIGN.md).

## Requirements

Node.js **>= 20.9.0** (Next.js 16 refuses to start below this). Node 22 LTS recommended.

## Commands

```bash
pnpm install
pnpm dev           # http://localhost:3000
pnpm build
pnpm start
pnpm lint
pnpm typecheck
```

pnpm, not npm. The `package-lock.json` in the tree is stale drift; `pnpm-lock.yaml` is the
lockfile that ships.

## Routes

| Route                                                          | Purpose                                                                                         |
| -------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `/` | The engine, the archive, the 300-lot walkthrough, the data plate and the sectors |
| `/services` | A project as a shop traveler, what you buy, where it runs |
| `/industries` | Seven manufacturing sectors. Retired industry addresses redirect here |
| `/industries/[slug]` | One sector: its question, its records, what goes missing, what we build and how to judge it |
| `/insights`                                                    | The hub: section pills, case studies, the newest report featured, blog rows, newsletter         |
| `/insights/case-studies`                                       | Every case study, then the reports behind the work. A static segment, so `case-studies` is not a usable study slug |
| `/insights/[slug]`                                             | One case study in full: context, constraints, our role, what we engineered, outcome, what next, then Related reading |
| `/insights/reports`                                            | Published reports, the newest featured with its findings. Renders an empty state until the first is authored |
| `/insights/reports/[slug]`                                     | One report: cover, numbered findings, audio overview, the email gate in front of the PDF, then Related reading |
| `/insights/blog`                                               | Blog index: two featured posts, topic pills, every post newest first (two columns), newsletter. Pages at `/insights/blog/page/[n]` |
| `/insights/blog/[slug]`                                        | One post. Template in `components/BlogPostView.tsx`, laid out to `docs/blogs_seo/`             |
| `/insights/blog/topics/[topic]`, `/insights/blog/authors/[slug]` | Topic hubs (pillar first) and author pages                                                   |
| `/insights/blog/preview/[slug]?token=…`                        | Draft preview for `pnpm blog stage`. `noindex`; 404 without `BLOG_PREVIEW_TOKEN`                |
| `/insights/blog/feed.xml`                                      | RSS 2.0, the twenty newest posts                                                                |
| `/newsletter/*`                                                | Double opt-in: check-email, confirm (a button, never on GET), confirmed. All `noindex`          |
| `/indexnow.txt`                                                | The IndexNow key from `INDEXNOW_KEY`; 404 when unset. All three publishing pipelines (blog, reports, case studies) ping IndexNow with it |
| `/company`                                                     | Who we are, the partner network, manifesto, contact                                             |
| `/contact`                                                     | The contact form. The canonical contact route — every contact CTA points here                   |
| `/contact/thanks`                                              | Post-submission confirmation. `noindex`, reachable only by submitting                           |
| `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/opengraph-image` | Generated                                                                                       |

## Structure

| Path                       | Purpose                                                                          |
| -------------------------- | -------------------------------------------------------------------------------- |
| `docs/DESIGN.md`           | The design system — brand, palette, type, the `.rf-*` contract                   |
| `app/layout.tsx`           | Fonts, metadata, header, `main#main`, footer, organization JSON-LD               |
| `app/globals.css` | Shared tokens and `.rf-*` classes, used by the government site and reset in `app/(site)/library.css` |
| `components/records/`      | The WebGL hologram renderer, homepage story and the fictional lot register |
| `scripts/records/`         | Bakes machine geometry into `public/records/` |
| `lib/site.ts`              | Domain, contact destinations, positioning copy, navigation tree                  |
| `lib/content/` | Sectors, stages, company and other authored copy. Case studies and reports are **types only**; the data is in Supabase |
| `lib/case-studies.server.ts` | Reads `public.case_studies`. Server only                                          |
| `supabase/seed/`           | Authored rows, run by hand. Not migrations — see the file header                  |
| `lib/seo.ts`               | JSON-LD builders and the `<` escape used before injection                        |
| `lib/forms.ts`             | Field limits and validators. **No imports** — read by client and server both      |
| `lib/forms.server.ts`      | IP hashing and the rate limiter. `server-only`                                    |
| `lib/supabase.ts`          | The secret-key client. Server only, constructed lazily                            |
| `lib/mail.ts`              | Resend notification for contact submissions. Best-effort by design                |
| `lib/email.ts`             | The newsletter's HTML emails: layout, confirmation, issue                          |
| `supabase/migrations/`     | Schema: the form tables, `reports`, and `case_studies` — grants and RLS posture   |
| `components/brand/` | `Wordmark` and the RF mark |
| `components/Icon.tsx`      | The icon set. **The only module that may import `lucide-react`**                  |
| `components/SiteNav.tsx`   | Desktop dropdowns and the mobile menu (the only navigation client component)     |

### Content lives in `lib/content`, not in components

Home and `/services` render the same three services at different depths. Both read
`lib/content/stages.ts`, so the summary and the full panels cannot drift. The same
applies to sectors, case studies, and company copy — and `app/llms.txt/route.ts`
generates from those modules too, so what an assistant quotes is what the site says.

### Analytics

PostHog, and it adds **no client component and no change to `app/layout.tsx`**.

`instrumentation-client.ts` at the root is the entire client surface: Next runs it
once before hydration, so it initialises PostHog and registers **one delegated
click listener** on the document. An element carrying `data-rf-event` fires that
event when clicked, and its other `data-rf-*` attributes become properties —
`data-rf-location` arrives as `location`. Instrumenting a CTA is therefore
*adding an attribute*, which is why every anchor on the site is still inside the
server component that renders it. `lib/analytics/events.ts` holds the names and
the property vocabularies, and deliberately **imports nothing**: server
components read `RF_EVENTS`, so a `posthog-js` import there would be evaluated
on the server once per importer.

Three details are load-bearing and will not show up as an obvious failure:

- **`toggle` does not bubble.** The capture-phase listener for `data-rf-toggle`
  is registered that way or it never fires, and the separate attribute is what
  stops the click listener matching a `<details>` too and double-counting every
  open. No element currently uses it — the `/insights` disclosure it was written
  for is gone with the twelve case studies — but the handler stays, because the
  next disclosure would otherwise silently record nothing.
- **Outbound CTAs capture with `sendBeacon` *and* `send_instantly`.** `transport`
  alone only picks the network API; without `send_instantly` the event is still
  in the batching queue when the document unloads. The `preventDefault` +
  `setTimeout` alternative breaks modified clicks and keyboard activation.
- **Do not add the `usePathname` + `useSearchParams` pageview component** that
  most PostHog/Next tutorials still show. `defaults` already puts pageviews in
  `'history_change'` mode, and `useSearchParams` would opt the route into
  dynamic rendering. Every route here is static and `next build` should keep
  saying so.

`CaseStudyCard` takes a required `surface` — `home_proof`, `featured`,
`industries_hub`, or `industry`. It renders in four places and the property
exists to separate browsing from digging; a default would let a fifth call site
report as one of the four and flatten it. `all_work` and `related` were removed
with the surfaces that fed them.

Ingestion is proxied through `/relay` (`next.config.ts`) so it is first-party —
this audience runs ad blockers and sits behind corporate filters. That is what
`skipTrailingSlashRedirect` is for: PostHog's API paths end in a slash and Next
would otherwise redirect them before the rewrite applies. Its side effect is
that `/services/` now serves 200 rather than redirecting to `/services`; both
forms emit the same canonical link, so the two consolidate.

Session replay is off via an explicit `disable_session_recording` — the bundled
defaults snapshot moved recording behaviour and there is no consent banner.
`NEXT_PUBLIC_POSTHOG_KEY` (see `.env.example`) is the only variable; unset makes
analytics a no-op rather than an error.

### Navigation

Group labels are real links to `/services`, `/industries`, `/insights`, and `/company`; the
dropdown is progressive enhancement only. Below `lg` the same tree opens in a focus-trapped
panel. Without JavaScript every route is still reachable.

**The breakpoint is `lg`, not `md`, and the two places that state it must agree.** Four groups
plus the Free Assessment button plus the wordmark do not fit at 768px. `SiteNav.tsx` carries
`lg:` utilities on the nav, the burger, and the portalled panel — *and* a
`matchMedia("(min-width: 1024px)")` that closes the mobile panel when a rotation crosses the
breakpoint. That listener is what releases the scroll lock; if the query and the utilities ever
disagree, a rotate can leave the page frozen with no visible way out.

The Industries dropdown lists six markets and a government contracting link. It scrolls on shorter screens.

### Forms, and what is still static

Two forms write to Supabase: the contact form on `/contact`, and the email gate in front
of each report's PDF. Both go through Server Actions, and **neither makes a route
dynamic** — a Server Action does not opt its page into dynamic rendering, and nothing on
this site reads `cookies()` or `searchParams`.

The pages that read a content table (reports, case studies, blog posts) are **cached and
rebuilt at most once a minute** (`export const revalidate = 60`): `/`, `/industries` and its
group pages, `/llm-info`, and everything under `/insights`. A row published in Supabase is
live within a minute, a new slug renders on its first visit, and no visitor or crawler waits
on the database. `docs/content-cache.md` has the rule and the reasons.

The routes that are still dynamic (`ƒ` in `pnpm build`) are `/sitemap.xml` and `/llms.txt`
(they must fail, not serve stale, when the database is down), the draft preview, the
generated card images, and the two newsletter pages that read the query string. A new `ƒ`
on any other route means something opted it into per-request rendering by accident.

**Both forms work with JavaScript disabled, and that is measured.** Replaying the native
`multipart/form-data` POST that a scripting-off browser sends — the four `$ACTION_*` fields React
serializes, plus the form data — against a running server on `/contact`:

| Submission | Result |
| ---------- | ------ |
| Valid | Action runs through to the Supabase write |
| Honeypot filled | `303 See Other → /contact/thanks`, no row written |
| Message under `LIMITS.messageMin` | Page re-renders with the field error in the response HTML, no write |

The third row is the one worth knowing, because the natural assumption is the opposite:
`useActionState` is not what renders validation errors, it is what renders them without a round
trip. Reproduce it by lifting `$ACTION_1:0`, `$ACTION_1:1` and `$ACTION_KEY` out of the rendered
HTML and `curl -F` them back with an `Origin` header.

The gate is what makes the static claim non-obvious. It remembers a reader in `localStorage`, read
through `useSyncExternalStore` in `components/ReportGate.tsx` — not a cookie, which the
server would have to read, and not `useState` plus a mount effect, which renders the
locked state and then flashes past it. Server snapshot is always `null`, so hydration is
honest: the server has no storage and must render locked.

**The gate is a courtesy ask, not access control.** Reports live in a public Supabase
bucket, the same as the capability statement, so the PDF URL is public whether or not
anyone fills the form in. That is why `ReportGate` ships a `<noscript>` block with the
direct link — a reader with scripting off gets the document rather than a dead page, and
nothing is being protected by pretending otherwise.

**Security posture.** There is no browser Supabase client, and no publishable key —
`SUPABASE_SECRET_KEY` (`sb_secret_…`, Supabase's replacement for the legacy `service_role` key)
is server-only, has no `NEXT_PUBLIC_` prefix, and carries `BYPASSRLS`. Which is why both tables
in `supabase/migrations/` enable RLS with **no policies at all**, leaving every other key with no
path in. Adding a policy is what would open them.

The schema also states its `grant`s explicitly. Supabase is moving the platform default from
auto-granting new `public` tables to the Data API roles to revoking them, so on a current project
a table without an explicit grant returns "permission denied" through PostgREST — even to the
secret key. `select, insert` only: nothing edits or removes a submission.

**Spam and abuse.** An off-screen honeypot field (`isBot` in `lib/forms.ts`) returns
success and writes nothing — telling a bot it failed just teaches it where the trap is.
Beyond that, submissions are counted per hashed IP over a trailing ten minutes, in
Postgres rather than in memory, because a serverless process is fresh often enough that an
in-process counter is a rate limiter in name only. `RF_IP_SALT` is what makes the hash
non-reversible; without it the limiter stands down rather than storing a bare address.

**Mail is best-effort and must stay that way.** `lib/mail.ts` swallows its own failures, and
`after()` keeps the send off the response path so a slow Resend never delays a submitter. The
Supabase row is the durable record: a lead that arrived and was not emailed can be read out of
the table, and a lead rejected because Resend was down is gone. The Resend account is held
directly — no integration, no host-specific binding, one `fetch` to one endpoint.

### Publishing a report

Reports live in the `public.reports` table, not in the repository. Publishing one is adding a row
in the Supabase UI and refreshing the page — no commit, no deploy. `lib/content/reports.ts` keeps
only the `Report` type and `reportDate()`; `lib/reports.server.ts` does the reading.

**Ask Claude to publish it.** `.claude/skills/publish-report/` is the front door: hand it the PDF and
the recording and it collects the slug and date, drafts the title, summary, and findings from the
document, runs that copy through `no-ai-slop`, and stops for approval before anything goes live. The
commands below are what it drives, and what to use by hand.

One command does the whole thing — cover, uploads, URLs, and the row:

```bash
pnpm report:publish --pdf <path> --audio <path> --meta <meta.json> --slug <slug> [--dry-run]
pnpm report:publish --slug <slug> --publish      # a separate, deliberate act
pnpm report:publish --slug <slug> --unpublish    # takes it off the site, keeps the row
```

`--meta` is a small JSON holding `title`, `summary`, `findings`, and an optional `published`
(defaulting to today). Everything else is **derived rather than typed**: the cover is rendered from
page 1, `pages` is counted against the file, `audio_length` is measured off the audio, and the three
storage URLs are read back from the API rather than string-built. Those were the columns most
likely to be wrong, because they are the ones nobody can check by eye.

For local development, `supabase/seed/reports.sql` holds the four published reports with their
committed covers (`public/reports/`), and no PDF or audio. **Local only; never run it against
production.** Apply it alone with
`docker exec -i supabase_db_regainflow-v3 psql -U postgres < supabase/seed/reports.sql`.

`--dry-run` renders, counts, and measures without touching anything remote. `.claude/skills/publish-report/`
drives all of this conversationally, including drafting the copy.

**Publishing is two commands on purpose.** The content run leaves the row at its `draft` default and
never writes `status` — on insert or on update — so re-running against a corrected PDF cannot flip a
report's visibility as a side effect. Approving copy stays an act someone takes rather than a flag
someone forgets. The pages rebuild from this table at most once a minute, so there is no build step standing
between a half-checked row and a visitor.

The script defaults to **`.env`** and prints the target host on every run: `.env.local` points at a
local Supabase stack and takes precedence in `next dev`, which is right for development and wrong
for publishing. `--env <file>` overrides it.

The cover is **generated from page 1 of the PDF**, never exported by hand. `pnpm report:publish` does
it as one step; `pnpm report:cover <pdf-url-or-path> <slug> [--width 1000]` does it alone, which is
what you want when a PDF is replaced and nothing else changed. Both share `scripts/lib/cover.mjs`.
The PDF is the source of truth, and a cover that disagrees with page 1 is a bug a reader finds
before we do.

The manual path still works and is worth knowing: upload the three files to the `reports` bucket
under `<slug>/`, insert a row with the three public URLs in `cover_url` / `pdf_url` / `audio_url`,
and flip `status` to `published`.

`pdf-to-img` stays a devDependency that never ships, and the generated PNG stays out of the
deployed bundle — the site reads the uploaded copy. Covers are remote now, which is why
`next.config.ts` carries an `images.remotePatterns` entry: a row created in a browser cannot
reference a file in the repository. No `coverWidth` / `coverHeight` travel with it either;
`.rf-report-cover` declares the aspect ratio and `<Image fill>` fills it, because nobody can
measure a PNG by hand in a table editor.

One gotcha worth keeping: pdfjs rejects a plain `Uint8Array` when handing data to its worker
("Cannot transfer object of unsupported type"). The script converts to a Node `Buffer`.

### Publishing a blog post

**Ask Claude to write or publish it.** `.claude/skills/publish-blog-post/` is the front door: it
interviews for the first-hand angle, asks for photos and screenshots, drafts, edits, and runs
the pipeline. Under it:

```bash
pnpm blog list                                   # published posts by topic
pnpm blog prepare .blog/<slug>/intake.yaml       # validate, measure images, write a preview folder
pnpm blog stage   .blog/<slug>/preview           # upload images, write a draft under preview--<slug>
pnpm blog publish .blog/<slug>/preview           # a separate, deliberate act
pnpm blog unpublish <slug>                       # takes it down, keeps the row
```

`pnpm blog` targets `.env.local`; `pnpm blog:prod` targets `.env`, which is production. Run
`bootstrap` once per environment to create the `blog` storage bucket. `.blog/` is gitignored.

`prepare` enforces what `docs/blogs_seo/` asks of a post (`scripts/blog/guards.mts`): real
author and topic, heading order, alt text and clearance on every image, figures and footnotes
that parse, links only to published posts, no deny-listed names, takeaways not repeated in the
body. Snippet lengths, unsourced numbers and thin internal linking are warnings for the person
approving. Writes go through `publish_blog_post` (a SECURITY DEFINER function), as the case
studies do; the secret key still has `select` only on the table.

Staging writes to `preview--<slug>`, so a refresh of a live post is reviewed at
`/insights/blog/preview/<slug>?token=…` without touching the live row. `--replace
--substantive` moves the visible "Updated" date; `--replace` alone does not.

`supabase/seed/blog-posts.sql` holds sample posts with placeholder images, inserted as
`published`. **Never run it against production.**

Two conventions the pipeline does not enforce:

- **A post built on one of our reports leads its title with the report's named idea**, then
  says what the post adds ("The AI ROI problem: what AI really costs"). The question a reader
  would type goes in `meta_title`, so the page gets both. It does not reuse the report's exact
  title, which would compete with the report page in search.
- **Cite a report or case study by linking its page**, with the report's exact title as the
  link text. That link is what lists the post under "Related reading" on the report or study
  page, so changing a report's slug after posts link to it breaks both directions.

The byline is a founder (`will-baltus`, `leo-ramirez`) or, for a company post written by both,
`regainflow`, which renders the organization with the app icon and earns a pipeline warning
because it has no author page.

### Newsletter

`components/NewsletterSignup.tsx` sits at the end of every post, on the Insights, blog,
reports and case studies indexes, and in the footer of every page (`layout="compact"`). The
report gate has an unticked "also email me" box that runs the same signup. It is double
opt-in: `startSubscription` (`lib/newsletter.server.ts`, rule in `lib/newsletter.ts`) writes
a `pending` row to `newsletter_subscribers` and mails a confirmation link through Resend;
the link opens a page whose button confirms (mail gateways fetch every link, so a GET must
not). Confirmation adds the address to Resend's contacts, in `RESEND_SEGMENT_ID` when set,
and Resend handles sending (Broadcasts) and unsubscribes from there. The table is the record
of consent, and its `source` column says which form each signup came from (`footer`,
`blog_post:<slug>`, `report_gate:<slug>`, ...).

Without Resend keys locally, the confirmation link for a `localhost` signup is printed to
the server console so it can be opened by hand.

`pnpm newsletter:sync` lists confirmed subscribers; `--apply` adds any Resend is missing
(the confirm-time sync is best-effort). `pnpm newsletter:sync:prod` does the same against
production. Every signup links to `/privacy`, which describes what each form collects.

The emails themselves are `lib/email.ts`: one layout (Void masthead, light card, the site's
dark tokens for clients in dark mode) and two templates, the confirmation and the issue for a
new post. `pnpm newsletter:mail` renders them to `.newsletter/` for a look in the browser:

```
pnpm newsletter:mail:prod confirm [--to <email>]          the confirmation, optionally to one inbox
pnpm newsletter:mail:prod post <slug> [--to <email>]      the issue for a published post
pnpm newsletter:mail:prod post <slug> --broadcast         send it to everyone in RESEND_SEGMENT_ID
```

A broadcast is named `post:<slug>` in Resend, which adds each contact's unsubscribe link, and
the script refuses to send a second one of the same name without `--again`.

### Database migrations

Schema lives in `supabase/migrations/`, applied with the Supabase CLI (a devDependency, so
`pnpm supabase` works without a global install):

```bash
pnpm supabase migration new <name>   # scaffold a timestamped file
pnpm supabase db reset               # rebuild the local stack from every migration
pnpm supabase db push                # apply pending migrations to the linked project
pnpm supabase migration list         # compare local and remote history
```

Migrations are written `if not exists` throughout. A migration normally runs once, so that is not
for re-runs — it is so `db push` succeeds against a project where these tables were created by
hand before migrations existed.

`.env.example` documents every variable. With Supabase unset the pages still build and
render — only submission fails, which is what keeps a checkout without credentials useful.

## Content status

### Case studies

Case studies live in the **`public.case_studies` table**, not in the repository. Publishing
one is an insert; it is no longer a commit. `lib/content/case-studies.ts` keeps the type,
`lib/case-studies.server.ts` reads the table, and `supabase/seed/case-studies.sql` holds the
authored rows to run by hand.

That was done so a generator can produce a study by running SQL, which is why the schema holds
everything a page needs. It is a **common spine plus a small named set of optional blocks**:
every study answers the same six narrative questions, and `at_a_glance`, `deliverables`,
`stages`, `tracks`, `artifacts`, `cta`, and the image are optional and render only when
present. A study filling none of them looks exactly like the three that predate the table.

**The cost:** the home page, `/industries` and its group pages, `/llm-info`, and the case
studies all render per request now. `getCaseStudies()` degrades to `[]` so a Supabase blip
costs a proof band rather than the home page, while `app/sitemap.ts` and `app/llms.txt` pass
`throwOnError` — a confidently empty sitemap is a de-index, a 500 is a retry. `app/(site)/page.tsx` revalidates every minute to recover from transient read errors.

Two things the table cannot enforce that the repository used to:

- **`IndustryGroup.proof` is still authoritative and still in the repo.** Filling a row's
  `industries` column does *not* put it on an industry page — that is a repository change.
- **The naming and no-metric rules now govern whoever types the row.** They are restated in
  the seed file header and the type.

The three current entries are **RegainFlow's own engagements**.

They replaced twelve studies describing work the founders did before RegainFlow existed.
Presented on this site those read as RegainFlow delivery, which is not what they were, so
they were removed rather than relabelled — the twelve retired URLs 308 to `/insights` from
`next.config.ts`. That prior record now appears as one supporting credibility line in the
founder bios, and nowhere else.

Two rules govern the file:

1. **Nothing is named without written client approval.** No company, customer, internal
   platform, program, or project name — only the industry or environment. When approval
   arrives, adding the name is a copy edit rather than a restructure.

   This is a rule we keep, **not a caveat the UI states**. No page says the studies are
   anonymized. Copy announcing the omission makes it conspicuous, invites the question of
   who the client was, and reads as apology for work that stands on its own. It was on four
   surfaces and came off all of them; do not reintroduce it.

2. **No metric until we can defend it.** There are no figures on these studies at all, and
   that is deliberate rather than an omission waiting to be filled. A number ships only once
   we can state how it was measured and hold that up in a procurement conversation.

Every study carries the same six narrative fields, rendered in declaration order: `context`,
`constraints`, `role`, `engineered` (the one genuinely itemized field), `outcome`, `next`.
Keep them parallel — a reader comparing two studies is comparing the same six answers. Cards
carry `industry`, `summary`, and the first three `capabilityTags`; everything else is
study-page only.

With three studies, grouping is degenerate and gone: `CaseStudyGroup`, `GROUPS`, `GROUP_KEYS`,
`studiesInGroup`, `FEATURED_SLUGS`, and `HOME_SLUGS` were all removed, along with the
`/insights` disclosure, the "more in this category" band, and the `all_work` / `related`
analytics surfaces they fed. All three studies render on `/`, `/insights`, and the
`/industries` hub, and on their own index at `/insights/case-studies`. Filter chips and
pagination land when the library needs them, not before.

A shelf did come back, in a different form: **Related reading** (`components/RelatedReading.tsx`)
closes every case study and report page. It lists blog posts that link to the page first, found
by their links (`getPostsLinkingTo` in `lib/blog.server.ts`), then the other libraries. Its
clicks carry the `related_reading` surface.

> **The prose in these three entries was expanded from one-line briefs** and has not had a
> factual pass from either founder. Before treating any sentence as fact, check it.

Authored during design, pending RegainFlow's commercial and legal review before launch:

- the sector pages in `lib/content/sectors.ts`
- the mission, vision and manifesto entries in `lib/content/company.ts`
- the operations and engagement path in `lib/content/stages.ts` and the free assessment in `lib/content/assessment.ts`

Deliberately absent:

- **DPHSL** — documented internally as built and implemented but never adopted, so it
  is not used as public supporting evidence.
- A client logo wall. Logos need permission we do not have yet.
- Rate and retainer figures, named success measures, and per-project promises.
  The engagement path describes the shape of the commitment and nothing more
  specific, because anything more would be committing before we have seen the work.
- A podcast. It was a placeholder and is off the site and out of the navigation. (The
  blog is back, at `/insights/blog`, with a publishing pipeline behind it.)

### Industries

`lib/content/sectors.ts` drives the seven sector pages, the menu, the sitemap entries, the
assessment and the fact sheet. Each sector names a machine from `public/records/`. Only use
published work as proof, and label invented examples as fictional. Industry pages retired in
January 2027 redirect in `next.config.ts`.

Case studies come from the publishing pipeline. The slug mapping in `lib/content/study-art.ts`
selects local illustrations for existing stories; other studies use their editorial images. The per-study mail link opens a draft in
the reader’s mail client. Separate outreach copy lives in [case-study-emails.md](docs/case-study-emails.md).
