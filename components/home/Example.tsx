"use client";

import { useId, useRef, useState } from "react";
import { X } from "lucide-react";
import type { MarketSlug } from "@/lib/content/markets";

type Sample = { record: string; question: string; source: string; answer: string; quote: string };

// Square brackets mark the exact evidence repeated in the answer.
const samples: Record<MarketSlug, Sample[]> = {
  manufacturing: [
    {
      record: "Aircraft engine · RF-621",
      question: "What did the inspector find?",
      source: "Inspection R-214, page 3",
      answer: "The inspector found [light surface scoring] on rotor hub [RF-621].",
      quote: "Part [RF-621], rotor hub. Visual inspection showed [light surface scoring] along the outer edge.",
    },
    {
      record: "Gas turbine · GT-204",
      question: "Has the repair been approved?",
      source: "Outage log GT-204, entry 19",
      answer: "The repair is [pending engineering review]. The record lists [no release date].",
      quote: "Station 4, compressor casing. Work order 5142 is [pending engineering review] with [no release date].",
    },
    {
      record: "Aircraft engine · RF-407",
      question: "Was this spacer cleared for release?",
      source: "Inspection R-489, page 2",
      answer: "The inspector noted [discoloration]. The [disposition field is blank]. Route the case to a reviewer.",
      quote: "RF-407, spacer. Finding recorded as [discoloration] on one edge. The [disposition field is blank].",
    },
  ],
  healthcare: [{
    record: "Claim · CL-208", question: "Does the authorization cover this visit?",
    source: "Authorization and claim log", answer: "The authorization ends [April 2]. The visit is dated [April 3]. Flag the mismatch for billing review.",
    quote: "Authorization through [April 2]. Claim CL-208, date of service [April 3].",
  }, {
    record: "Referral · IN-182", question: "Which document is missing?",
    source: "Intake checklist IN-182", answer: "The office has the [referral form]. The [authorization letter] is still missing.",
    quote: "Received [referral form] on Monday. Waiting for the referring office to upload the [authorization letter].",
  }],
  franchises: [{
    record: "Custom order · 48 shirts", question: "Does the revised quote include all the work?",
    source: "Customer change and estimate", answer: "The buyer requested [two print locations]. The estimate includes [front only]. Revise the quote before sending it.",
    quote: "Email amendment, 48 shirts, [two print locations]. Last estimate, 48 shirts, [front only].",
  }, {
    record: "Store 28 · Northeast", question: "When does this promotion end at Store 28?",
    source: "Regional bulletin 16, section 2", answer: "Stores in the [Northeast] can run the promotion through [May 31].",
    quote: "National offer closes May 17. Extension for [Northeast] locations only, through [May 31].",
  }],
  distribution: [{
    record: "Rebate · RB-501", question: "Did the full rebate come through?",
    source: "Claim and supplier credit", answer: "The claim was [$940]. The posted credit was [$810]. Reconcile the $130 difference before closing the claim.",
    quote: "Claim submitted [$940]. Credit memo CM-45, posted [$810].",
  }, {
    record: "Order · PO-033", question: "Does the draft match the order?",
    source: "Purchase order and item master", answer: "The buyer ordered [12 cases] at [6 units per case]. The draft lists only [12 units]. Check the quantity before release.",
    quote: "Customer line 4, [12 cases]. Catalog pack size, [6 units per case]. Draft order line 4, [12 units].",
  }],
  "federal-state-local": [{
    record: "Equipment return", question: "Where do I return a loaner radio?",
    source: "Sample order 17, section 3", answer: "Return the radio to the [equipment desk] and record its [asset number].",
    quote: "Staff return loaner radios to the [equipment desk]. Log the [asset number] on the return sheet.",
  }],
  "infrastructure-utilities": [{
    record: "Maintenance pilot", question: "Which sites took part in the pilot?",
    source: "Maintenance report, page 8", answer: "The pilot included [East Ridge] and [Valley Park].",
    quote: "The maintenance pilot covered [East Ridge] and [Valley Park]. Other sites will join in the next phase.",
  }],
};

function Evidence({ text }: { text: string }) {
  return text.split(/\[|\]/).map((part, i) => i % 2 ? <mark key={i}>{part}</mark> : part);
}

export default function Example({ market, outlined = false }: { market: MarketSlug; outlined?: boolean }) {
  const id = useId();
  const ref = useRef<HTMLDialogElement>(null);
  const [index, select] = useState(0);
  const [show, highlight] = useState(false);
  const options = samples[market];
  const item = options[index];
  return (
    <>
      <button type="button" className={outlined ? "flow-pill flow-outline" : "flow-link"}
        aria-label={`Trace an example for ${market.replaceAll("-", " ")}`} aria-haspopup="dialog" onClick={() => ref.current?.showModal()}>
        Trace an example
      </button>
      <dialog ref={ref} className="flow-dialog flow-example" aria-labelledby={id}
        onClose={() => highlight(false)}>
        <button type="button" className="flow-close" aria-label="Close example" onClick={() => ref.current?.close()}>
          <X size={20} />
        </button>
        <p className="flow-kicker">Fictional example</p>
        {options.length > 1 ? (
          <select aria-label="Example record" value={index} onChange={e => {select(Number(e.target.value)); highlight(false);}}>
            {options.map((option, i) => <option key={option.record} value={i}>{option.record}</option>)}
          </select>
        ) : <p className="flow-record">{item.record}</p>}
        <div data-highlight={show} aria-live="polite">
          <h3 id={id}>{item.question}</h3>
          <p><Evidence text={item.answer} /></p>
          <blockquote><cite>{item.source}</cite><Evidence text={item.quote} /></blockquote>
        </div>
        <button type="button" className="flow-link" aria-pressed={show} onClick={() => highlight(!show)}>
          {show ? "Hide highlights" : "Highlight source fields"}
        </button>
      </dialog>
    </>
  );
}
