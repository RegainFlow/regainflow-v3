import Link from "next/link";

import MachineStage from "@/components/records/MachineStage";
import { RF_EVENTS } from "@/lib/analytics/events";
import type { CaseStudyCta } from "@/lib/content/case-studies";
import { CONTACT_PATH, FREE_ASSESSMENT_HREF } from "@/lib/site";

/** The closing ask on every page: bring one real case. */
export default function CaseCall({ heading, body, override, location = "closing_cta", id = "contact" }: {
  heading?: string; body?: string; override?: CaseStudyCta; location?: string; id?: string;
}) {
  return (
    <section className="case-call screen" id={id}>
      <div className="case-machine"><MachineStage kind="rotor" /></div>
      <div className="wrap">
        <h2>{override?.heading ?? heading ?? "Tell us about the last case that sent someone back into the old records."}</h2>
        <p>{override?.body ?? body ?? "What did they have to prove, and who was waiting for the answer? Thirty minutes with a founder, free. Afterward you get a written read on whether it’s worth fixing, even if the answer is no."}</p>
        <p className="actions">
          <a className="button" href={FREE_ASSESSMENT_HREF} data-rf-event={RF_EVENTS.bookingClicked} data-rf-location={location}>Book a call</a>
          <Link className="link" href={CONTACT_PATH} data-rf-event={RF_EVENTS.contactClicked} data-rf-location={location}>{override?.secondaryLabel ?? "Write to us instead"}</Link>
        </p>
      </div>
    </section>
  );
}
