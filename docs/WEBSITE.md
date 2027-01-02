# RegainFlow commercial website

## Direction

**Historical intelligence for manufacturers.** A visitor should see within one screen that we work on old inspection, repair, test and service records, and that the answer to today's problem is often in them. The site speaks to manufacturing only. Sectors within manufacturing each get a page; the industries we left in January 2027 redirect to `/industries`.

The look is a hologram blueprint on a dark ground. Old records are marks of light on a dial around the machine and sweep into the part they describe, and the machine comes apart to show its parts. See [DESIGN.md](DESIGN.md#commercial-site) for the rules.

## Page inventory and intent

| Route family | What the visitor can do |
| --- | --- |
| Home | Turn a hologram engine and read the record on each part, scroll once to take it apart, watch 300 lots sort themselves for one complaint, set a serial number and revision to see whether an old repair applies, and pick a sector. |
| Industries | Seven manufacturing sectors in `lib/content/sectors.ts`, each with its question, records, gaps, what we build and how to judge it. |
| Services | Read a project as a shop traveler: operations 10 to 40, each with what we need, what the client gets and who signs it off. |
| Assessment | Fill in a sentence to estimate what searching costs, slide to see how many working days come back, then print a test to run that week. Nothing typed there is stored or sent. |
| Insights | Pick the right row on an inspection sheet, play the shop visit film, and open case studies, field guides, reports and posts. |
| Field guides | Five checks at `/work` a team can run on its own records. |
| Case studies | Manufacturing studies lead. Studies from other fields stay published under "Earlier work in other fields". |
| Compare | The Cyient and Quest Global guides, with sources and questions. |
| Company | The two founders, the commitments and the partners. |
| Contact and thanks | Describe one case or book a call. |
| Fact sheet and `/llms.txt` | Built from the same content modules as the pages. |
| Newsletter, privacy and government | Existing copy. The government site keeps its own layout. |

## Content rules

- Anything invented for an example is labeled fictional beside the example. The homepage register is in `components/records/lots.ts`; the counts in the text are computed from it.
- No client, prospect or competitor claims beyond published, permitted work. A sector page describes the sector's problem and does not imply a client in it.
- Starting figures in the estimate are illustrative and say so.
- When revisiting a comparison, review the linked vendor material, date the revision and remove unsupported claims.

## Machines

`components/records/holo.ts` draws the machines in WebGL 2 with no library: a depth pass of glass surfaces, visible edges, hidden edges at a tenth of the light, the record marks, then a soft bloom. `stage.ts` runs it and places labels. To find the part under the pointer it draws part numbers into a small buffer and reads them back a frame later, so pointing matches the surface on screen. Pointing at a part sends for its records, and a click or tap keeps its label open. `MachineStage` starts only when it is nearly in view, because a page can hold three. Each machine is one file of 50 to 370 KB in `public/records/`: named parts, and for each piece its copies, vertices, edges and the direction it moves when the machine comes apart. They are baked from simple geometry:

```bash
node --import tsx scripts/records/bake.mts            # all machines
node --import tsx scripts/records/bake.mts excavator  # one
```

The geometry is in `scripts/records/machines.ts` and `shapes.ts`. Wrap each group in `named("Fan blades", …)`, and give the same name a fictional record in `components/records/labels.ts`. After changing one, replace its 1200 × 900 still, `public/records/<name>.webp`, which is what browsers without WebGL 2 show, and `<name>-menu.webp`, the machine alone on a transparent ground for the Industries menu. `pnpm test` checks that every machine unpacks, that every part has a record and that the still exists.

## Guided scroll

`components/home/GuidedScroll.tsx` moves the homepage one section for each scroll, Page Down or Space, and draws the section bar. Sections are the `CHAPTERS` in `app/(site)/page.tsx`, matched by element id. A section taller than the window gets extra stops, each starting on a whole paragraph or row. Touch uses CSS scroll snapping, and reduced motion jumps without a glide.

## Publishing

The commercial site reads published studies, reports and posts on the server. Production requires `SUPABASE_URL` and `SUPABASE_SECRET_KEY`. The production secret stays out of previews. An environment missing either variable uses the public rows in `lib/content/preview-publications.json`; refresh it if the catalog changes. A configured environment always uses its own data, even if the result is empty.

Run `pnpm check:publications` with server credentials available to check published rows and their Storage references. New case-study uploads take precedence over the covers in `lib/content/study-art.ts`. Case study rows may still carry the tags of retired industry pages; `STUDY_TAGS` lists what is accepted.
