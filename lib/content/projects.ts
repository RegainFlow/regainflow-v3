// Experience is kept separate from published client studies and from workshop
// examples. Never attach employer, customer or internal system names here.
export const projects = [
  {
    id: "engine", category: "Aircraft engines", title: "Trace a question through overhaul.",
    record: "A customer raises a concern during a shop visit. The repair history, inspection findings and test notes sit in different systems. A case can change hands several times between induction and the final test.",
    work: "Our engineers brought historical and incoming case records together, extracted the relevant fields and built a repeatable test against reviewed answers. The important check was whether a value still belonged to the right part.",
    check: "Try two parts with similar numbers. Can a reviewer see which row, drawing and revision the answer came from?",
    study: "aerospace-rag-evaluation",
  },
  {
    id: "payroll", category: "Workforce systems", title: "Catch payroll differences before a migration.",
    record: "HR, timekeeping and payroll can each have a valid record for the same employee and still disagree on the amount due. A total alone can hide two offsetting mistakes.",
    work: "A founder led the modernization of a payroll validation system. The team brought exports into a common format, ran repeatable checks and gave reviewers a way to investigate the differences.",
    check: "Compare one pay period at the employee and earning-code level. Keep both original values beside the rule that flagged them.",
  },
  {
    id: "engineering-search", category: "Space engineering", title: "Search by identifier or by symptom.",
    record: "An engineer who knows the document number and a colleague who remembers only the failure description need to find the same source.",
    work: "Our team’s prior work combined exact-term and semantic search, with a second pass to rank the results. The ingestion pipeline preserved context from technical documents.",
    check: "Write two searches for the same record. Use an exact part ID in one and a plain-language description in the other. Check the first useful result in each list.",
  },
  {
    id: "marketplace", category: "Marketplace operations", title: "A deployment is only one step toward opening day.",
    record: "A marketplace can be online while a seller still can’t tell whether the order went through, which inventory changed or where a package is going.",
    work: "We worked through production deployment, seller onboarding and the checks between inventory and shipping. We treated release readiness and the decision to open to customers as separate milestones.",
    check: "Walk a test order from a seller’s catalog to its shipping record. Cancel it and check that stock returns exactly once.",
  },
  {
    id: "storefront", category: "Apparel retail", title: "Let a shopper go straight to the piece.",
    record: "A clothing collection can have a story worth telling. A shopper on a phone may just want to pick a size and buy the shirt.",
    work: "We launched awebound’s storefront and worked with its founder on editing pages, automating repeat tasks and getting customers from a product to checkout.",
    check: "Use a phone and start from a shared product link. Can a new visitor identify the item, select a size and reach checkout without losing the selection?",
  },
  {
    id: "events", category: "Live events", title: "A live event has a hard deadline.",
    record: "When an exhibitor needs help during a live event, a response after the event ends has little value. The same team still has to ship product changes and close security findings.",
    work: "A founder supported a virtual events platform through live production issues, feature delivery, infrastructure changes and security remediation.",
    check: "Rehearse an attendee joining a booth before doors open. Decide who can roll back a release and who updates the event organizer.",
  },
  {
    id: "stories", category: "Digital publishing", title: "Turn scattered memories into a life story.",
    record: "Military records can tell you where someone served. A date and a station name rarely capture who was there or what the experience meant.",
    work: "A founder helped develop a personal storytelling product around places, people and memories. The starting point was a very personal task, reconstructing his own service history.",
    check: "Start with one place and a photograph. Ask what the person remembers first, then let the dates and details follow.",
  },
  {
    id: "energy", category: "Energy research", title: "Find a scanned page inside the agency network.",
    record: "Staff needed access to years of documents, including scans. Search had to run within the organization’s own computing environment.",
    work: "Our engineers worked on extracting the documents, indexing the text and running retrieval and model inference on infrastructure the organization controlled.",
    check: "Use one difficult scan. Check that a reader with access can open the supporting page and an unauthorized reader cannot retrieve its contents.",
    study: "government-energy-rag-platform",
  },
  {
    id: "orders", category: "Public safety", title: "Let the reader check the order.",
    record: "A deputy on shift needs to find the relevant section of a department order without reading an entire manual.",
    work: "In a field demonstration, six deputies asked 98 questions. The assistant paired answers with citations so the deputies could check the underlying orders.",
    check: "Pick a policy that changed recently. Does the answer point to the effective version and the specific section?",
    study: "policy-assistant-field-demonstration",
  },
];

export const scenarios = [
  { id:"estimates", category:"Custom printing", title:"Quote the same order at two stores.",
    prompt:"A buyer changes a shirt order from 24 to 48 and adds a second print location. Have two stores revise the quote. Compare the setup fee, quantity break, time spent rekeying and margin before deciding what to automate." },
  { id:"studio", category:"Tattoo studios", title:"Route an unassigned booking.",
    prompt:"An artist declines a request. Test whether the next artist receives the same design brief and whether the client gets a referral if nobody accepts." },
  { id:"denials", category:"Healthcare billing", title:"Find the missing authorization.",
    prompt:"Use a fictional denial. Compare the date of service with the authorization period. If the dates disagree, show the mismatch to the biller before a second submission." },
  { id:"rebates", category:"Distribution", title:"Follow a rebate through to cash.",
    prompt:"Choose one supplier program. Reconcile eligible invoice lines, returns and credit memos. Distinguish an identified claim from an approved claim and a credit that actually posted." },
];
