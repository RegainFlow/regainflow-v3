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

export function studyArt(slug: string) {
  return Object.hasOwn(art,slug) ? art[slug] : undefined;
}
