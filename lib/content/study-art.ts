/** Generated editorial illustrations. New publications keep their CMS art. */
const art: Record<string, {image:string; imageAlt:string}> = {
  "policy-assistant-field-demonstration": {
    image: "/studies/policy.webp", imageAlt: "Mobile radio inside a patrol vehicle at dusk",
  },
  "aerospace-rag-evaluation": {
    image: "/studies/blade.webp", imageAlt: "Compressor blades on an engine module in an overhaul shop",
  },
  "government-energy-rag-platform": {
    image: "/studies/grid.webp", imageAlt: "Transmission lines seen between server racks",
  },
  "market-intelligence-platform": {
    image: "/studies/market.webp", imageAlt: "Market research laid out in a city office at dusk",
  },
  "product-catalog-golden-record": {
    image: "/studies/catalog.webp", imageAlt: "Warehouse operator scanning a product label",
  },
  "ai-engineering-enablement": {
    image: "/studies/workshop.webp", imageAlt: "A team taking part in a hands-on workshop",
  },
};

// Replacing a legacy Storage hero in the CMS must take effect immediately.
const originals: Record<string,string> = {
  "policy-assistant-field-demonstration": "4f761c03030f7db8.webp",
  "aerospace-rag-evaluation": "0bbef0fdf089e85b.webp",
  "government-energy-rag-platform": "36e8c9d05b1110ad.webp",
  "market-intelligence-platform": "3d217a6869ba29ae.webp",
  "product-catalog-golden-record": "225e339eacaf22a6.webp",
  "ai-engineering-enablement": "661a4fff435a7f56.webp",
};

export function studyArt(slug: string, source?:string|null) {
  if (source && !source.split("?")[0].endsWith("/"+originals[slug])) return undefined;
  return Object.hasOwn(art,slug) ? art[slug] : undefined;
}
