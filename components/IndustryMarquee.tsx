import { Activity, Factory, Fan, Pause, Play, Store } from "lucide-react";
import Link from "next/link";
import { RF_EVENTS } from "@/lib/analytics/events";
import { marketList } from "@/lib/content/markets";

const icons: Record<string, typeof Fan> = { manufacturing: Fan, healthcare: Activity, franchises: Store };

export default function IndustryMarquee() {
  return (
    <nav className="rf-marquee" aria-label="Industries we serve">
      <div className="flow-wrap">
        <Link href="/industries" className="rf-marquee-label">Industries we serve</Link>
        <div className="rf-marquee-viewport">
          {[false, true].map(copy => (
            <ul className="rf-marquee-track" aria-hidden={copy} key={String(copy)}>
              {marketList.map(({ slug, name }) => {
                const Icon = icons[slug] ?? Factory;
                return (
                  <li key={slug}>
                    <Link href={`/industries/${slug}`} className="rf-marquee-link"
                      prefetch={false} tabIndex={copy ? -1 : undefined}
                      data-rf-event={RF_EVENTS.industryOpened} data-rf-industry={slug}
                      data-rf-surface="home_marquee">
                      <Icon aria-hidden strokeWidth={1.5} />{name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          ))}
        </div>
        <label className="rf-marquee-toggle">
          <input type="checkbox" className="sr-only" aria-label="Pause industry scrolling" />
          <Pause size={15} aria-hidden />
          <Play size={15} aria-hidden />
        </label>
      </div>
    </nav>
  );
}
