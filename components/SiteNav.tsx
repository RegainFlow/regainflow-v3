"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import Wordmark from "@/components/brand/Wordmark";
import Icon from "@/components/Icon";
import NavItemLink from "@/components/NavItemLink";
import { RF_EVENTS } from "@/lib/analytics/events";
import { CONTACT_PATH, GOV_SITE_URL, NAV } from "@/lib/site";

/** Four plain links on a wide screen. On a phone, four rows that open one at a time. */
export default function SiteNav() {
  const pathname = usePathname(), sheet = useRef<HTMLDialogElement>(null);
  useEffect(() => { sheet.current?.close(); }, [pathname]);
  const current = (href: string) => pathname === href ? "page" as const : pathname.startsWith(`${href}/`) ? "true" as const : undefined;
  const open = () => {
    sheet.current!.querySelectorAll("details").forEach(group => { group.open = false; });
    sheet.current!.showModal();
  };

  return (
    <>
      <nav aria-label="Main" className="header-nav">
        {NAV.map(group => <Link key={group.href} href={group.href} aria-current={current(group.href)}>{group.label}</Link>)}
      </nav>
      <Link href={CONTACT_PATH} className="header-ask" data-rf-event={RF_EVENTS.contactClicked} data-rf-location="header">Bring us a case</Link>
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
                <li><Link href={group.href}>{group.label === "Industries" ? "All industries" : "Overview"}</Link></li>
                {group.items.map(item => <li key={item.href}><NavItemLink item={item}>{item.label}</NavItemLink></li>)}
              </ul>
            </details>
          ))}
        </nav>
        <div className="menu-foot">
          <a href={GOV_SITE_URL} target="_blank" rel="noopener noreferrer" data-rf-event={RF_EVENTS.capabilityStatementOpened}>Government buyers<Icon name="external" /></a>
          <Link href={CONTACT_PATH} className="button" data-rf-event={RF_EVENTS.contactClicked} data-rf-location="menu">Bring us a case</Link>
        </div>
      </dialog>
    </>
  );
}
