import CaseCall from "@/components/CaseCall";
import SectorIndex from "@/components/home/SectorIndex";
import { RF_EVENTS } from "@/lib/analytics/events";
import { breadcrumbJsonLd, pageMetadata, serializeJsonLd } from "@/lib/seo";
import { GOV_SITE_URL } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Manufacturing industries we serve",
  description: "Medical devices, aircraft engines, gas turbines, defense systems, semiconductor tools, heavy equipment and industrial machinery: the record each one has to find.",
  path: "/industries",
});

export default function IndustriesPage() {
  return (
    <>
      <header className="wrap page-head">
        <h1 className="site-h1">Manufacturing, and the records it leaves</h1>
        <p>We work with companies whose products stay in service for years. Each sector keeps different paperwork and gets asked a different question about it.</p>
      </header>
      <SectorIndex surface="industries_hub" />
      <section className="wrap page-note">
        <h2>Make something else?</h2>
        <p>If you can still be asked about a product years after you shipped it, the problem is probably familiar. Tell us what you build. Contracting officers will find our codes and past performance on the <a className="link" href={GOV_SITE_URL} data-rf-event={RF_EVENTS.capabilityStatementOpened} data-rf-location="industries_hub">government site</a>.</p>
      </section>
      <CaseCall location="industries_hub" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd("Industries", "/industries")) }} />
    </>
  );
}
