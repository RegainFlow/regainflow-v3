import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import ClosingCTA from "@/components/ClosingCTA";
import { RF_EVENTS } from "@/lib/analytics/events";
import { MANIFESTO, MISSION, MISSION_DETAIL, TEAM, VISION } from "@/lib/content/company";
import { PARTNERS } from "@/lib/content/partners";
import { breadcrumbJsonLd, pageMetadata, peopleJsonLd, serializeJsonLd } from "@/lib/seo";
import { CONTACT_EMAIL, LOCATION } from "@/lib/site";

export const metadata = pageMetadata({
  title: "About RegainFlow and its founders", path: "/company",
  description: "Meet Leonardo Ramirez and William Baltus, the engineers who started RegainFlow in Orlando. See who works on your project and how we bring in partners.",
});

export default function CompanyPage() {
  return (
    <div className="rf-company">
      <header id="about" className="flow-wrap rf-founders">
        <div>
          <p className="flow-kicker">About RegainFlow</p>
          <h1>The spreadsheet was a clue<span>.</span></h1>
          <p className="flow-deck">{MISSION_DETAIL}</p>
          <a href="#founders" className="flow-link">Meet the founders</a>
        </div>
        <div className="rf-diptych">
          {TEAM.map(member=>
            <a key={member.slug} href={`#${member.slug}`}>
              <Image width={480} height={600} src={member.image} alt={member.name} preload />
              <span>{member.name.split(" ")[0]} <ArrowUpRight size={16} aria-hidden /></span>
            </a>)}
        </div>
      </header>
      <section className="flow-wrap rf-origin">
        <h2>{MISSION}</h2>
        <p>{VISION}</p>
      </section>
      <section id="founders" className="flow-wrap rf-founder-bios">
        <h2 className="flow-title">Who does the work<span>.</span></h2>
        <div>
          {TEAM.map(member=>
            <article key={member.slug} id={member.slug}>
              <p className="rf-role">{member.role}</p>
              <h3>{member.name}</h3>
              <p className="flow-copy">{member.bio}</p>
              <details>
                <summary>Background <Plus size={21} aria-hidden/></summary>
                {member.detail?.map(paragraph=><p key={paragraph}>{paragraph}</p>)}
                <p>{member.credentials?.join(" · ")}</p>
              </details>
              {member.profile && <a className="flow-link" href={member.profile}>LinkedIn</a>}
            </article>)}
        </div>
      </section>
      <section id="manifesto" className="rf-rules">
        <div className="flow-wrap flow-segment">
          <div>
            <p className="flow-kicker">Our commitments</p>
            <h2 className="flow-title">What you can hold us to.</h2>
            <Link className="flow-link" href="/services">Follow one workflow</Link>
          </div>
          <ol>{MANIFESTO.map(item=>
            <li key={item.claim}><h3>{item.claim}</h3><p>{item.detail}</p></li>)}</ol>
        </div>
      </section>
      <section id="partners" className="flow-wrap flow-segment">
        <header className="rf-split">
          <h2 className="flow-title">Our partners<span>.</span></h2>
          <p className="flow-deck">When a project needs another specialty, we introduce the people involved and agree on who owns each part before work begins.</p>
        </header>
        {PARTNERS.map(p=>
          <article className="rf-partner rf-split" key={p.name}>
            <div>
              <h3>{p.name}</h3>
              <p>{p.location}</p>
              <ul>{p.people.map(person=><li key={person.name}>
                {person.image&&<Image src={person.image} alt="" width={72} height={72}/>}
                <div>{person.name}<span>{person.role}</span></div>
              </li>)}</ul>
            </div>
            <div>
              <p className="flow-deck">{p.summary}</p>
              <details><summary>Work and specialties <Plus aria-hidden size={20}/></summary>
                <p>{p.specialties.join(" · ")}</p>
                {p.people.map(person=><p key={person.name}>{person.bio}</p>)}
              </details>
              <a className="flow-link" href={p.url} target="_blank" rel="noopener noreferrer"
                data-rf-event={RF_EVENTS.partnerSiteOpened} data-rf-partner={p.name}>Visit {p.name}</a>
            </div>
          </article>)}
      </section>
      <div className="flow-wrap rf-crosslinks"><span>{LOCATION}</span>
        <a className="flow-link" href={`mailto:${CONTACT_EMAIL}`} data-rf-event={RF_EVENTS.contactClicked} data-rf-location="company_details">{CONTACT_EMAIL}</a>
      </div>
      <ClosingCTA/>
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: serializeJsonLd(breadcrumbJsonLd("Company", "/company")),
      }}/>
      {peopleJsonLd().map(person=><script type="application/ld+json" key={person["@id"]}
        dangerouslySetInnerHTML={{__html:serializeJsonLd(person)}}/>)}
    </div>
  );
}
