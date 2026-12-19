import type { Metadata } from "next";

import Hero from "@/components/Hero";
import { Assessment, IndustryIndex, Approach } from "@/components/home/Sections";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <Hero />
      <div id="work">
        <IndustryIndex />
      </div>
      <Approach />
      <Assessment />
    </>
  );
}
