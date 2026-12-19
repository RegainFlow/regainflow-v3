import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { Assessment } from "@/components/home/Sections";
import Viewer from "@/components/industry/Viewer";

export const metadata = pageMetadata({
  title:"awebound · An apparel store the founder can run",
  description:"How RegainFlow helped Richard Sotolongo launch awebound, work with a print-on-demand partner and learn to update the storefront himself.",
  path:"/insights/case-studies/awebound",
});

export default function StoreCase() {
  return <>
    <header className="flow-wrap rf-entry">
      <div>
        <Link className="flow-kicker" href="/insights/case-studies">Launch · awebound</Link>
        <h1>A store Richard can run himself<span>.</span></h1>
        <p className="flow-copy">On October 20, Richard Sotolongo launched awebound. Getting the apparel store online was one job. The other was making sure he could change it without waiting on a developer.</p>
        <a className="flow-link mt-6" href="https://awebound.store/">Visit awebound.store</a>
      </div>
      <Viewer kind="store" label="Retail · storefront illustration"/>
    </header>
    <section className="flow-wrap rf-brief rf-split">
      <h2>What happens after a sale?</h2>
      <div><p className="flow-copy">We built awebound’s online store around a simple path from collection to product to checkout. A print-on-demand partner handles the merchandise and shipping. Richard can focus on the collection and the people buying it.</p></div>
    </section>
    <section className="flow-wrap rf-brief rf-split">
      <h2>The handoff happened at the keyboard.</h2>
      <div><p className="flow-copy">We sat with Richard and walked through front-end changes. He learned how to update the site, build Claude skills for repeatable tasks, automate workflows and run agents.</p>
        <p className="flow-copy">We also worked through a question every new store faces. Who is the first customer you want to reach, and what would make them choose this piece? That shaped the conversation about marketing and sales.</p>
      </div>
    </section>
    <aside className="flow-wrap rf-brief rf-split">
      <h2>Try this before your own launch.</h2>
      <ol><li>Have the owner change a product page without the developer taking over.</li><li>Follow an order to the fulfillment partner and establish who answers a delivery question.</li><li>Give the owner a way to undo the change. Test it together.</li></ol>
    </aside>
    <Assessment/>
  </>;
}
