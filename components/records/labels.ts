import type { SceneName } from "./cloud";

/** What a visitor reads when they stop on a sheet. All fictional. */
const papers: Partial<Record<SceneName, [string, string][]>> = {
  turbofan: [
    ["Shop visit 3, induction sheet", "Received with borescope findings on stage 2. Customer reports rising oil use."],
    ["Repair decision 2011-347", "Blend permitted on the outer edge. Effective S/N 0300 through 0620, drawing revision C."],
    ["Borescope log, page 12", "Light scoring at 4 o’clock. Within limits. Recheck at next visit."],
    ["Test cell run 88", "First run rejected for vibration. Rebalanced. Second run accepted."],
    ["Drawing change notice 1164", "Edge radius revised from C to D. Earlier blends need engineering review."],
    ["Service note, line station", "Operator replaced the seal twice in nine months. No root cause recorded."],
  ],
  scanner: [
    ["Complaint file 2209", "Table drift reported during positioning. Lot number not supplied by the site."],
    ["Device history record, page 31", "Final inspection passed on the second attempt. First result kept on sheet B."],
    ["Service report 7741", "Bearing replaced. Technician suspects the same supplier lot as two earlier calls."],
    ["Incoming inspection, bearings", "Lot accepted under deviation 58. Expires after 200 units."],
  ],
  rotor: [
    ["Outage report, unit 4", "Two blades replaced from stores. Serial numbers written in the margin."],
    ["Coating record, batch 19", "Thickness low on six blades. Accepted by engineering for one interval."],
    ["Balance sheet", "Residual unbalance within limits after the third correction."],
  ],
  optics: [
    ["Alignment record, tool 7", "Stage offset re-zeroed after the move. Previous offset not recorded."],
    ["Field service log", "Same lens mount adjusted at three customer sites since March."],
    ["Build traveler, page 9", "Torque step signed twice by different operators."],
  ],
  helicopter: [
    ["Component history card", "Gearbox transferred from another airframe. Hours carried over by hand."],
    ["Depot repair order", "Corrosion treated under the 2008 procedure. Procedure since replaced."],
    ["Configuration record", "Two sources list different part numbers for the same position."],
  ],
  excavator: [
    ["Warranty claim 5530", "Boom weld cracked at 3,100 hours. Dealer photos attached."],
    ["Weld inspection, station 6", "Undercut noted and repaired before paint."],
    ["Engineering change 882", "Gusset added from unit 1,450. Earlier units unchanged."],
  ],
  robot: [
    ["Commissioning sheet", "Axis 3 backlash at the high end of tolerance. Accepted by customer."],
    ["Spare parts order", "Third reducer for the same cell in two years."],
    ["Controller change log", "Speed limit raised on site. No approval on file."],
  ],
};
export function recordLabel(name: SceneName, index: number) {
  const list = papers[name] ?? papers.turbofan!;
  const [title, body] = list[index % list.length];
  return { title, body };
}
