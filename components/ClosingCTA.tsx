import Link from "next/link";
import { CalendarCheck } from "lucide-react";
import { RF_EVENTS } from "@/lib/analytics/events";
import { CONTACT_PATH, FREE_ASSESSMENT_HREF } from "@/lib/site";
import AssessmentReport from "./AssessmentReport";

export default function ClosingCTA({ hook, measure, industry=false, id="contact" }: {
  hook?:string; measure?:string; industry?:boolean; id?:string;
}={}) {
  return (
    <section className="rf-closeout" id={id}>
      <div className="flow-wrap">
        <div>
          <p className="flow-kicker">Free assessment</p>
          <h2 className="flow-title">One problem.<br/>A written plan.</h2>
          <p className="flow-copy">{hook??"Tell us about a recurring delay. We’ll put the first fix, what it depends on and how to test it in writing. Keep the report even if your team does the work."}</p>
          <div className="flow-actions">
            <Link className="flow-pill flow-light" href="/assessment"
              data-rf-event={RF_EVENTS.secondaryClicked} data-rf-location={industry?"industry_assessment":"closing_cta"}>
              Start your free assessment
            </Link>
            <a className="flow-link" href={FREE_ASSESSMENT_HREF}
              data-rf-event={RF_EVENTS.bookingClicked} data-rf-location={industry?"industry_assessment":"closing_cta"}>
              <CalendarCheck size={17} aria-hidden/>Book a call
            </a>
          </div>
          <p className="rf-ask">Prefer to write? <Link href={CONTACT_PATH} data-rf-event={RF_EVENTS.contactClicked}
            data-rf-location="closing_cta_contact">Contact an engineer</Link></p>
        </div>
        <AssessmentReport measure={measure}/>
      </div>
    </section>
  );
}
