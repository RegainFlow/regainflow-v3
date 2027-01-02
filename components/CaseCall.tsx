import Link from "next/link";

import Icon from "@/components/Icon";
import MachineStage from "@/components/records/MachineStage";
import { RF_EVENTS } from "@/lib/analytics/events";
import type { CaseStudyCta } from "@/lib/content/case-studies";
import { ASSESSMENT_PATH, CONTACT_PATH, FREE_ASSESSMENT_HREF } from "@/lib/site";

/** What the free assessment gives you, in the order it happens. */
const GIVES = ["A 30-minute call with a founder", "A walk through one real case", "A written recommendation you keep"];

/** The closing ask on every page: the free assessment, on one real case. */
export default function CaseCall({ heading, body, override, location = "closing_cta", id = "contact" }: {
  heading?: string; body?: string; override?: CaseStudyCta; location?: string; id?: string;
}) {
  return (
    <section className="case-call screen" id={id}>
      <div className="case-machine"><MachineStage kind="rotor" /></div>
      <div className="wrap">
        <h2>{override?.heading ?? heading ?? "Tell us about the last case that sent someone back into the old records."}</h2>
        <p>{override?.body ?? body ?? "What did they have to prove, and who was waiting for the answer? We’ll tell you in writing whether it’s worth fixing, even if the answer is no."}</p>
        <div className="offer">
          <p><strong>Free assessment</strong><b>$0</b></p>
          <ul>{GIVES.map(line => <li key={line}><Icon name="check" />{line}</li>)}</ul>
        </div>
        <p className="actions">
          <a className="button" href={FREE_ASSESSMENT_HREF} data-rf-event={RF_EVENTS.bookingClicked} data-rf-location={location}>Book the free assessment</a>
          {location === "assessment" ? null : <Link className="link" href={ASSESSMENT_PATH} data-rf-event={RF_EVENTS.secondaryClicked} data-rf-location={location} data-rf-target="assessment">How it works</Link>}
          <Link className="link" href={CONTACT_PATH} data-rf-event={RF_EVENTS.contactClicked} data-rf-location={location}>{override?.secondaryLabel ?? "Write to us instead"}</Link>
        </p>
      </div>
    </section>
  );
}
