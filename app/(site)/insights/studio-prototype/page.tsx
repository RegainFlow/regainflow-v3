import Link from "next/link";
import BookingExercise from "@/components/BookingExercise";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title:"A five-artist tattoo studio · Booking prototype",
  description:"Explore the booking prototype and proposed Instagram triage workflow for a tattoo studio. Try the artist matching simulation.",
  path:"/insights/studio-prototype",
});

export default function StudioPrototype() {
  return <>
    <header className="flow-wrap rf-spread">
      <div><Link href="/insights" className="flow-kicker">Design study · Prototype</Link>
        <h1>More time in the chair<span>.</span></h1></div>
      <p className="flow-deck">Five tattoo artists share an inbox full of ideas, reference photos and booking questions. We designed a studio website and a routing plan. The booking, messaging, deposit and wallet integrations have yet to be built.</p>
    </header>
    <section className="flow-wrap rf-brief rf-split">
      <h2>From portfolio to brief.</h2>
      <div>
        <p className="flow-copy">The gallery prototype lets visitors filter work by artist, view profiles and explore virtual consultations or travel bookings. The five-step request begins with an artist or “Match me,” then collects an idea and reference photos, a preferred time and contact details before review.</p>
        <p className="flow-copy">A proposed wallet pass, the Archive Card, shows sample rewards at five and ten sessions. The mockup illustrates the offer without issuing a pass or recording visits.</p>
      </div>
    </section>
    <BookingExercise />
    <section className="flow-wrap rf-brief rf-split">
      <h2>What stays with a person?</h2>
      <div><p className="flow-copy">The plan separates ready requests, incomplete ideas, sensitive messages and spam. An artist handles sensitive messages. Automated replies would use studio-approved templates and stop after at most three follow-ups in a week.</p>
        <p className="flow-copy">Before launch, test a declined match, a late reply and a sensitive message. Each should have one clear owner. Measure how long a client waits for a useful reply and how many messages artists still handle between sessions.</p>
        <Link href="/assessment" className="flow-link">Review your intake process</Link>
      </div>
    </section>
  </>;
}
