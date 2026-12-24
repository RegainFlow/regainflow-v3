import Image from "next/image";
import Link from "next/link";
import { RF_EVENTS, type RfSurface } from "@/lib/analytics/events";
import type { CaseStudy } from "@/lib/content/case-studies";

export default function CaseStudyCard({ study, surface }:{ study:CaseStudy; surface:RfSurface }) {
  return (
    <Link href={"/insights/"+study.slug} className="rf-study"
      data-rf-event={RF_EVENTS.caseStudyOpened} data-rf-slug={study.slug} data-rf-surface={surface}>
      {study.image && <Image src={study.image} width={1024} height={506}
        alt={study.imageAlt ?? ""} unoptimized={study.image.startsWith("/studies/")}
        sizes="(min-width: 980px) 43vw, 90vw" />}
      <span className="flow-kicker">{study.industry}</span>
      <h3>{study.title}</h3>
      <p>{study.summary}</p>
      <span className="flow-link">Read the case study</span>
    </Link>
  );
}
