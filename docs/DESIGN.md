# RegainFlow — design system

## Commercial site

See [the website plan](WEBSITE.md) for routes and intent. These rules apply inside `.marketing`
(everything in `app/(site)`). The rest of this document covers the government site and the
shared `.rf-*` classes, which `app/(site)/library.css` resets for the console theme.

- **Colour.** A hologram on a dark ground. Void `#050912` is the ground, Navy `#0a1222` and `--band` carry panels.
  Flow Blue `#2f6bff` marks what can be pressed or what is selected, always with white text. Blue
  text uses `--flow-deep`. No other hues, drop shadows or glowing text. Only the machines and the time blocks glow.
- **Type.** Mona Sans: wide and firm for headings, normal width for reading. B612 Mono, drawn for
  aircraft cockpit displays, for serials, job numbers and short labels only. Both are open
  licensed; the licenses sit beside the fonts in `app/(site)/`.
- **Shape.** Square corners and hairline rules. Tables look like parts lists, a project is a shop
  traveler. Nothing imitates paper.
- **Missing records** are a dashed outline, everywhere.
- **Headings** state the page's content or ask the engineer's question. No label above a heading,
  no slogan, no icon in a tile.
- **Motion** explains something: every old record is a mark of light on a dial around the machine,
  and a part’s marks lift off and sweep into it, a machine comes apart so its parts can be named, lots sort by finding. One scroll on the homepage carries the
  page to the next section and stops there, and the bar along the bottom shows and jumps to
  sections. On a touch screen one swipe moves the engine walkthrough exactly one step, however
  long the swipe is. Reduced motion cuts between the resting points. Without WebGL 2 a still takes its
  place.
- **Machines** are blueprints: glass surfaces, thin edges, faint hidden lines. Every piece belongs
  to a named part, and pointing at a part lights all of it. Turn the light down before adding more
  lines; they should be easy to look at for a minute.
- **One screen each.** On a landscape window every homepage section fills one screen. Size its type
  and padding with `--f`, which follows the tighter side of the window, and check 1366 × 650 and a
  short, wide window as well as 1440 × 900.
- **The section bar** gives every homepage section an icon, so the bar still reads when it is narrow and
  only the current section shows its name.
- **Wind** around the hero engine is background: a few slow, faint streamlines that go through the fan or
  close around the nacelle. If you notice it before the headline, turn it down.
- **Records are light, never paper.** No icons of sheets or files anywhere near a machine.
- **Menus.** Every header item opens a panel of its pages on a wide screen. Each panel, the header
  button, the footer and the closing section offer the free assessment, priced at $0. Keep that
  offer the only solid blue block in view besides buttons.
- **Readouts are real.** A label names a part and shows a fictional record, and says so. No invented telemetry,
  coordinates or status lights.

| File | Holds |
|---|---|
| `app/(site)/site.css` | Tokens, header, footer, homepage, shared table and link styles |
| `app/(site)/pages.css` | Industries, services, company, assessment, contact, guides |
| `app/(site)/library.css` | Insights, and the shared `.rf-*` classes in the console theme |
| `components/records/` | The hologram renderer, part records, the homepage story, the fictional register |
| `lib/og.tsx` | Social cards: dark ground, the hologram engine, status row along the bottom |

---

This document describes **what the rules are and why they cannot be broken**. The
[README](../README.md) describes **how the machinery works** — the Bayer matrix behind the
halftone, the isometric projection math, the port/route rule, the analytics listener. Where
the two touch, this file points there rather than restating it.

Everything below is extracted from shipping code. Nothing here is aspirational. Patterns the
site has not needed yet — form inputs, tables, toasts, error and empty states, light mode —
are **not defined**, and are listed as gaps at the end rather than invented here.

