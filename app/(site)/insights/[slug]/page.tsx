import { notFound, permanentRedirect } from "next/navigation";

// Leave known bookmarks useful without turning every typo into a valid URL.
const guides = new Map([
  ["aerospace-rag-evaluation", "/insights#lab"],
  ["policy-assistant-field-demonstration", "/work#orders"],
  ["government-energy-rag-platform", "/work#energy"],
]);

export default async function LegacyInsight({params}:{params:Promise<{slug:string}>}) {
  const target=guides.get((await params).slug);
  if(target) permanentRedirect(target);
  notFound();
}
