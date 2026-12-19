import type { Metadata } from "next";
import Link from "next/link";
import CapabilityLayers from "@/components/CapabilityLayers";
import EngagementPath from "@/components/EngagementPath";
import FreeAssessment from "@/components/FreeAssessment";
import RegainFlowSystem from "@/components/RegainFlowSystem";
import { breadcrumbJsonLd, pageMetadata, serializeJsonLd } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Engineering services for operational workflows",
  description: "Follow one inspection case from a delayed repair to a working fix. See how we connect data, test software and put your team in control.",
  path: "/services",
});

export default function ServicesPage() {
  return (
    <div className="rf-services">
      <header className="flow-wrap rf-spread">
        <div>
          <p className="flow-kicker">Services</p>
          <h1>One case.<br/>Start to finish<span>.</span></h1>
        </div>
        <div>
          <p className="flow-deck">The same engineers who trace a delay with your staff build the fix and measure the result. Follow a sample rotor inspection through our four stages.</p>
          <Link href="/assessment" className="flow-link">Estimate the cost of a delay</Link>
        </div>
      </header>
      <RegainFlowSystem />
      <aside className="flow-wrap rf-crosslinks">
        <Link href="/insights/aerospace-rag-evaluation" className="flow-link">Read the aerospace case study</Link>
        <Link href="/work" className="flow-link">Explore other projects</Link>
      </aside>
      <EngagementPath />
      <CapabilityLayers />
      <FreeAssessment />
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: serializeJsonLd(breadcrumbJsonLd("Services", "/services")),
      }} />
    </div>
  );
}
