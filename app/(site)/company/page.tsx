import Image from "next/image";

import CaseCall from "@/components/CaseCall";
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
    <>
      <header id="about" className="wrap page-head">
        <h1 className="site-h1">You’d be working with the two of us</h1>
        <p>{MISSION_DETAIL}</p>
      </header>

      <section id="founders" className="founders">
        {TEAM.map(member => (
          <article key={member.slug} id={member.slug}>
            <Image className="portrait" width={960} height={1200} src={member.image} alt={member.name} preload sizes="(max-width: 900px) 100vw, 50vw" />
            <div>
              <h2>{member.name}</h2>
              <p className="cell">{[member.role, ...(member.credentials ?? [])].join(", ")}</p>
              <p>{member.bio}</p>
              {member.detail?.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
              {member.profile && <p><a className="link" href={member.profile}>LinkedIn</a></p>}
            </div>
          </article>
        ))}
      </section>

      <section className="aim">
        <div className="wrap">
          <h2 className="site-h2">{MISSION}</h2>
          <p>{VISION}</p>
        </div>
      </section>

      <section id="manifesto" className="wrap parts">
        <h2 className="site-h2">What you can hold us to</h2>
        <dl className="parts-list">
          {MANIFESTO.map(item => <div key={item.claim}><dt>{item.claim}</dt><dd>{item.detail}</dd></div>)}
        </dl>
      </section>

      <section id="partners" className="wrap partners">
        <header>
          <h2 className="site-h2">Partners we bring in</h2>
          <p>Some projects need a specialty we don’t have. You meet the people first, and we agree on who owns each part before work begins.</p>
        </header>
        {PARTNERS.map(partner => (
          <article key={partner.name}>
            <div>
              <h3>{partner.name}</h3>
              <p className="cell">{partner.location}</p>
              <ul>{partner.people.map(person => (
                <li key={person.name}>
                  {person.image && <Image src={person.image} alt="" width={144} height={144} />}
                  <p><strong>{person.name}</strong>{person.role}</p>
                </li>))}
              </ul>
            </div>
            <div>
              <p className="partner-summary">{partner.summary}</p>
              {partner.people.map(person => <p key={person.name}>{person.bio}</p>)}
              <p>{partner.specialties.join(", ")}</p>
              <a className="link" href={partner.url} target="_blank" rel="noopener noreferrer" data-rf-event={RF_EVENTS.partnerSiteOpened} data-rf-partner={partner.name}>Visit {partner.name}</a>
            </div>
          </article>
        ))}
        <p>We’re in {LOCATION}. Write to <a className="link" href={`mailto:${CONTACT_EMAIL}`} data-rf-event={RF_EVENTS.contactClicked} data-rf-location="company_details">{CONTACT_EMAIL}</a>.</p>
      </section>

      <CaseCall location="company_contact" />
      {[breadcrumbJsonLd("Company", "/company"), ...peopleJsonLd()].map((node, i) =>
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(node) }} />)}
    </>
  );
}
