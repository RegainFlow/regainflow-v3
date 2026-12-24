import type { ObjectKind } from "@/components/industry/models";

type Scene = { kind: ObjectKind; label: string; question:string; measure:string; example:string };

export const equipment: Record<string, Scene> = {
  manufacturing: {
    kind:"turbofan", label:"Turbofan · cutaway", question:"Which finding is holding up the repair?",
    measure:"Minutes to verify a finding, plus the share of answers an engineer corrects.", example:"engine",
  },
  healthcare: {
    kind:"scanner", label:"Imaging · scanner and table", question:"Why did the claim come back?",
    measure:"Time to resolve a denial and how often a claim needs a second submission.", example:"denials",
  },
  franchises: {
    kind:"store", label:"Retail · storefront", question:"Would two stores quote the same job the same way?",
    measure:"Time to send a quote and margin on comparable orders at each location.", example:"estimates",
  },
  distribution: {
    kind:"conveyor", label:"Fulfillment · scan station", question:"Which shipments earned a rebate?",
    measure:"Hours spent matching invoices and credits received, tracked separately from amounts claimed.", example:"rebates",
  },
  "federal-state-local": {
    kind:"radio", label:"Field operations · two-way radio", question:"Can staff check the current order in the field?",
    measure:"Time to find the source and the share of answers staff can verify against the current order.", example:"orders",
  },
  "infrastructure-utilities": {
    kind:"wind", label:"Power generation · turbine array", question:"What happened on the last outage?",
    measure:"Time to collect a unit’s maintenance history and the number of missing records at review.", example:"energy",
  },
  "defense-aerospace": {
    kind:"turbofan", label:"Aircraft engine · cutaway", question:"Can engineering trace this measurement?",
    measure:"Time to locate the exact row and revision behind a part decision.", example:"engine",
  },
  "public-safety": {
    kind:"radio", label:"Public safety · field radio", question:"Which policy applies on this shift?",
    measure:"How often the response cites the right policy section and how quickly an officer can check it.", example:"orders",
  },
};
