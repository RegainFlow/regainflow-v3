import type { Metadata } from "next";

import Hero from "@/components/Hero";
import { Assessment, IndustryIndex, Approach } from "@/components/home/Sections";
import ProofStrip from "@/components/ProofStrip";

// Featured work is published through Supabase. Recover after a cold read.
export const revalidate = 60;
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <Hero />
      <div id="work">
        <ProofStrip />
        <IndustryIndex />
      </div>
      <Approach />
      <Assessment />
    </>
  );
}
