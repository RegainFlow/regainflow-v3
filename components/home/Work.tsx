"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { CaseStudy } from "@/lib/content/case-studies";
import { RF_EVENTS } from "@/lib/analytics/events";
import Example from "./Example";

type Entry = Pick<CaseStudy, "slug" | "title" | "industry" | "summary" | "image" | "imageAlt">;
const features = new Map([
  ["aerospace-rag-evaluation", {
    label: "Aerospace", market: "manufacturing" as const,
    title: "What did the last inspection find?",
    body: "An aerospace manufacturer needed to search inspection reports by part. We kept measurements with their table headings and part numbers, then tested the answers against records engineers had verified.",
  }],
  ["policy-assistant-field-demonstration", {
    label: "Public safety", market: "federal-state-local" as const,
    title: "Which order applies?",
    body: "Six deputies asked 98 questions during a field demonstration. The assistant cited the department order behind each answer. A typical response took 3.7 seconds.",
  }],
  ["government-energy-rag-platform", {
    label: "Energy", market: "infrastructure-utilities" as const,
    title: "Search inside the agency network.",
    body: "A government energy team needed to search years of records, including scanned pages. We helped them run document search and model inference on infrastructure they already controlled.",
  }],
]);

export default function Work({ entries }: { entries: Entry[] }) {
  const [current, select] = useState(0);
  return (
    <section className="flow-work" aria-labelledby="work-title">
      <div className="flow-wrap flow-segment">
        <div className="flow-section-head">
          <h2 className="flow-title" id="work-title">Selected work<span>.</span></h2>
          <div className="flow-filters" role="group" aria-label="Featured projects">
            {entries.map((entry, i) => (
              <button key={entry.slug} type="button" aria-pressed={i === current}
                aria-controls={entry.slug} onClick={() => select(i)}>
                {features.get(entry.slug)?.label ?? entry.industry}
              </button>
            ))}
          </div>
        </div>
        <div aria-live="polite">
          {entries.map((entry, i) => {
            const feature = features.get(entry.slug);
            return (
              <article key={entry.slug} id={entry.slug} hidden={i !== current}>
                <div className="flow-plate">
                  <Image src={entry.image || "/flow/glass.webp"} alt={entry.imageAlt || ""}
                    fill sizes="(max-width: 760px) 92vw, 48vw" />
                </div>
                <div>
                  <h3>{feature?.title ?? entry.title}</h3>
                  <p className="flow-copy">{feature?.body ?? entry.summary}</p>
                  <div className="flow-actions">
                    {feature && <Example market={feature.market} outlined />}
                    <Link href={`/insights/${entry.slug}`} data-rf-event={RF_EVENTS.caseStudyOpened}
                      data-rf-surface="home_proof" data-rf-slug={entry.slug} className="flow-link">
                      Read case study
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        <div className="flow-actions">
          <Link href="/insights/case-studies" className="flow-link">All case studies</Link>
          <Link href="/work" className="flow-link">Engineering project notes</Link>
        </div>
      </div>
    </section>
  );
}
