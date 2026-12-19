import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

/** An example decision from the review. No promised savings or invented results. */
export default function AssessmentReport({ measure }: {measure?:string}) {
  return (
    <article className="rf-briefing">
      <div className="rf-paper-top"><span>Sample recommendation</span><span>01 / 01</span></div>
      <h3>Start with the exception queue.</h3>
      <p>Put the missing record and the next reviewer on the same screen. Test one queue before you change the others.</p>
      <h4>Measure the difference</h4>
      <p>{measure??"Compare handling time and corrections on similar requests before and after the change."}</p>
      <Link className="flow-link" href="/assessment">Make your own estimate <ArrowUpRight size={17} aria-hidden/></Link>
    </article>
  );
}
