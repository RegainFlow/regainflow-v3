# RegainFlow commercial website

## Direction

**We own the fix.** A buyer should be able to identify a delay, see how our engineers approach it, and decide whether the work is worth funding. Start with aircraft engine overhaul. The same standard applies to gas turbines, billing, multi-location retail, distribution and public operations.

The approved glass stays on the homepage. RF is the interlocking mark traced from the original app icon. Use near-black #030509, paper #F6F8FF, cobalt #3969FF, source blue #98BCFF and muted #B1BBCE. Use Geist for reading and IBM Plex Mono for technical records. Align headings to the content margin. Give equipment illustrations room and keep an operator’s question beside the relevant mechanism.

## Page inventory and intent

| Route family | What the visitor can do |
| --- | --- |
| Home | Transform the glass into the RF monogram, play the inspection film, explore industries or get an assessment. |
| Services | Follow the same case across Discover, Build, Implement and Handoff. Rotate each stage model and open the four engineering layers. Trace the free review to the report. |
| Assessment | Estimate annual handling time, change the assumptions, print a brief and book a human review. No lead form is required for the calculation. |
| Industries | Navigate six markets and two specialty URLs. Compare the operational question to the baseline on each detail page. |
| Insights | Watch the engine inspection, test a near miss on an inspection sheet, or explore field guides, reports and the blog. |
| Field guides | Use illustrated exercises at `/work`. |
| Case studies and reports | Read published rows in Supabase. The six editorial covers are local overrides. The original Storage objects remain available. |
| Reports | Retain summaries, access controls, citation links and existing audio playback. |
| Blog | Preserve posts, topic and author pages, pagination and draft preview protections. |
| Compare | Review the Cyient and Quest Global guides, sources and questions for a side-by-side evaluation. |
| Company | See the reason for founding the firm, the people responsible and the partners available. |
| Contact and thanks | Send a short account of a delay or book directly. Keep server validation and success tracking. |
| Fact sheet and machine-readable text | Use shared market and service definitions. Keep the sitemap aligned with editorial routes. |
| Newsletter confirmation screens, privacy and government | Preserve existing copy where it describes actual product behavior or procurement records. Keep the separate government layout. |

## Interaction and publishing

The commercial site reads published studies, reports and blog posts on the server. Production requires `SUPABASE_URL` and `SUPABASE_SECRET_KEY`. The production secret stays out of previews. A preview or local development server missing either variable uses the read-only set of public rows in `lib/content/preview-publications.json`. Refresh this file from published rows if the editorial catalog changes. A configured environment always uses its own data, even if the result is empty.

Run `pnpm check:publications` with server credentials already available to check published rows and their public Storage references. New case-study uploads take precedence over the six legacy covers identified in `lib/content/study-art.ts`.

Each stage has a stable anchor. The service and industry pages share the layer explorer. Users can read, select and rotate illustrations with reduced motion. The homepage and Insights share a single inspection film. Start playback only on request and keep instructional copy in the subtitle track and accessible exercise.

The 28-second shop visit film is served from the repository. Its serial numbers are illustrative. The Insights hover preview uses the opening of the earlier Kling render. The build caches that preview MP4 at `public/flow/inspection.mp4` and checks its size and container. A local copy takes priority over the remote fallback. Run `node scripts/cache-inspection.mjs` to keep an archival copy when moving the film to permanent storage. The media URL and byte count live in `lib/inspection-film.json`.

Six procedural models serve eight detail routes. The defense page shares the aircraft engine. Public safety shares the field radio. The models illustrate context and are not engineering specifications. If geometry changes, render a 1200 × 840 transparent WebP using the same stage at time zero, default yaw and pitch with the complete model in frame. Test the still with WebGL disabled. Check pointer drag, keyboard rotation and reduced motion with WebGL enabled.

Use written permission for named work. Separate design studies from connected systems, engagements through partners from named clients, and recovered time from money collected. Keep all customer records and pricing arrangements out of examples. When revisiting a comparison, review the linked vendor material, date the revision and remove any unsupported claims.
