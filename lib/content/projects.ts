import { isMarketVisible, markets } from "./markets";

// These exercises use illustrative records only.
const guides = [
  {
    id: "engine", category: "Aircraft engines", title: "Trace a question through overhaul.",
    record: "A customer raises a concern during a shop visit. The repair history, inspection findings and test notes sit in different systems. A case can change hands several times between induction and the final test.",
    check: "Try two parts with similar numbers. Can a reviewer see which row, drawing and revision the answer came from?",
  },
  {
    id: "payroll", category: "Workforce systems", title: "Catch payroll differences before a migration.",
    record: "HR, timekeeping and payroll can each have a valid record for the same employee and still disagree on the amount due. A total alone can hide two offsetting mistakes.",
    check: "Compare one pay period at the employee and earning-code level. Keep both original values beside the rule that flagged them.",
  },
  {
    id: "engineering-search", category: "Space engineering", title: "Search by identifier or by symptom.",
    record: "An engineer who knows the document number and a colleague who remembers only the failure description need to find the same source.",
    check: "Write two searches for the same record. Use an exact part ID in one and a plain-language description in the other. Check the first useful result in each list.",
  },
  {
    id: "marketplace", category: "Marketplace operations", title: "A deployment is only one step toward opening day.",
    record: "A marketplace can be online while a seller still can’t tell whether the order went through, which inventory changed or where a package is going.",
    check: "Walk a test order from a seller’s catalog to its shipping record. Cancel it and check that stock returns exactly once.",
  },
  {
    id: "storefront", category: "Apparel retail", title: "Let a shopper go straight to the piece.",
    record: "A clothing collection can have a story worth telling. A shopper on a phone may just want to pick a size and buy the shirt.",
    check: "Use a phone and start from a shared product link. Can a new visitor identify the item, select a size and reach checkout without losing the selection?",
  },
  {
    id: "events", category: "Live events", title: "A live event has a hard deadline.",
    record: "When an exhibitor needs help during a live event, a response after the event ends has little value. The same team still has to ship product changes and close security findings.",
    check: "Rehearse an attendee joining a booth before doors open. Decide who can roll back a release and who updates the event organizer.",
  },
  {
    id: "stories", category: "Digital publishing", title: "Turn scattered memories into a life story.",
    record: "Military records can tell you where someone served. A date and a station name rarely capture who was there or what the experience meant.",
    check: "Start with one place and a photograph. Ask what the person remembers first, then let the dates and details follow.",
  },
  {
    id: "energy", category: "Energy research", title: "Find a scanned page inside the agency network.",
    record: "A scanned log has the maintenance date you need. Can a search inside your network find the entry and keep its access rules intact?",
    check: "Use one difficult scan. Check that a reader with access can open the supporting page and an unauthorized reader cannot retrieve its contents.",
  },
  {
    id: "orders", category: "Public safety", title: "Let the reader check the order.",
    record: "A deputy on shift needs to find the relevant section of a department order without reading an entire manual.",
    check: "Pick a policy that changed recently. Does the answer point to the effective version and the specific section?",
  },
];

const exercises = [
  { id:"estimates", category:"Custom printing", title:"Quote the same order at two stores.",
    prompt:"A buyer changes a shirt order from 24 to 48 and adds a second print location. Have two stores revise the quote. Compare the setup fee, quantity break, time spent rekeying and margin before deciding what to automate." },
  { id:"studio", category:"Tattoo studios", title:"Route an unassigned booking.",
    prompt:"An artist declines a request. Test whether the next artist receives the same design brief and whether the client gets a referral if nobody accepts." },
  { id:"denials", category:"Healthcare billing", title:"Find the missing authorization.",
    prompt:"Use a fictional denial. Compare the date of service with the authorization period. If the dates disagree, show the mismatch to the biller before a second submission." },
  { id:"rebates", category:"Distribution", title:"Follow a rebate through to cash.",
    prompt:"Choose one supplier program. Reconcile eligible invoice lines, returns and credit memos. Distinguish an identified claim from an approved claim and a credit that actually posted." },
];

const guideMarkets: Record<string, string> = {
  energy: markets.energy.slug,
  orders: markets.agencies.slug,
  rebates: markets.distribution.slug,
};

function visible({ id }: { id: string }) {
  return !guideMarkets[id] || isMarketVisible(guideMarkets[id]);
}

export const projects = guides.filter(visible);
export const scenarios = exercises.filter(visible);
