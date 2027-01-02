"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import Wordmark from "@/components/brand/Wordmark";
import Icon from "@/components/Icon";
import NavItemLink from "@/components/NavItemLink";
import { RF_EVENTS } from "@/lib/analytics/events";
import { ASSESSMENT_PATH, CONTACT_PATH, GOV_SITE_URL, NAV, type NavGroup } from "@/lib/site";

const overview = (group: NavGroup) => group.label === "Industries" ? "All industries" : "Overview";

/** The free assessment, the same in every menu. */
function Offer({ location }: { location: string }) {
  return (
    <Link href={ASSESSMENT_PATH} className="nav-offer" data-rf-event={RF_EVENTS.secondaryClicked} data-rf-location={location} data-rf-target="assessment">
      <b>$0</b><strong>Free assessment</strong><span>One real case, a 30-minute call and a written recommendation you keep.</span><em>See what you get<Icon name="nextStep" /></em>
    </Link>
  );
}

/**
 * On a wide screen, four links that each open a panel of their pages. A mouse opens a panel
 * by resting on the link, a finger by tapping it, a keyboard with the arrow button beside it.
 * On a phone, four rows that open one at a time.
 */
export default function SiteNav() {
  const pathname = usePathname(), sheet = useRef<HTMLDialogElement>(null), bar = useRef<HTMLElement>(null), timer = useRef(0);
  const [shown, show] = useState(-1), [path, setPath] = useState(pathname);
  if (path !== pathname) { setPath(pathname); show(-1); }
  const later = (i: number, wait: number) => { clearTimeout(timer.current); timer.current = window.setTimeout(() => show(i), wait); };
  const close = () => { clearTimeout(timer.current); show(-1); };
  useEffect(() => { sheet.current?.close(); }, [pathname]);
  useEffect(() => {
    if (shown < 0) return;
    const key = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (bar.current?.contains(document.activeElement)) bar.current.querySelectorAll<HTMLElement>(".nav-arrow")[shown]?.focus();
      close();
    };
    const away = (event: PointerEvent) => { if (!bar.current?.contains(event.target as Node)) close(); };
    addEventListener("keydown", key); addEventListener("pointerdown", away); addEventListener("scroll", close, { passive: true });
    return () => { removeEventListener("keydown", key); removeEventListener("pointerdown", away); removeEventListener("scroll", close); };
  }, [shown]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const current = (href: string) => pathname === href ? "page" as const : pathname.startsWith(`${href}/`) ? "true" as const : undefined;
  const open = () => {
    sheet.current!.querySelectorAll("details").forEach(group => { group.open = false; });
    sheet.current!.showModal();
  };

  return (
    <>
      <nav aria-label="Main" className="header-nav" ref={bar}
        onPointerLeave={event => { if (event.pointerType === "mouse") later(-1, 220); }}
        onBlur={event => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) close(); }}>
        {NAV.map((group, i) => (
          <div key={group.href} data-open={shown === i}>
            <Link href={group.href} aria-current={current(group.href)}
              onPointerEnter={event => { if (event.pointerType === "mouse") later(i, shown < 0 ? 90 : 50); }}
              onClick={event => {
                // The first tap opens the panel, the second follows the link.
                if ((event.nativeEvent as PointerEvent).pointerType === "touch" && shown !== i) { event.preventDefault(); show(i); } else close();
              }}>{group.label}</Link>
            <button type="button" className="nav-arrow" aria-expanded={shown === i} aria-controls={`panel-${i}`} aria-label={`${group.label} pages`}
              onPointerEnter={event => { if (event.pointerType === "mouse") later(i, shown < 0 ? 90 : 50); }}
              onClick={event => { clearTimeout(timer.current); show(event.detail === 0 && shown === i ? -1 : i); }}><Icon name="expand" /></button>
            <div className="nav-panel" id={`panel-${i}`} hidden={shown !== i} onPointerEnter={() => clearTimeout(timer.current)}
              onClick={event => { if ((event.target as Element).closest("a")) close(); }}>
              <ul data-kind={group.items.some(item => item.picture) ? "pictures" : "lines"}>
                {group.items.map(item => (
                  <li key={item.href}><NavItemLink item={item}>
                    {item.picture && shown === i ? <Image src={item.picture} alt="" width={240} height={150} sizes="240px" /> : null}
                    <strong>{item.label}</strong><span>{item.hint}</span>
                  </NavItemLink></li>
                ))}
                <li className="nav-all"><Link href={group.href}><strong>{overview(group)}<Icon name="nextStep" /></strong></Link></li>
              </ul>
              <Offer location="menu_panel" />
            </div>
          </div>
        ))}
      </nav>
      <Link href={ASSESSMENT_PATH} className="header-ask" data-rf-event={RF_EVENTS.secondaryClicked} data-rf-location="header" data-rf-target="assessment">Free assessment</Link>
      <button type="button" className="header-menu" aria-haspopup="dialog" aria-label="Open menu" onClick={open}><i /></button>
      <dialog ref={sheet} className="menu-sheet" aria-label="Menu"
        onClick={event => { if ((event.target as Element).closest("a")) sheet.current?.close(); }}>
        <Link href="/" className="menu-home" aria-label="RegainFlow home"><Wordmark /></Link>
        <button type="button" className="header-menu" aria-label="Close menu" onClick={() => sheet.current?.close()}><i /></button>
        <nav aria-label="Menu">
          {NAV.map(group => (
            <details key={group.href} name="menu">
              <summary data-current={current(group.href) ? "" : undefined}>{group.label}<Icon name="expand" /></summary>
              <ul>
                <li><Link href={group.href}>{overview(group)}</Link></li>
                {group.items.map(item => <li key={item.href}><NavItemLink item={item}>{item.label}</NavItemLink></li>)}
              </ul>
            </details>
          ))}
        </nav>
        <div className="menu-foot">
          <a href={GOV_SITE_URL} target="_blank" rel="noopener noreferrer" data-rf-event={RF_EVENTS.capabilityStatementOpened}>Government buyers<Icon name="external" /></a>
          <Link href={CONTACT_PATH} data-rf-event={RF_EVENTS.contactClicked} data-rf-location="menu">Write to us</Link>
          <Offer location="menu" />
        </div>
      </dialog>
    </>
  );
}
