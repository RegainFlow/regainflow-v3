/**
 * The fictional register behind the homepage walkthrough: 300 lots, 282 with
 * usable records. Counts here are the counts on the page.
 */
export type LotStatus = "clear" | "match" | "retest" | "missing" | "conflict";
export const STATUS: Record<LotStatus, number> = { clear: 0, match: 1, retest: 2, missing: 3, conflict: 3 };

const place: Partial<Record<number, LotStatus>> = {
  // A run of bad lots around one tooling change, and a few strays.
  4: "retest", 86: "match", 112: "match", 113: "retest", 114: "match", 137: "match", 138: "retest", 139: "match",
  140: "retest", 163: "match", 164: "match", 165: "retest", 201: "match", 247: "match",
  // Conflicting identifiers.
  36: "conflict", 92: "conflict", 155: "conflict", 190: "conflict", 222: "conflict", 281: "conflict",
  // Pages nobody could find. Most of one box.
  19: "missing", 58: "missing", 59: "missing", 60: "missing", 61: "missing", 83: "missing", 84: "missing", 85: "missing",
  128: "missing", 176: "missing", 259: "missing", 292: "missing",
};
const named: Record<number, string> = { 4: "A104", 36: "B061", 69: "C219" };

export interface Lot { id: string; status: LotStatus; note: string }
export const LOTS: Lot[] = Array.from({ length: 300 }, (_, i) => {
  const status = place[i] ?? "clear";
  const id = named[i] ?? "ABCDEFGHJKLM"[Math.floor(i / 25)] + String(100 + (i * 37) % 797).padStart(3, "0");
  const sheet = "ABCD"[i % 4], page = 2 + (i * 7) % 11, log = 31 + i % 19, row = 2 + (i * 5) % 23;
  const note = {
    clear: `Inspection sheet ${sheet}, page ${page}. All pages present, no finding recorded.`,
    match: `Inspection sheet ${sheet}, page ${page} records the finding.`,
    retest: i === 4 ? "Inspection sheet B, page 4 records a failure. Log 41, row 9 records a passing retest. Both stay on file."
      : `Inspection sheet ${sheet}, page ${page} records a failure. Log ${log}, row ${row} records a passing retest.`,
    missing: "No inspection pages found for this lot. Listed as unverified.",
    conflict: i === 36 ? "The scan says B061. The packing record says B016. Held for the record owner."
      : "Two records disagree on the lot number. Held for the record owner.",
  }[status];
  return { id, status, note };
});
export const tally = (...kinds: LotStatus[]) => LOTS.filter(lot => kinds.includes(lot.status)).length;
