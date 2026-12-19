/** Original technical illustrations for the published stories. Leave other
 * studies' editorial art intact. These are illustrations, never client records. */
const art: Record<string, { image: string; imageAlt: string }> = {
  "aerospace-rag-evaluation": {
    image: "/flow/rotor.svg",
    imageAlt: "A single blade highlighted in a turbine fan assembly",
  },
  "policy-assistant-field-demonstration": {
    image: "/flow/orders.svg",
    imageAlt: "A paragraph highlighted in a stack of general orders",
  },
  "government-energy-rag-platform": {
    image: "/flow/network.svg",
    imageAlt: "Transmission lines connecting electricity pylons",
  },
};

export function studyArt(slug: string) {
  return Object.prototype.hasOwnProperty.call(art, slug) ? art[slug] : undefined;
}
