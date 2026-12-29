export type LguClassification =
  | "highly_urbanized_city"
  | "component_city"
  | "municipality";

export interface CebuLgu {
  slug: string;
  name: string;
  type: LguClassification;
  /** Official 10-digit Philippine Statistics Authority (PSA) PSGC code. */
  psgcCode: string;
}

export const LGU_TYPE_LABELS: Record<LguClassification, string> = {
  highly_urbanized_city: "Highly Urbanized City",
  component_city: "Component City",
  municipality: "Municipality",
};

/**
 * Official 53 Local Government Units (LGUs) associated with Cebu (PSA PSGC):
 * - 3 Highly Urbanized Cities (administratively independent of Cebu Province)
 * - 6 Component Cities
 * - 44 Municipalities
 */
export const CEBU_LGUS: CebuLgu[] = [
  // 3 Highly Urbanized Cities
  { slug: "cebu-city", name: "Cebu City", type: "highly_urbanized_city", psgcCode: "0730600000" },
  { slug: "lapu-lapu-city", name: "Lapu-Lapu City", type: "highly_urbanized_city", psgcCode: "0731100000" },
  { slug: "mandaue-city", name: "Mandaue City", type: "highly_urbanized_city", psgcCode: "0731300000" },

  // 6 Component Cities
  { slug: "bogo-city", name: "City of Bogo", type: "component_city", psgcCode: "0702211000" },
  { slug: "carcar-city", name: "City of Carcar", type: "component_city", psgcCode: "0702214000" },
  { slug: "danao-city", name: "City of Danao", type: "component_city", psgcCode: "0702223000" },
  { slug: "naga-city", name: "City of Naga", type: "component_city", psgcCode: "0702234000" },
  { slug: "talisay-city", name: "City of Talisay", type: "component_city", psgcCode: "0702250000" },
  { slug: "toledo-city", name: "City of Toledo", type: "component_city", psgcCode: "0702251000" },

  // 44 Municipalities
  { slug: "alcantara", name: "Alcantara", type: "municipality", psgcCode: "0702201000" },
  { slug: "alcoy", name: "Alcoy", type: "municipality", psgcCode: "0702202000" },
  { slug: "alegria", name: "Alegria", type: "municipality", psgcCode: "0702203000" },
  { slug: "aloguinsan", name: "Aloguinsan", type: "municipality", psgcCode: "0702204000" },
  { slug: "argao", name: "Argao", type: "municipality", psgcCode: "0702205000" },
  { slug: "asturias", name: "Asturias", type: "municipality", psgcCode: "0702206000" },
  { slug: "badian", name: "Badian", type: "municipality", psgcCode: "0702207000" },
  { slug: "balamban", name: "Balamban", type: "municipality", psgcCode: "0702208000" },
  { slug: "bantayan", name: "Bantayan", type: "municipality", psgcCode: "0702209000" },
  { slug: "barili", name: "Barili", type: "municipality", psgcCode: "0702210000" },
  { slug: "boljoon", name: "Boljoon", type: "municipality", psgcCode: "0702212000" },
  { slug: "borbon", name: "Borbon", type: "municipality", psgcCode: "0702213000" },
  { slug: "carmen", name: "Carmen", type: "municipality", psgcCode: "0702215000" },
  { slug: "catmon", name: "Catmon", type: "municipality", psgcCode: "0702216000" },
  { slug: "compostela", name: "Compostela", type: "municipality", psgcCode: "0702218000" },
  { slug: "consolacion", name: "Consolacion", type: "municipality", psgcCode: "0702219000" },
  { slug: "cordova", name: "Cordova", type: "municipality", psgcCode: "0702220000" },
  { slug: "daanbantayan", name: "Daanbantayan", type: "municipality", psgcCode: "0702221000" },
  { slug: "dalaguete", name: "Dalaguete", type: "municipality", psgcCode: "0702222000" },
  { slug: "dumanjug", name: "Dumanjug", type: "municipality", psgcCode: "0702224000" },
  { slug: "ginatilan", name: "Ginatilan", type: "municipality", psgcCode: "0702225000" },
  { slug: "liloan", name: "Liloan", type: "municipality", psgcCode: "0702227000" },
  { slug: "madridejos", name: "Madridejos", type: "municipality", psgcCode: "0702228000" },
  { slug: "malabuyoc", name: "Malabuyoc", type: "municipality", psgcCode: "0702229000" },
  { slug: "medellin", name: "Medellin", type: "municipality", psgcCode: "0702231000" },
  { slug: "minglanilla", name: "Minglanilla", type: "municipality", psgcCode: "0702232000" },
  { slug: "moalboal", name: "Moalboal", type: "municipality", psgcCode: "0702233000" },
  { slug: "oslob", name: "Oslob", type: "municipality", psgcCode: "0702235000" },
  { slug: "pilar", name: "Pilar", type: "municipality", psgcCode: "0702236000" },
  { slug: "pinamungajan", name: "Pinamungajan", type: "municipality", psgcCode: "0702237000" },
  { slug: "poro", name: "Poro", type: "municipality", psgcCode: "0702238000" },
  { slug: "ronda", name: "Ronda", type: "municipality", psgcCode: "0702239000" },
  { slug: "samboan", name: "Samboan", type: "municipality", psgcCode: "0702240000" },
  { slug: "san-fernando", name: "San Fernando", type: "municipality", psgcCode: "0702241000" },
  { slug: "san-francisco", name: "San Francisco", type: "municipality", psgcCode: "0702242000" },
  { slug: "san-remigio", name: "San Remigio", type: "municipality", psgcCode: "0702243000" },
  { slug: "santa-fe", name: "Santa Fe", type: "municipality", psgcCode: "0702244000" },
  { slug: "santander", name: "Santander", type: "municipality", psgcCode: "0702245000" },
  { slug: "sibonga", name: "Sibonga", type: "municipality", psgcCode: "0702246000" },
  { slug: "sogod", name: "Sogod", type: "municipality", psgcCode: "0702247000" },
  { slug: "tabogon", name: "Tabogon", type: "municipality", psgcCode: "0702248000" },
  { slug: "tabuelan", name: "Tabuelan", type: "municipality", psgcCode: "0702249000" },
  { slug: "tuburan", name: "Tuburan", type: "municipality", psgcCode: "0702252000" },
  { slug: "tudela", name: "Tudela", type: "municipality", psgcCode: "0702253000" },
];
