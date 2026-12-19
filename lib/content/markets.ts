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
    hint: "Referrals, intake and authorizations",
  },
  franchises: {
    slug: "franchises",
    name: "Franchises",
    hint: "Location support and operating standards",
  },
  distribution: {
    slug: "distribution",
    name: "Distribution",
    hint: "Order entry, inventory and fulfillment",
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

export const marketList = Object.values(markets);
