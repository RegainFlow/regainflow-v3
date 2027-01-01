import Link from "next/link";

import Wordmark from "@/components/brand/Wordmark";
import SiteNav from "@/components/SiteNav";

export default function SiteHeader() {
  return (
    <header className="site-header">
      <Link href="/" aria-label="RegainFlow home"><Wordmark /></Link>
      <SiteNav />
    </header>
  );
}
