import type { CaseStudy } from "./content/case-studies";

// Open a draft in the reader's mail client. No recipient, tracking or automatic send.
const notes = new Map([
  ["aerospace-rag-evaluation", [
    "Finding a measurement in an aircraft inspection report",
    "The useful part of this case is how the engineers checked whether a measurement still belonged to the right part after extraction. Could we run that test on a few of our own reports?",
  ]],
  ["policy-assistant-field-demonstration", [
    "A field test of policy search",
    "Six deputies asked 98 questions during this field test. Each answer linked back to the relevant order. Which questions would we want staff to try first?",
  ]],
  ["government-energy-rag-platform", [
    "Searching scanned records on an agency network",
    "This team made scanned documents searchable while keeping the model inside its existing environment. I thought the section on document access was relevant to our records work.",
  ]],
]);

export function studyEmail(study: Pick<CaseStudy, "slug" | "title" | "summary">, url: string) {
  const [subject, intro] = notes.get(study.slug) ?? [study.title, study.summary];
  const cleanSubject = subject.replace(/[\r\n]+/g, " ").slice(0, 150);
  const body = [intro.slice(0, 600), url].join("\r\n\r\n");
  return `mailto:?subject=${encodeURIComponent(cleanSubject)}&body=${encodeURIComponent(body)}`;
}
