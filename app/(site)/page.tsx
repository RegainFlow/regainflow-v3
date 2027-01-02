import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import CaseCall from "@/components/CaseCall";
import GuidedScroll, { type Chapter } from "@/components/home/GuidedScroll";
import DataPlate from "@/components/home/DataPlate";
import Rollouts from "@/components/home/Rollouts";
import SectorIndex from "@/components/home/SectorIndex";
import RecordStory from "@/components/records/RecordStory";
import { LOTS, tally } from "@/components/records/lots";
import { RF_EVENTS } from "@/lib/analytics/events";
import { TEAM } from "@/lib/content/company";
import { ASSESSMENT_PATH, CONTACT_PATH } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

/** The sections named in the bar along the bottom of the page. */
const CHAPTERS: Chapter[] = [
  { id: "engine", name: "Engine", icon: "engine" }, { id: "parts", name: "Parts", icon: "parts" },
  { id: "complaint", name: "Complaint", icon: "complaint" }, { id: "findings", name: "Findings", icon: "findings" },
  { id: "check", name: "Check a repair", icon: "clipboardList" }, { id: "industries", name: "Industries", icon: "industries" },
  { id: "rollouts", name: "New systems", icon: "newSystems" }, { id: "team", name: "Team", icon: "team" }, { id: "case", name: "Free assessment", icon: "yourCase" },
];

const unverified = tally("missing", "conflict");

export default function Home() {
  return (
    <>
      <RecordStory>
        <section className="passage passage-hero" data-scene="engine">
          <div>
            <h1>Historical intelligence for manufacturers</h1>
            <div className="hero-foot">
              <p>You’ve spent decades building your expertise. We make it accessible to every engineer who needs it.</p>
              <div className="hero-ask">
                <Link className="button" href={ASSESSMENT_PATH} data-rf-event={RF_EVENTS.secondaryClicked} data-rf-location="hero" data-rf-target="assessment">Get the free assessment</Link>
                <Link className="link" href={CONTACT_PATH} data-rf-event={RF_EVENTS.contactClicked} data-rf-location="hero">Write to us</Link>
              </div>
            </div>
          </div>
        </section>
        <section className="passage passage-apart" data-scene="apart">
          <div>
            <h2>Every part has a history</h2>
            <p>Inspection sheets, repair decisions, test logs and service notes pile up for as long as a product stays in use. We pull them out of the old systems and boxes and tie each one to the part it describes.</p>
            <p className="fiction">Fictional records</p>
          </div>
        </section>
        <section className="passage passage-register" data-scene="register">
          <div>
            <h2>A complaint comes in. Which other lots had the same defect?</h2>
            <p>Here are 300 lots, three years of production. Every block is one lot and the records behind it.</p>
          </div>
        </section>
        <section className="passage passage-register" data-scene="register">
          <div>
            <h2>We found it in {tally("match", "retest")} and couldn’t verify {unverified}</h2>
            <ul className="register-key">
              <li data-key="match"><b>{tally("match")}</b> failed inspection</li>
              <li data-key="retest"><b>{tally("retest")}</b> failed, then passed a retest. A report of final results would miss them</li>
              <li data-key="open"><b>{unverified}</b> have missing pages or conflicting lot numbers</li>
              <li data-key="clear"><b>{tally("clear")}</b> show no finding</li>
            </ul>
            <p className="fiction">Fictional example, {LOTS.length} lots. Point at one, or tap it, to see its record.</p>
          </div>
        </section>
      </RecordStory>

      <section className="wrap screen questions" id="check">
        <p>Your engineers ask three things of an old record.</p>
        <ol>
          <li>What happened before?</li>
          <li>What did the team decide?</li>
          <li>Does that decision apply to this equipment?</li>
        </ol>
        <div className="questions-note">
          <p>Search gets you to the first two. The third takes the serial number, the drawing revision and the date the decision took effect. Try it on this part.</p>
        </div>
        <DataPlate />
      </section>

      <section className="screen sectors" id="industries">
        <div className="wrap sectors-head">
          <h2>We work with manufacturers of complex equipment</h2>
          <p>Products that stay in service for years, get repaired, and come back with questions.</p>
        </div>
        <SectorIndex surface="home_industries" />
      </section>

      <section className="wrap screen rollouts" id="rollouts">
        <header>
          <h2>Questions a new system leaves behind</h2>
          <p>A rollout moves the open work first. Older cases often stay where they were, and the links between them get lost on the way. We work alongside your provider on what’s left.</p>
        </header>
        <Rollouts />
      </section>

      <section className="wrap screen crew" id="team">
        <h2>The two engineers who learn your job do the work</h2>
        <div className="crew-faces">
          {TEAM.map(member => (
            <figure key={member.slug}>
              <Image src={member.image} alt="" width={480} height={600} />
              <figcaption><strong>{member.name}</strong>{member.role}</figcaption>
            </figure>
          ))}
        </div>
        <div className="crew-story">
          <p>We sit with your engineering and quality teams and follow a real case through the old and new systems. Then we recover the records, connect them by part, serial number and revision, and put the evidence in the tools your people already use.</p>
          <p>Before we build anything, your team picks closed cases with known answers. We run ours against those, and your people score it.</p>
          <p><Link className="link" href="/services">See how a project runs</Link></p>
        </div>
      </section>

      <CaseCall id="case" />
      <GuidedScroll chapters={CHAPTERS} />
    </>
  );
}