- **Part 1 — [Brand foundations](#part-1--brand-foundations):** positioning, voice, the mark,
  color, type.
- **Part 2 — [Implementation contract](#part-2--implementation-contract):** what to reach for
  when adding something, and the rules that must survive it.

---

# Part 1 — Brand foundations

## Positioning

| | |
|---|---|
| **Name** | RegainFlow |
| **Category** | Historical intelligence for manufacturers |
| **Tagline** | You’ve spent decades building your expertise. We make it accessible to every engineer who needs it. |
| **Audience** | Manufacturers of complex equipment: medical devices, aircraft engines, gas turbines, defense systems, semiconductor equipment, heavy equipment and industrial machinery. |
| **Mission** | Give the people doing the work a direct line to the engineers who can fix it. |

Source of truth: `lib/site.ts` and `lib/content/company.ts`. These are constants, not prose —
import them, never retype them. `app/llms.txt/route.ts` generates from the same modules, so
what an assistant quotes is what the site says.

## Voice

The register is **senior operator, not vendor**. It is defined by the copy that ships, not by
adjectives. Five rules, each visible in the existing content:

**1. Claim, then evidence.** The manifesto is the purest form — a flat assertion, then the
reasoning that earns it. Never the assertion alone.

> **A pilot is not a result.**
> Demos are cheap and plentiful. The work that matters is everything between a thing that
> impresses a room and a thing your business runs on Monday.

**2. Plain verbs, concrete nouns.** "Find the leverage." "Build the whole system." "Operate
it, then hand you the keys." Stage promises run 3–4 words; nav hints run one line. If a
sentence could appear on any consultancy's site, it is not written yet.

**3. Name the unglamorous thing.** "Retrieval, data quality, evaluation, observability, cost
control." Specificity is the proof of experience; abstraction reads as distance from the work.

**4. No number we cannot explain how we measured and defend in procurement.** This is policy,
not style, and it is stricter than the rule it replaced.

The case studies carry **no figures at all**, and neither does the home page. The previous rule
admitted any number published on the earlier RegainFlow site; that admitted per-study metrics
(`2×`, `80%`, `$8M`) and a set of career totals (`$5M+` value created, `5,000+` hours reduced,
`18+` transformations delivered) presented as RegainFlow's own. All of it is gone with the
twelve prior-career studies it described.

A number ships only once we can state how it was measured and hold that up in a procurement
conversation. Until then the engineering challenge, our exact role, what we built, and the
production outcome carry the proof — they are harder to write and much harder to dispute. A
plausible invented figure is worse than an absent one; a real figure we cannot source is not
much better.

`PROFILES` in `lib/site.ts` shipped empty for months and now carries exactly the two URLs that
were confirmed, for the same reason: a guessed profile URL asserts an identity we cannot back.
The same test governs prose: Leo's bio carries his service record because he stated it, and
carries no degree or certification because the only source for those was a login-walled page.
Where we cannot measure the return, we say so rather than imply one.

The distinction the rule turns on is *claim about return* versus *fact about the work*. A case
study's `context`, `constraints`, `role`, and `engineered` describe what the engagement **was** —
environment, scope, stack, method — so none of them is a claim the number rule governs. `outcome`
and `next` are, and they are written as what changed rather than by how much.

**`atAGlance` is the one field that carries numbers, and it is allowed to because it counts what
was *delivered*.** "2 workshop tracks" and "4 hrs of live delivery" are facts about the
engagement's scope; "40% faster reviews" would be a claim about its return and does not go there
or anywhere else. If a figure would need a footnote to defend, it is the wrong kind of figure.
(The old `metrics` field, which held exactly the wrong kind, is gone.)

**5. Say what we will not do.** "Dependency is a failure mode, not a business model." The
manifesto commits against things. That is what makes the commitments legible.

**Case.** Sentence case everywhere, with one exception: the monospace utility register
(eyebrows, labels, indices, diagram annotations) is uppercase. See [Type](#type).

## The mark

`app/icon.png` is the source of truth. It is **drawn, not generated** — `components/brand/Wordmark.tsx`
traces it, so the geometry follows the icon and never the other way round.

**Construction.** Interlocked R and F sharing a diagonal, extruded down-and-right. The front
face is Warm White; the extruded sides are Flow Blue. The color lives in the *depth*, which is
what lets the letterform stay quiet at 24px.

Three facts govern any reproduction:

- **The bowl is a true annulus** — outer and inner circles concentric. Two things fall out of
  that rather than needing rules of their own: the outer disc reaches past the stem's right
  edge unaided, so there is no bottom bar to draw; and the sliver of Void that opens between
  stem and bowl appears exactly where the icon has it.
- **One slope, two uses.** The R's leg runs exactly parallel to the extrusion axis
  (`SLOPE = 0.8`). Deriving both from one constant is most of why the mark reads as a solid
  rather than a letter with a shadow behind it.
- **The mark's extrusion is *not* the isometric `+a` axis** used by the diagrams and the
  wordmark. It is steeper. Do not "correct" it — it follows the icon.

**In the interface, the wordmark is the logo.** There is no separate glyph in the header. The
whole word carries the same extrusion via `.rf-wordmark-3d`, built from **five stacked
text-shadows** rather than one, so the offset reads as a solid side instead of a drop shadow.

| Use | How |
|---|---|
| Header, footer | `.rf-wordmark .rf-wordmark-3d` — the word, extruded |
| Vector mark | `.rf-mark` with `.rf-mark-face` / `.rf-mark-depth`; 1.375rem tall, 1.5rem from `lg` |
| Commercial header, footer | `components/brand/Wordmark.tsx`: light face, blue depth, on Void |
| Footer watermark | `REGAINFLOW` as SVG `text` with `textLength` |

The watermark is SVG rather than styled text because CSS `font-size` cannot guarantee the fit —
width depends on font metrics. `textLength="1000"` pins it to the container at any viewport and
`lengthAdjust="spacing"` absorbs the difference in tracking instead of distorting the glyphs.

**Never:** recolor the face or the depth; add a drop shadow or glow beyond the defined
extrusion; stretch it.

## Iconography

Icons come from **Lucide**, behind `components/Icon.tsx` — the only module permitted to import
`lucide-react`. Content modules hold an `IconName` string, never a component, because
`lib/content/*` is read by `app/llms.txt/route.ts` and the JSON-LD builders, neither of which
has any use for a React element.

Lucide was chosen against Phosphor on evidence rather than reputation. Phosphor is **filled
paths at every weight**, including `thin` — the thinness is baked into a 256×256 path, so
stroke width and terminals cannot be adjusted at all. Lucide draws `fill="none"
stroke="currentColor"` on a 24×24 grid, which is exactly the convention the hand-drawn SVGs in
`SiteNav.tsx` already use, and is therefore tunable to it.

**Two corrections make the set read as house rather than as a library someone installed:**

| Property | Lucide ships | We set | Where | Matches |
|---|---|---|---|---|
| `stroke-width` | `2` | `1.4` | `Icon.tsx` prop | The `SiteNav` chevron |
| `stroke-linecap` | `round` | `butt` | `.rf-icon` | Nothing here is round |
| `stroke-linejoin` | `round` | `miter` | `.rf-icon` | Same |

Presentation attributes lose to any CSS rule, which is why the two `stroke-*` overrides live in
`.rf-icon` and work despite Lucide writing `round` onto every `<svg>`. **Deleting those two
lines is the single easiest way to make the whole set look wrong** — nothing else on this site
has a rounded terminal, not a border, not a card, not an isometric model.

Icons carry `--color-rf-flow-soft`, the same as `.rf-index`, so a list that swaps numbers for
icons does not change color as well as shape. They are always `aria-hidden`: every call site
pairs the icon with the text it belongs to, so announcing it would read the item twice.

### Icons or numbers — the rule

**Structural devices encode something true about the content.** One question decides it:

> Does order carry information the reader needs?

- **Yes → number it.** `STAGES` (Discover before Implement), `ENGAGEMENT_PATH`, the assessment
  phases. An icon cannot express sequence. `L1`–`L4` also keep their marks, but those are
  identifiers rather than ordinals.
- **No → icon it.** `PRINCIPLES`, industry `stalls`. These are parallel items where which one a
  reader lands on has nothing to do with position. Use `ul`, not `ol` — the list type makes the
  same claim the marker does.
- **Neither, sometimes.** The manifesto takes no marker at all. Its eight entries are arguments,
  not categories — *"A pilot is not a result"*, *"Nobody gets used"* — so a number implies a
  sequence that does not exist and an icon is decoration standing in front of a claim. The
  register there is a flat assertion followed by the reasoning that earns it; anything to the
  left of the claim competes with it.

**Pick the icon for the sentence, not for the section.** A generic warning triangle on all
sixteen industry stalls would be worse than the numbers it replaced. If no honest icon exists
for an item, that list wants no marker.

`ICONS` in `Icon.tsx` is a **closed map**, like `AI_GLYPHS`. `IconName` derives from its keys, so
a name that does not exist fails the typecheck rather than rendering an empty box.

`/llm-info` deliberately keeps route ticks where the industry pages take icons: it is written to
be quoted, and a glyph carries nothing into a retrieved chunk.

## Case study artifacts

A case study may carry **artifacts** — sanitized diagrams reconstructed from an engagement.
They follow the same closed-union pattern as the icons: `kind` picks a layout component,
the row supplies the labels. `spine` and `branch-stack` render a directed run whose last node
takes the Flow Blue edge; `kit` renders an unordered grid, because contents are not a sequence.

Two rules, and the second is not negotiable:

- **Built from HTML and CSS, never an image of words.** Labels stay selectable, translatable,
  and readable by a screen reader.
- **Never a screenshot of a source document.** The material behind these is confidential, and
  a screenshot is the one format that cannot be sanitized by review. Reconstruct the concept.

The `figcaption` doubles as the accessible description, so it has to carry the meaning without
the layout — the arrangement is presentational.

Adding a fourth `kind` means adding a branch to `components/case-study/Artifact.tsx` and a
member to `ArtifactKind`. An unknown kind degrades to a list rather than throwing, so a row a
generator wrote against a newer vocabulary still renders something readable.

## Case study images

`.rf-case-cover` is 16:9, against the report cover's 17:22 — a study's image is a scene rather
than a document, and a portrait block at the top of a card pushes the title below the fold in a
three-across grid. `object-fit` is `cover` rather than the report's `contain`: there is no title
to crop off, and letterboxing an arbitrary image reads as a mistake. `.rf-case-hero` widens it
to 21:9 on the study page.

The ratio is declared in CSS so nothing intrinsic travels with a URL pasted into the table, and
so a row of cards stays level whether or not each study has art. **Both surfaces render nothing
when the image is absent** — most studies will have none for a long time, and a placeholder
frame is worse than no frame.

## Color

Eight tokens, declared once in `@theme` in `app/globals.css`. There are no others, and every
one is available both as a Tailwind utility (`bg-rf-void`, `text-rf-slate`) and as a custom
property (`var(--color-rf-void)`).

| Token | Hex | Role |
|---|---|---|
| `rf-void` | `#050912` | The page ground. Also `themeColor` and the iOS status bar. |
| `rf-navy` | `#0a1222` | Raised surfaces: cards, iso frames, menu panel, active rows. |
| `rf-warm` | `#f2f5fa` | Headings, primary text, the mark's front face, primary CTA fill. |
| `rf-slate` | `#8b96aa` | Body copy, eyebrows, captions, secondary CTA border. |
| `rf-flow` | `#2f6bff` | **The accent.** Strokes, nodes, ticks, active edges — see below. |
| `rf-flow-soft` | `#6e9bff` | The accent when it has to carry text. Focus rings. |
| `rf-hairline` | `#253149` | Borders and rules. Structure only, never content. |
| `rf-line` | `#4a5872` | Structure strokes inside the isometric models. |

### The Flow Blue rule

**Flow Blue is below AA for small text on both grounds.** This is the single most important
rule in the palette, and it is the one most likely to be broken by someone reaching for the
brand color to make something feel on-brand.

| Foreground | on Void `#050912` | on Navy `#0a1222` |
|---|---|---|
| `rf-warm` | 18.2:1 | 17.1:1 |
| `rf-slate` | 6.7:1 | 6.3:1 |
| `rf-flow-soft` | 7.4:1 | 6.9:1 |
| `rf-flow` | **4.45:1** | **4.16:1** |
| `rf-line` | 2.8:1 | 2.6:1 |
| `rf-hairline` | 1.53:1 | 1.44:1 |

Every ratio names its background, deliberately. "Flow Blue is 4.45:1" applied on Navy is wrong
by enough to matter — cards and iso frames are Navy.

So:

- **Flow Blue is for 1–2.5px strokes, nodes, ticks, and inset active edges.** Route lines, the
  CTA's leading rule, the nav underline, the layer spine, the `box-shadow: inset 3px 0 0`
  marking an active panel.
- **When the accent must be read as text, use `rf-flow-soft`.** Indices (`.rf-index`), menu
  numerals, plane labels, the iso caption state. All of them.
- **`rf-hairline` never carries content.** At 1.44:1 it is a structural line and nothing else.
  The footer watermark is the deliberate edge case — mixed 94% hairline with warm to reach
  ~1.8:1, legible as a shape and clearly behind the content.
- **`rf-line` exists because hairline was too dim for the models.** At 1.44:1 on Navy the
  isometric drawings read as ghosts; `rf-line` is 2.6:1 — legible, still well under Flow Blue,
  so the accent leads.

### Dark base, light wrappers

The shared tokens in `app/globals.css` are dark. Two wrappers redefine them as light: `.rf-gov`
and `.rf-read`, which the blog post sets to `data-theme="light"`. The commercial site sets its
own ground in `site.css`. Do not add another wrapper without measuring its contrast.

### Surface hierarchy

Three levels, and only three: **Void** (page) → **Navy** (raised) → **hairline border**
(bounded). There are no elevation shadows anywhere on the site. Depth is drawn — in the mark's
extrusion and the isometric models — not simulated with blur.

## Type

Two families, loaded through `next/font/google` in `app/layout.tsx`.

| | Family | Weights | Variable |
|---|---|---|---|
| Display | **Space Grotesk** | 400, 500, 600 | `--font-space-grotesk` → `--font-display` |
| Utility | **IBM Plex Mono** | 400, 500 | `--font-ibm-plex-mono` → `--font-mono` |

Body copy is Space Grotesk 400. Headings are **500, not 600** — 600 is reserved for the
wordmark and the watermark, which is part of how the wordmark reads as a mark rather than as
text.

### The scale

| Class | Size | Role |
|---|---|---|
| `.rf-h1` | `clamp(2.05rem, 3.9vw, 3.25rem)` | Page headline. One per page. |
| `.rf-h2` | `clamp(1.6rem, 3vw, 2.35rem)` | Section headline. |
| `.rf-h3` | `clamp(1.05rem, 1.4vw, 1.2rem)` | Card and block headings. |
| `.rf-lead` | `clamp(1rem, 1.1vw, 1.075rem)` | The paragraph under a headline. Slate. |
| `.rf-body` | `0.9375rem` | Everything else. Slate. |
| `.rf-stat` | `clamp(1.75rem, 3.4vw, 2.6rem)` | Figures. |

Headings tighten as they grow (`-0.012em` → `-0.03em`) and use `text-wrap: balance`.

**`.rf-h1` is capped at 3.25rem and the cap is load-bearing** — above it the hero headline runs
to three lines and pushes the CTAs off the fold.

### The mono register

Monospace is not decoration here. It marks a specific class of text: **machine-adjacent
labelling** — things that index, name, or annotate rather than speak.

| Class | Tracking | Used for |
|---|---|---|
| `.rf-eyebrow` | `0.2em` | The label above a headline |
| `.rf-utility` | `0.16em` | Footer labels, stat labels, legal line |
| `.rf-index` | `0.14em` | Sequence numerals — Flow Soft |
| `.rf-mech` | `0.13em` | Mechanism chips, pipe-separated |
| `.rf-annotation` | `0.14em` | SVG annotations inside diagrams |

All uppercase, all Slate except `.rf-index`. Prose is never monospace; a label is never
sentence case.

### Measure

Line length is capped explicitly, per block, in `ch` — currently ranging `18ch` to `62ch`.
Representative: `.rf-lead` in the hero `46ch` · `PageHeader` lead `52ch` · `.rf-layer-enables`
`44ch` · footer tagline `34ch` · a short `.rf-h2` `18ch`. Body prose sits in the 48–58ch band.

Set a measure on every new text block. The 12-column grid alone will not do it.

## Articles

The blog post (`app/(site)/insights/blog/[slug]`) is the one template built for reading rather
than scanning. Its rules come from `docs/blogs_seo/blog_ui_ux.md`; the reasoning lives there.

- **Type.** Body 18px on phones, 19px from md, line height 1.6, measure 44rem (about 65ch).
  H2s inside the prose are 1.35–1.6rem, smaller than `.rf-h2`, because they punctuate a column
  rather than open a section.
- **Contrast, measured.** Dark body `#bcc4d0` on Void 11.0:1; light body `#2b3445` on
  `#f6f7fa` 11.7:1. Slate 6.7:1 dark, 7.0:1 light. Flow Soft links 7.4:1 dark, 6.2:1 light —
  and underlined, so colour is never the only cue.
- **Theme.** Posts are always dark, on the same ground as the rest of the commercial site.
- **First screen.** Breadcrumb, H1, deck, byline with published and updated dates, then key
  takeaways. A cover image, where there is one, sits below the takeaways, never above the title.
- **Navigation.** Posts with three or more sections get a sticky TOC rail at lg and an
  in-content "On this page" list below lg. Never a pinned, collapsed bar on phones.
- **Type inside the prose.** A 1.25 step off the 19px body: H3 1.3rem, H2 up to 1.85rem, and
  each H2 opens with the route tick (18px Flow rule, square terminal). H3 must stay larger
  than the body; it was once smaller and read as a bold paragraph.
- **Components, by weight.** `.rf-takeaways` is the one Navy panel with the Flow inset edge in
  a post. `.rf-callout` is a 2px left rule only (Line; Flow for a warning), never a box. The
  inline CTA is a single row between hairlines (tick, eyebrow, link); the full pitch lives
  only in the end band, so no heading or paragraph appears twice. Figures (`steps`, `bars`,
  `video`) are HTML declared as JSON fences in the markdown (`lib/blog-figures.ts`), so their
  words are text.
- **The route rail.** The desktop TOC is drawn as a route: a square node per section, the
  line filled in Flow up to the section being read, passed nodes filled. It is the blog's
  signature device.
- **The blog index**, after Profound's: up to two featured posts, then topic pills (each its
  own URL) over one list of every post, newest first. Rows carry a round avatar, the author,
  `16 Sep, 2026 / Topic`, the title and a two-line excerpt, separated by space, not rules.
  Topic and author pages use the same pills and rows. No hairlines between sections; one
  Navy newsletter panel is the only tonal step.
- **One shape across Insights.** Report and case study pages follow the post: breadcrumb
  (`Crumbs`), H1, the summary as the deck, then Share and Explore with AI. A report's
  findings use the same numbered panel as a post's TL;DR (`Findings`). Each ends with
  "Related reading" (`RelatedReading`): blog posts that link to the page first, found by
  their links, then the other libraries. Citing a report or study in a post is how it gets
  listed there.
- **Hub and indexes.** Plain `Insights`, `Case studies`, `Reports` and `Blog` H1s: each
  library has its own index, and the hub shows all three. The hub's pills jump to its bands;
  the newest report is featured with its first three findings (`ReportFeatured`), and report
  cards carry an Audio chip with the length.
- **TL;DR and Explore with AI.** Takeaways render as a numbered TL;DR (`01`, `02`…).
  "Ask ChatGPT" and "Ask Claude" links under the byline open the assistant on the post URL.
- **Covers** are tinted into the palette (`.rf-blog-cover`: greyscale, then Flow in `color`
  blend) until original imagery replaces the placeholders.
- **Links in prose.** Only classless links take the underlined prose style
  (`.rf-prose a:not([class])`), so a button or card placed inside the body keeps its own.

## The brand beyond the site

The OG card (`lib/og.tsx`, rendered at `app/opengraph-image.tsx` and
`app/insights/[slug]/opengraph-image.tsx`) is currently the only extension of the identity
beyond the site itself, and it is the pattern for any future collateral: Void ground, the
dot-rendered RF at ~32% of the width, a Warm White title, a Slate lead, one Flow Blue rule.

Two constraints carry over to anything else built this way:

- **Satori reads neither Tailwind nor CSS custom properties**, so `lib/og.tsx` repeats the
  palette as six hex literals. See [Changing a token](#9-changing-a-token) — this is the most
  likely thing to silently drift.
- **The fonts are vendored as `.ttf` under `app/fonts/`** because `next/font/google` only emits
  hash-named `.woff2` into `.next`, which Satori cannot read. Those binaries never reach the
  browser.

---

# Part 2 — Implementation contract

Organized by the decision you are making. The class names are the answer; the reasoning is the
point. All classes are defined in `app/globals.css` under `@layer components`.

## 1. Adding a section

```tsx
<section className="rf-section">
  <div className="rf-shell rf-grid gap-y-10 rf-band">
    <div className="col-span-full lg:col-span-5">
      <p className="rf-eyebrow">Label</p>
      <h2 className="rf-h2 mt-5">Headline</h2>
    </div>
    <div className="col-span-full lg:col-span-6 lg:col-start-7">…</div>
  </div>
</section>
```

- **`.rf-section`** — a bottom hairline, and nothing else. A wavy section rule was tried and
  removed; see [the wave](#8-the-wave--a-closed-list).
- **`.rf-shell`** — `max-width: 80rem`, centered, gutters `clamp(1.25rem, 4vw, 3.5rem)`. Every
  full-bleed element that must align to the content edge repeats that exact clamp — the
  marquee and the watermark both do.
- **`.rf-grid`** — 12 columns, `column-gap: clamp(1rem, 2.2vw, 2rem)`. Row gap is set per
  section (`gap-y-*`), because it varies with content.

**Vertical rhythm — a section must choose a weight.** Three bands, declared once in
`app/globals.css`. They replaced a single standard padding that seven of ten sections used
byte-identically, which meant the argument, the offer, the proof, and a two-line teaser all
occupied the same vertical space. A reader scrolling fast got no signal about what mattered.

| Class | Padding (base → `md` → `lg`) | For |
|---|---|---|
| `.rf-band-lead` | `4.5rem` → `6rem` → `7.5rem` | The two or three sections a page stands on |
| `.rf-band` | `3.5rem` → `4.5rem` → `5.5rem` | Default. The previous standard value, unchanged |
| `.rf-band-tight` | `3rem` → `3.5rem` → `4rem` | A section whose job is finished when the reader clicks through |

**`lead` stops meaning anything the moment a third section on the same page takes it.** Take it
from something else rather than adding it. Every route currently spends it exactly twice or
once:

| Route | `lead` sections |
|---|---|
| `/` | `ProductionGap` (the argument), `FreeAssessment` (the conversion) |
| `/services` | `RegainFlowSystem` (the framework), `FreeAssessment` |
| `/industries` | The four industry cards — the hub's whole reason to exist |
| `/industries/[slug]` | `AssessmentCallout` — the conversion, and the only one on the page |
| `/insights` | The case studies |

**Ground alternates with weight.** Void and Navy carry the beat — the home page ran four Void
sections back to back, and the change to Navy at `StageSummary` is what tells a scrolling reader
the diagnosis has ended and the offer has started. Never leave more than two same-ground
sections adjacent unless one carries the wave, which distinguishes it on its own.

`PageHeader` keeps `py-12 md:py-16 lg:py-20` — it is the opening block, not a band. `Hero` sets
its own, because it carries a full-bleed element that supplies the space.

The reference and form routes (`/llm-info`, `/contact`, `/company`) still use
raw `py-*` values. Move each to a band when you next touch it.

**Layout convention.** Headline column left at `lg:col-span-5`, content right at
`lg:col-span-6 lg:col-start-7`, everything `col-span-full` below `lg`. Card grids are
`grid gap-4 sm:grid-cols-2` (or `sm:grid-cols-3` for stats, `gap-8`).

## 2. Setting text

Use the [scale](#the-scale). Two rules beyond it:

- **Set a measure.** Every text block gets an explicit `max-w-[NNch]`.
- **Spacing after a heading is conventional:** eyebrow → `mt-5`/`mt-6` → headline → `mt-5`/`mt-6`
  → lead → `mt-8`/`mt-9` → controls.

## 3. Adding a control

| Class | Use |
|---|---|
| `.rf-cta-primary` | The conversion. Warm fill, Void text. One per content section, plus the persistent header CTA. |
| `.rf-cta-secondary` | The alternative. Slate border, transparent fill. |
| `.rf-cta-compact` | Modifier for the header CTA only. |
| `.rf-nav-link` | Navigation and "read more" links. Underline grows from the left. |
| `.rf-text-link` | A link inside prose. Hairline underline that warms to Flow on hover. |
| `.rf-ai-link` | Icon-only assistant links in the footer. |
| `.rf-skip-link` | Skip to content. Already in `app/layout.tsx`; do not add a second. |

Both CTAs are `min-height: 3rem`, `border-radius: 2px`. Form inputs are controls too and
inherit both — see [Adding a form](#10-adding-a-form).

**Controls are 2px; surfaces are square.** Only `.rf-cta-primary`, `.rf-cta-secondary`, and
`.rf-skip-link` carry a radius, and it is 2px. Cards, iso frames, menu panels, and stage panels
have none. This is a system of hairlines and right angles — a rounded card reads as borrowed
from another system.

**The route stub.** `.rf-cta-primary::before` is a 14px Flow Blue rule that extends to 24px on
interaction. It is the same 14px mark the disclosure marker opens with and the same tick the
marquee rows carry — one vocabulary, three places.

### The hover gate — do not break this

**Every hover-only declaration must sit inside `@media (hover: hover)`.** iOS Safari applies
`:hover` on tap and holds it until the user taps something else, so an ungated hover rule reads
as stuck state on a phone. Ungated, a single tap on the marquee left it paused for the rest of
the visit.

The `:focus-visible` half of each pair stays **outside** the query — keyboard users need it at
every width. The shape is always:

```css
.thing:focus-visible { /* state */ }

@media (hover: hover) {
  .thing:hover { /* the same state */ }
}
```

Touch-only adjustments go in `@media (hover: none)`.

## 4. Adding a surface

| Class | Use |
|---|---|
| `.rf-card` | Navy fill, hairline border, `1.35rem` padding, full height. Border warms to Slate on hover. |
| `.rf-iso` / `.rf-iso-frame` | The framed container for an isometric model. |
| `.rf-stage-panel` | Process panels — the only strongly bordered modules on the page. |
| `.rf-portrait` | Team photographs. `4/5` ratio, `object-position: center 25%`, capped at `16rem`. |
| `.rf-disclosure` | Native `<details>`. Folds content; never hides it from the server output. Takes `.rf-disclosure-summary` on the `<summary>` and a `.rf-disclosure-marker` span inside it. |
| `.rf-report-cover` | The frame around a report cover. Declares `aspect-ratio: 17/22` and `object-fit: contain`, so covers exported at different page sizes still leave a grid row level. `.rf-report-cover-lead` caps the hero copy at `24rem`. |
| `.rf-gate` | The email ask on a report page. Bordered, Navy, with the Flow Blue inset edge — it is the one module on the page asking the reader for something. |
| `.rf-audio` | The frame around the audio overview. The transport inside it is ours: `.rf-audio-mark` (the RF monogram tile), `.rf-audio-range` (the scrubber), `.rf-audio-rate`, `.rf-audio-play`, `.rf-audio-skip`. The one platform widget the system replaces rather than styles — at the size it occupies, a native player reads as an embed. `.rf-audio-native` is the `<noscript>` fallback, where the transport does go back to the platform. |

**Active state is an inset shadow, never a wider border.** `box-shadow: inset 3px 0 0
var(--color-rf-flow)` on `.rf-stage-panel` and `.rf-assess-step`; a `border-left` that is
already 2px and transparent on `.rf-menu-item`. Nothing reflows when state changes.

**The portrait cap is deliberate.** `width: 100%` with `height: auto` let a portrait grow to the
full grid column and pushed the name and bio of the person it belongs to below the fold — you
had to scroll past a face to find out whose it was.

Interactive rows (`.rf-layer-toggle`, `.rf-assess-toggle`) make the **whole row** the target,
full width, with the surface lifting to Navy. Shifting one numeral's color does not read as
interactive.

## 5. Adding a diagram

The isometric models were retired with the January 2027 redesign. On the commercial site, show a
real document form (an inspection sheet, a parts list, a traveler) before drawing a diagram.
Case study artifacts still use the shared classes described above.

## 6. Adding motion

**The resting state is always the finished state.** Play-once sequences are declared only under
`[data-play="true"]`, so server output, JavaScript-disabled, and `prefers-reduced-motion` all
show the completed model. Nothing is hidden waiting on a trigger that might never fire. Apply
the same test to anything new: if JS never runs, is the content there?

| Kind | What runs |
|---|---|
| Interface state | `0.18–0.25s`, `ease` |
| Arrival | `0.45–0.72s`, `cubic-bezier(0.2, 0.7, 0.3, 1)` |
| Model build | `0.32–0.55s`, staggered via `--rf-delay` |
| Continuous | pulses `2.2–2.6s` linear; monogram sheen `9s`; marquee `38s` linear |

Arrival easing is one curve — `cubic-bezier(0.2, 0.7, 0.3, 1)` — used by `.rf-plane`,
`rf-anim-rise`, `rf-anim-drop`, `rf-menu-in`, and `rf-reveal-in`. Do not introduce a second.

**`DitherReveal`** is the standard entrance: content resolves out of dot-noise as it arrives.
It fires **once** — content that re-animates on every viewport crossing makes a page feel
restless. Stagger siblings with `delay={i * 90}`.

**Reduced motion is not optional.** Continuous animation is declared inside
`@media (prefers-reduced-motion: no-preference)` so it never starts, and
`@media (prefers-reduced-motion: reduce)` strips transitions and reflows the marquee into a
static wrapped row. Any new continuous motion must be added to both.

## 7. Accessibility floors

These are floors, not guidelines. The site currently meets all of them.

- **44px minimum touch target.** `.rf-burger` is exactly `2.75rem` square — it is the one
  control a thumb has to hit before anything else works. Grow the *element*, not an overlay:
  `.rf-nav-link` adds `padding-block` under `@media (hover: none)` so stacked footer rows stay
  separated instead of overlapping, and `.rf-ai-link` uses negative-margin padding to gain the
  target without breaking its row alignment.
- **Focus is never removed.** Global `:focus-visible` is `2px solid var(--color-rf-flow-soft)`
  at `3px` offset. Flow *Soft*, not Flow — see [the Flow Blue rule](#the-flow-blue-rule).
- **`-webkit-tap-highlight-color` is cleared, and that is only safe because every control
  carries an explicit `:active` state.** If you add a control, give it one.
- **Contrast:** body text is Slate at 6.3:1 or better on both grounds. Never put small text in
  `rf-flow`, `rf-line`, or `rf-hairline`.
- **`scroll-margin-top: 5.5rem` on `[id]`** clears the sticky header on anchor jumps. It is
  scoped to any element with an id, not to `section`, because dropdown links target articles
  and list items too.
- **Progressive enhancement.** Nav group labels are real links; the dropdown is enhancement
  only. Disclosures are native `<details>`. Every route is reachable without JavaScript.
- **Pointer-aware copy.** "Hover a layer" is wrong on a phone. Both words ship and CSS picks
  via `.rf-on-pointer` / `.rf-on-touch`, so it stays correct with JS off.

## 8. The wave

Retired from the commercial site with the January 2027 redesign. Do not reintroduce it.

## 9. Changing a token

`@theme` in `app/globals.css` is the source of truth — **but `lib/og.tsx` hand-mirrors all six
palette hexes as literals**, because Satori reads neither Tailwind nor CSS custom properties.

**A palette change must be applied in both places.** Nothing will fail; the OG cards will
quietly keep rendering the old color. This is the single most likely thing in the system to
break silently.

Adding a token means adding it to `@theme` only — it becomes both a Tailwind utility and a
custom property from that one declaration. Do not add raw hex values in components; the only
literals in the CSS are `#ffffff` (CTA hover, selection) and the `rgb(… / …)` overlays derived
from Warm and Void.

**The palette has stayed at eight, and the forms are the reason that is worth stating.** A form
is the obvious place to want a ninth — every system has a red. This one does not, and the error
state is built from primitives that already existed instead: see below.

## 10. Adding a form

```tsx
<div className="rf-field">
  <label htmlFor="email" className="rf-label">Email</label>
  <input id="email" name="email" type="email" required maxLength={LIMITS.email}
         className="rf-input" aria-invalid={error ? true : undefined} />
  {error ? (
    <p id="email-error" className="rf-field-error">
      <span className="rf-route-tick" aria-hidden="true" />
      <span>{error}</span>
    </p>
  ) : null}
</div>
```

| Class | Use |
|---|---|
| `.rf-field` | One field: label, control, error slot. `flex-col`, `0.5rem` gap. |
| `.rf-label` | The label. Mono utility register — `data-optional` appends "(optional)". |
| `.rf-input` / `.rf-textarea` | Navy fill, hairline border, 2px radius. Input is `min-height: 3rem`; textarea is `9rem` and vertical-resize only. |
| `.rf-field-error` | The message. Warm text behind a `.rf-route-tick`. |
| `.rf-form-note` | Slate, `0.8125rem`. The line beside a submit button. |
| `.rf-honeypot` | Off-screen wrapper for the bot trap. Never `display: none` — see below. |

**An input is a control, so it takes the control rules.** `border-radius: 2px` and
`min-height: 3rem`, both matching the two CTAs, which is what lets a submit button sit under a
field and read as the same row of the system. Surfaces stay square.

**Labels are the mono register**, and that is not decoration: a field label indexes and names
rather than speaks, which is exactly what [the mono register](#the-mono-register) marks.

**`:focus`, not `:focus-visible`, on the field itself.** `:focus-visible` does not fire on click
for a text input, so the global ring alone leaves a field that has the caret looking identical to
one that does not. Both are declared; the hover half still sits inside `@media (hover: hover)`.

**There is no error colour, and there must not be one.** The invalid state is
`box-shadow: inset 3px 0 0 var(--color-rf-flow)` — the same inset-edge device
[Adding a surface](#4-adding-a-surface) uses for active, so nothing reflows, and Flow Blue is
legal there because it is a stroke rather than text. The message itself is **Warm**, introduced
by the `.rf-route-tick` that [Adding a diagram](#5-adding-a-diagram) defines as the mark that
opens a response line. An error is a response line. Meaning lives in the words, never in the
colour, which is also what [the accessibility floors](#7-accessibility-floors) require.

**Every limit is imported, never retyped.** `LIMITS` in `lib/forms.ts` is read by the client to
render `maxLength` / `minLength` *and* by the Server Action to validate. Browsers run constraint
validation with scripting off, so the attributes catch what they can before the POST; the server
rules are what actually enforce.

**The honeypot is positioned off-screen, not hidden.** `display: none` and `hidden` are the
first things a bot skips. `tabIndex={-1}` and `autoComplete="off"` are what keep it away from
keyboard users and password managers, and those are the half that actually matters.

**Forms submit to Server Actions, and the no-JS path is not optional.** `<form action={fn}>`
progressively enhances — with scripting off the browser performs a native POST. Measured on
`/contact` by replaying that POST as `multipart/form-data`: the action runs, `redirect()` answers
`303 See Other`, and a validation failure re-renders the page with the error in the response
HTML. `useActionState` is not what renders errors — it is what renders them without a round trip.

Apply the same test [Adding motion](#6-adding-motion) applies: if JS never runs, does this still
work? Where the honest answer is no, say so in the markup rather than papering over it —
`components/ReportGate.tsx` ships a `<noscript>` block with the direct download link, because its
reveal genuinely does need scripting and the file behind it is public anyway.

---

## Not yet defined

The site has never needed these, so no convention exists. Anyone adding one is designing, not
applying — extend the vocabulary above deliberately rather than importing a component library.

(Lucide is not the exception it looks like. It supplies *geometry*, not components: every icon
is retuned to the house stroke in `.rf-icon` and gated behind one module. A library that shipped
its own layout, spacing, or color would still be the thing this rule forbids.)

Tables · toasts and notifications · modals and dialogs · skeleton states · pagination · tabs ·
tooltips · a site-wide light mode (the scoped one is defined — see [Dark only](#dark-only)) ·
route-level error states (404/500 render Next.js defaults).

Pagination has one worked example: the blog archive, `/insights/blog/page/[n]`, with plain
"Newer" and "Older" links and a self-referencing canonical on every page.

Form validation and pending states are defined — see [Adding a form](#10-adding-a-form). Empty
states have one worked example and no rule: `/insights/reports` renders a headline, a sentence,
and a route out when nothing is published, rather than an empty grid.

## Files

| Path | Holds |
|---|---|
| `app/globals.css` | `@theme` tokens, the type scale, every `.rf-*` class, keyframes |
| `app/layout.tsx` | Font loading, `themeColor`, `colorScheme`, metadata |
| `app/icon.png` | The mark — source of truth |
| `lib/site.ts` | Positioning, tagline, audience, contact, profiles, nav tree |
| `lib/content/` | All copy: sectors, stages, case studies, company, reports |
| `lib/forms.ts` | Field limits and validators. **No imports** — read by client and server both |
| `lib/supabase.ts` | The secret-key client. Server only |
| `supabase/migrations/` | The two tables the forms write to, their grants, and their RLS posture |
| `lib/og.tsx` | The OG card **and a hand-mirrored copy of the palette** |
| `components/brand/Wordmark.tsx` | The mark, traced from the icon |
| `components/Icon.tsx` | The icon set. **The only module that may import `lucide-react`** |
