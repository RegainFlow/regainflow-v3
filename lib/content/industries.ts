import { SECTORS } from "./sectors";

/**
 * Tags a case study row may carry. The sectors, plus the industry pages the
 * site had before January 2027: published rows still use those, and their
 * addresses redirect to `/industries`.
 */
export const STUDY_TAGS = [
  ...SECTORS.map(sector => sector.slug),
  "manufacturing", "healthcare", "franchises", "distribution",
  "federal-state-local", "public-safety", "infrastructure-utilities",
];
