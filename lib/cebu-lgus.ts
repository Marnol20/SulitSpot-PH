export type LguClassification =
  | "highly_urbanized_city"
  | "component_city"
  | "municipality";

export interface CebuLgu {
  slug: string;
  name: string;
  type: LguClassification;
  /**
   * Official 10-digit PSA PSGC code. Left null until hydrated from the
   * official PSA PSGC release CSV in Milestone 3 — never invented.
   */
  psgcCode: string | null;
}

export const LGU_TYPE_LABELS: Record<LguClassification, string> = {
  highly_urbanized_city: "Highly Urbanized City",
  component_city: "Component City",
  municipality: "Municipality",
};

/**
 * Official 53 Local Government Units (LGUs) associated with Cebu:
 * - 3 Highly Urbanized Cities (administratively independent of Cebu Province)
 * - 6 Component Cities
 * - 44 Municipalities
 */
export const CEBU_LGUS: CebuLgu[] = [
  // 3 Highly Urbanized Cities
  { slug: "cebu-city", name: "Cebu City", type: "highly_urbanized_city", psgcCode: null },
  { slug: "lapu-lapu-city", name: "Lapu-Lapu City", type: "highly_urbanized_city", psgcCode: null },
  { slug: "mandaue-city", name: "Mandaue City", type: "highly_urbanized_city", psgcCode: null },

  // 6 Component Cities
  { slug: "bogo-city", name: "City of Bogo", type: "component_city", psgcCode: null },
  { slug: "carcar-city", name: "City of Carcar", type: "component_city", psgcCode: null },
  { slug: "danao-city", name: "City of Danao", type: "component_city", psgcCode: null },
  { slug: "naga-city", name: "City of Naga", type: "component_city", psgcCode: null },
  { slug: "talisay-city", name: "City of Talisay", type: "component_city", psgcCode: null },
  { slug: "toledo-city", name: "City of Toledo", type: "component_city", psgcCode: null },

  // 44 Municipalities
  { slug: "alcantara", name: "Alcantara", type: "municipality", psgcCode: "0702201000" },
  { slug: "alcoy", name: "Alcoy", type: "municipality", psgcCode: "0702202000" },
  { slug: "alegria", name: "Alegria", type: "municipality", psgcCode: null },
  { slug: "aloguinsan", name: "Aloguinsan", type: "municipality", psgcCode: null },
  { slug: "argao", name: "Argao", type: "municipality", psgcCode: null },
  { slug: "asturias", name: "Asturias", type: "municipality", psgcCode: null },
  { slug: "badian", name: "Badian", type: "municipality", psgcCode: null },
  { slug: "balamban", name: "Balamban", type: "municipality", psgcCode: null },
  { slug: "bantayan", name: "Bantayan", type: "municipality", psgcCode: null },
  { slug: "barili", name: "Barili", type: "municipality", psgcCode: null },
  { slug: "boljoon", name: "Boljoon", type: "municipality", psgcCode: null },
  { slug: "borbon", name: "Borbon", type: "municipality", psgcCode: null },
  { slug: "carmen", name: "Carmen", type: "municipality", psgcCode: null },
  { slug: "catmon", name: "Catmon", type: "municipality", psgcCode: null },
  { slug: "compostela", name: "Compostela", type: "municipality", psgcCode: null },
  { slug: "consolacion", name: "Consolacion", type: "municipality", psgcCode: null },
  { slug: "cordova", name: "Cordova", type: "municipality", psgcCode: null },
  { slug: "daanbantayan", name: "Daanbantayan", type: "municipality", psgcCode: null },
  { slug: "dalaguete", name: "Dalaguete", type: "municipality", psgcCode: null },
  { slug: "dumanjug", name: "Dumanjug", type: "municipality", psgcCode: null },
  { slug: "ginatilan", name: "Ginatilan", type: "municipality", psgcCode: null },
  { slug: "liloan", name: "Liloan", type: "municipality", psgcCode: null },
  { slug: "madridejos", name: "Madridejos", type: "municipality", psgcCode: null },
  { slug: "malabuyoc", name: "Malabuyoc", type: "municipality", psgcCode: null },
  { slug: "medellin", name: "Medellin", type: "municipality", psgcCode: null },
  { slug: "minglanilla", name: "Minglanilla", type: "municipality", psgcCode: null },
  { slug: "moalboal", name: "Moalboal", type: "municipality", psgcCode: null },
  { slug: "oslob", name: "Oslob", type: "municipality", psgcCode: null },
  { slug: "pilar", name: "Pilar", type: "municipality", psgcCode: null },
  { slug: "pinamungajan", name: "Pinamungajan", type: "municipality", psgcCode: null },
  { slug: "poro", name: "Poro", type: "municipality", psgcCode: null },
  { slug: "ronda", name: "Ronda", type: "municipality", psgcCode: null },
  { slug: "samboan", name: "Samboan", type: "municipality", psgcCode: null },
  { slug: "san-fernando", name: "San Fernando", type: "municipality", psgcCode: null },
  { slug: "san-francisco", name: "San Francisco", type: "municipality", psgcCode: null },
  { slug: "san-remigio", name: "San Remigio", type: "municipality", psgcCode: null },
  { slug: "santa-fe", name: "Santa Fe", type: "municipality", psgcCode: null },
  { slug: "santander", name: "Santander", type: "municipality", psgcCode: null },
  { slug: "sibonga", name: "Sibonga", type: "municipality", psgcCode: null },
  { slug: "sogod", name: "Sogod", type: "municipality", psgcCode: null },
  { slug: "tabogon", name: "Tabogon", type: "municipality", psgcCode: null },
  { slug: "tabuelan", name: "Tabuelan", type: "municipality", psgcCode: null },
  { slug: "tuburan", name: "Tuburan", type: "municipality", psgcCode: null },
  { slug: "tudela", name: "Tudela", type: "municipality", psgcCode: null },
];
