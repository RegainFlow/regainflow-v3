import type { ReactNode } from "react";

/** The opening block on pages that have no machine or form of their own. */
export default function PageHeader({ title, lead, meta }: { title: string; lead: string; meta?: ReactNode }) {
  return (
    <header className="wrap page-head">
      <h1 className="site-h1">{title}</h1>
      <div><p>{lead}</p>{meta}</div>
    </header>
  );
}
