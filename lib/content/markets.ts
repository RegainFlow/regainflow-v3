/** Shared by navigation, the homepage and the industry pages. Keep specialty
 * URLs separate so old bookmarks and published case-study tags still work. */
export const markets = {
  manufacturing: {
    slug: "manufacturing",
    name: "Manufacturing",
    hint: "Aerospace, gas turbines and industrial equipment",
  },
  healthcare: {
    slug: "healthcare",
    name: "Healthcare",
    hint: "Claim denials, referrals and authorizations",
  },
  franchises: {
    slug: "franchises",
    name: "Franchises",
    hint: "Custom quotes, store support and standards",
  },
  distribution: {
    slug: "distribution",
    name: "Distribution",
    hint: "Supplier rebates, inventory and fulfillment",
  },
  agencies: {
    slug: "federal-state-local",
    name: "Public agencies",
    hint: "Public safety, permits and records",
  },
  energy: {
    slug: "infrastructure-utilities",
    name: "Energy & natural resources",
    hint: "Power generation, natural gas and utilities",
  },
} as const;

export type MarketSlug = (typeof markets)[keyof typeof markets]["slug"];

// Change the public lineup here. Keep the full catalog for existing publication tags.
export const marketList = [markets.manufacturing, markets.healthcare, markets.franchises];

export function isMarketVisible(slug: string) {
  return marketList.some(market => market.slug === slug);
}
