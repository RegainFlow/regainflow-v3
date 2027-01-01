/** Checks a reader can run on their own records. All examples are illustrative. */
export const projects = [
  {
    id: "engine", title: "Two parts with nearly the same number", category: "Aircraft engines",
    record: "A customer asks about an inspection from an earlier shop visit. The repair history, the findings and the test notes sit in different systems, and a part with one digit swapped is on the next row.",
    check: "Ask someone to find the reading for one of the two parts. Can they show you the row, the drawing and the revision it came from?",
  },
  {
    id: "retest", title: "Failures hidden by a retest", category: "Inspection records",
    record: "A unit fails its first inspection, gets reworked and passes. The final report says it passed, which is true. Anyone searching the final reports for that defect won’t find it.",
    check: "Pick a defect you know was reworked last year. Search for it in the final results, then in the first results. Count the difference.",
  },
  {
    id: "engineering-search", title: "The part number, or the symptom", category: "Engineering search",
    record: "One engineer knows the document number. Another only remembers what the failure looked like. Both need the same page.",
    check: "Write two searches for one record: the exact part number in the first, a plain description in the second. See how far down each list the right page is.",
  },
  {
    id: "cut-in", title: "The change that starts at unit 1,450", category: "Engineering changes",
    record: "An engineering change says it applies from a serial number onward. In practice a few units get built out of order, and some of the earlier ones get the new part during a repair.",
    check: "Take one change and check five units on each side of the cut-in. Does what was built match what the change says?",
  },
  {
    id: "energy", title: "The scan nobody can search", category: "Scanned records",
    record: "The maintenance date you need is in a scanned log. It was filed by year, and the handwriting is somebody’s who left.",
    check: "Choose your worst scan. Can a search find the entry and open the page? Then try it from an account that shouldn’t have access.",
  },
];
