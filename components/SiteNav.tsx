"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import NavItemLink from "@/components/NavItemLink";
import { RF_EVENTS } from "@/lib/analytics/events";
import { CONTACT_PATH, NAV } from "@/lib/site";

/** Four plain links on a wide screen. On a phone, one sheet with everything on it. */
export default function SiteNav() {
  const pathname = usePathname(), sheet = useRef<HTMLDialogElement>(null);
  useEffect(() => { sheet.current?.close(); }, [pathname]);
  const current = (href: string) => pathname === href ? "page" as const : pathname.startsWith(`${href}/`) ? "true" as const : undefined;
  const ask = (location: string) => (
    <Link href={CONTACT_PATH} className="header-ask" data-rf-event={RF_EVENTS.contactClicked} data-rf-location={location}>Bring us a case</Link>
  );

  return (
    <>
      <nav aria-label="Main" className="header-nav">
        {NAV.map(group => <Link key={group.href} href={group.href} aria-current={current(group.href)}>{group.label}</Link>)}
      </nav>
      {ask("header")}
      <button type="button" className="header-menu" aria-haspopup="dialog" onClick={() => sheet.current?.showModal()}>Menu</button>
      <dialog ref={sheet} className="menu-sheet" aria-label="Menu"
        onClick={event => { if ((event.target as Element).closest("a")) sheet.current?.close(); }}>
        <button type="button" className="header-menu" onClick={() => sheet.current?.close()}>Close</button>
        {NAV.map(group => (
          <section key={group.href}>
            <Link href={group.href}>{group.label}</Link>
            <ul>{group.items.map(item => <li key={item.href}><NavItemLink item={item}>{item.label}</NavItemLink></li>)}</ul>
          </section>
        ))}
        {ask("menu")}
      </dialog>
    </>
  );
}
