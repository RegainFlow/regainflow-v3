import { SECTORS } from "./sectors";

/** Starting figures for the estimate. Illustrative; no client or benchmark data. */
const reviews: Record<string, { unit: string; inputs: [number, number, number, number]; test: string }> = {
  "medical-devices": { unit: "complaint investigations", inputs: [60, 95, 62, 30], test: "Pull ten closed complaints. Ask a reviewer to find the lot, its first inspection result and any earlier complaint with the same symptom. Time each one." },
  "aerospace-engines": { unit: "repair questions", inputs: [80, 45, 68, 30], test: "Take ten findings that needed an engineering decision. Ask someone who didn’t work them to find the decision and say which serial numbers it covers." },
  "gas-turbines": { unit: "unit history requests", inputs: [25, 180, 70, 30], test: "Pick one unit and ask for the last three findings on a single stage. Count the systems opened and the people called." },
  "defense-aerospace": { unit: "configuration checks", inputs: [45, 75, 65, 25], test: "Choose five units. Compare the configuration on file with the latest repair order and time how long each mismatch takes to settle. Use only records you’re cleared to handle." },
  "semiconductor-equipment": { unit: "service cases", inputs: [110, 40, 72, 30], test: "Take ten alarms that took more than one visit. Ask a second engineer to find an earlier case with the same symptom, and check whether the fix would have worked." },
  "heavy-equipment": { unit: "warranty claims", inputs: [260, 22, 55, 25], test: "Give two people the same twenty claims and ask each to group them by cause. Compare the groups, then the time it took." },
  "industrial-machinery": { unit: "support calls", inputs: [150, 30, 58, 25], test: "For ten recent calls, time how long it took to find the machine’s commissioning settings. Note the calls where nobody found them." },
};

export const workflows = SECTORS.map(sector => ({ ...reviews[sector.slug], sector }));
