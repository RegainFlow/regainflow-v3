import type { Metadata } from "next";

import ContactForm from "@/components/ContactForm";
import PageHeader from "@/components/PageHeader";
import { RF_EVENTS } from "@/lib/analytics/events";
import { breadcrumbJsonLd, pageMetadata, serializeJsonLd } from "@/lib/seo";
import {
  FREE_ASSESSMENT_HREF,
  CONTACT_EMAIL,
  CONTACT_HREF,
  LOCATION,
} from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Tell us about a case",
  description:
    "Tell RegainFlow about a case that sent someone back into the old records. We usually reply within one business day, or book a free 30-minute call.",
  path: "/contact",
});

/**
 * The form is for a visitor who isn't ready to book. Statically rendered: the
 * Server Action behind it posts to this same route.
 */
export default function ContactPage() {
  return (
    <>
      <PageHeader title="Tell us about one case" lead="What did someone have to find, where did they look, and who was waiting? Leave out customer names, controlled data and files." />
      <div className="contact-bench">
        <div className="contact-sheet"><ContactForm source="/contact" /></div>
        <div className="contact-other">
          <h2>Or talk to a founder</h2>
          <p>Thirty minutes, free. Describe the case and we’ll tell you whether we think it’s worth fixing. You don’t need slides.</p>
          <p><a className="button" href={FREE_ASSESSMENT_HREF} data-rf-event={RF_EVENTS.bookingClicked} data-rf-location="contact_page">Book a call</a></p>
          <dl>
            <div><dt>Email</dt><dd><a className="link" href={CONTACT_HREF} data-rf-event={RF_EVENTS.contactClicked} data-rf-location="contact_page">{CONTACT_EMAIL}</a></dd></div>
            <div><dt>Location</dt><dd>{LOCATION}</dd></div>
          </dl>
        </div>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(breadcrumbJsonLd("Contact", "/contact")),
        }}
      />
    </>
  );
}
