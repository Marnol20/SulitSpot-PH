/**
 * SulitSpot PH — "How to Get There" Transportation Data & Google Maps Helpers.
 * Pure TypeScript (zero external dependencies) for Workers, Client UI, and tests.
 */

export type TransportVerificationStatus =
  | "verified"
  | "estimated"
  | "pending_verification"
  | "unavailable"
  | "outdated";

export interface TransportationRoute {
  id: number;
  listingId: number;
  startingPoint: string;
  transportationType: string;
  routeName?: string;
  boardingLocation?: string;
  dropOffLocation?: string;
  transferPoints?: string[];
  directions: string[];
  walkingDistanceM?: number;
  walkingDurationMin?: number;
  walkingDirections?: string[];
  estimatedMinTravelTime?: number;
  estimatedMaxTravelTime?: number;
  estimatedMinFarePhp?: number;
  estimatedMaxFarePhp?: number;
  fareBasis?: string;
  googleMapsUrl?: string;
  walkingMapsUrl?: string;
  sourceUrl?: string;
  verificationStatus: TransportVerificationStatus;
  isManuallyVerified: boolean;
  adminNotes?: string;
  lastVerifiedAt?: string;
}

export const CEBU_STARTING_POINTS = [
  "SM City Cebu",
  "Cebu IT Park",
  "Ayala Center Cebu",
  "Cebu South Bus Terminal",
  "Cebu North Bus Terminal",
  "Mactan-Cebu International Airport",
  "Colon Street",
  "Cebu City",
  "Mandaue City",
  "Lapu-Lapu City",
] as const;

export const TRANSPORTATION_OPTIONS = [
  // Public Transportation
  { value: "traditional_jeepney", label: "Traditional Jeepney", group: "Public" },
  { value: "modern_jeepney", label: "Modern Jeepney", group: "Public" },
  { value: "public_bus", label: "Public Bus", group: "Public" },
  { value: "ceres_bus", label: "Ceres Bus", group: "Public" },
  { value: "v_hire", label: "V-Hire", group: "Public" },
  { value: "ferry", label: "Ferry", group: "Public" },
  // Local Transportation
  { value: "taxi", label: "Taxi", group: "Local" },
  { value: "grab", label: "Grab", group: "Local" },
  { value: "habal_habal", label: "Habal-habal", group: "Local" },
  { value: "tricycle", label: "Tricycle", group: "Local" },
  { value: "motorcycle", label: "Motorcycle", group: "Local" },
  // Private Transportation
  { value: "private_car", label: "Private Car", group: "Private" },
  { value: "private_motorcycle", label: "Private Motorcycle", group: "Private" },
  { value: "private_vehicle", label: "Private Vehicle", group: "Private" },
] as const;

export function getTransportLabel(value: string): string {
  return (
    TRANSPORTATION_OPTIONS.find((opt) => opt.value === value)?.label ??
    value.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
  );
}

/**
 * Generates valid, mobile-and-desktop-compatible Google Maps URLs using verified
 * coordinates when available, or destination name + Cebu LGU as fallback.
 */
export function buildGoogleMapsUrls(params: {
  destinationName: string;
  lguName: string;
  startingPoint?: string;
  dropOffLocation?: string;
  latitude?: number | null;
  longitude?: number | null;
  travelMode?: "driving" | "transit" | "walking";
}): {
  destinationUrl: string;
  directionsUrl: string;
  walkingUrl?: string;
} {
  const destQuery =
    typeof params.latitude === "number" && typeof params.longitude === "number"
      ? `${params.latitude},${params.longitude}`
      : `${params.destinationName}, ${params.lguName}, Cebu, Philippines`;

  const destinationUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destQuery)}`;

  const originQuery = params.startingPoint
    ? `${params.startingPoint}, Cebu, Philippines`
    : undefined;

  const mode = params.travelMode ?? "driving";
  const directionsUrl = originQuery
    ? `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(originQuery)}&destination=${encodeURIComponent(destQuery)}&travelmode=${mode}`
    : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destQuery)}&travelmode=${mode}`;

  const walkingUrl = params.dropOffLocation
    ? `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(`${params.dropOffLocation}, ${params.lguName}, Cebu, Philippines`)}&destination=${encodeURIComponent(destQuery)}&travelmode=walking`
    : undefined;

  return { destinationUrl, directionsUrl, walkingUrl };
}

export function formatTravelTime(min?: number, max?: number): string {
  if (typeof min !== "number" && typeof max !== "number") {
    return "Travel time not yet verified.";
  }
  if (typeof min === "number" && typeof max === "number" && min !== max) {
    return `${min} to ${max} minutes`;
  }
  return `${min ?? max} minutes`;
}

export function formatFareRange(minPhp?: number, maxPhp?: number, basis?: string): string {
  if (typeof minPhp !== "number" && typeof maxPhp !== "number") {
    return "Fare information not yet verified.";
  }
  const suffix = basis ? ` (${basis.replace(/_/g, " ")})` : "";
  if (typeof minPhp === "number" && typeof maxPhp === "number" && minPhp !== maxPhp) {
    return `₱${minPhp.toLocaleString("en-PH")} – ₱${maxPhp.toLocaleString("en-PH")}${suffix}`;
  }
  return `₱${(minPhp ?? maxPhp ?? 0).toLocaleString("en-PH")}${suffix}`;
}

export function getVerificationBadge(status: TransportVerificationStatus): {
  label: string;
  tone: "verified" | "warning" | "neutral";
} {
  switch (status) {
    case "verified":
      return { label: "Verified Route", tone: "verified" };
    case "estimated":
      return { label: "Estimated", tone: "warning" };
    case "outdated":
      return { label: "Outdated · Needs Recheck", tone: "warning" };
    case "unavailable":
      return { label: "Unavailable", tone: "neutral" };
    default:
      return { label: "Pending Verification", tone: "neutral" };
  }
}

export type CebuTransportCorridor =
  | "metro_cebu"
  | "mactan_island"
  | "south_cebu"
  | "north_cebu"
  | "cebu_islands";

const MACTAN_LGUS = new Set(["lapu-lapu-city", "cordova"]);
const SOUTH_CEBU_LGUS = new Set([
  "carcar-city", "naga-city", "san-fernando", "sibonga", "argao", "dalaguete",
  "alcoy", "boljoon", "oslob", "santander", "samboan", "ginatilan", "malabuyoc",
  "alegria", "badian", "moalboal", "ronda", "dumanjug", "barili", "aloguinsan",
]);
const NORTH_CEBU_LGUS = new Set([
  "danao-city", "compostela", "carmen", "catmon", "sogod", "borbon", "tabogon",
  "bogo-city", "medellin", "daanbantayan", "san-remigio", "tabuelan", "tuburan",
  "asturias", "balamban", "toledo-city",
]);
const ISLAND_CEBU_LGUS = new Set([
  "bantayan", "santa-fe", "madridejos", "san-francisco", "poro", "tudela", "pilar",
]);

/**
 * Classifies a Cebu city/municipality into its real-world Cebu transport corridor
 * so different destinations receive genuinely different, relevant transport modes
 * and starting hubs (never reusing identical templates across unrelated areas).
 */
export function resolveCebuCorridor(lguSlugOrName: string): CebuTransportCorridor {
  const slug = lguSlugOrName
    .trim()
    .toLowerCase()
    .replace(/,?\s*cebu$/i, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  if (ISLAND_CEBU_LGUS.has(slug)) return "cebu_islands";
  if (MACTAN_LGUS.has(slug) || slug === "lapu-lapu") return "mactan_island";
  if (SOUTH_CEBU_LGUS.has(slug)) return "south_cebu";
  if (NORTH_CEBU_LGUS.has(slug)) return "north_cebu";
  return "metro_cebu";
}

/**
 * Generates corridor-aware, route-specific starter transportation options
 * based on the destination's actual Cebu LGU (Metro Cebu, Mactan Island,
 * South Cebu via South Bus Terminal, North Cebu via North Bus Terminal, or
 * Cebu Island Municipalities via North Bus + Ferry).
 * Never invents jeepney route numbers, fares, or travel durations.
 */
export function buildInitialHubRoutes(params: {
  destinationName: string;
  lguName: string;
  lguSlug?: string;
  startingPoints?: string[];
  latitude?: number | null;
  longitude?: number | null;
}): Array<Omit<TransportationRoute, "id" | "listingId">> {
  const corridor = resolveCebuCorridor(params.lguSlug || params.lguName);

  const corridorSpecs: Record<
    CebuTransportCorridor,
    Array<{
      hub: string;
      type: string;
      mode: "driving" | "transit";
      boarding: string;
      steps: string[];
    }>
  > = {
    metro_cebu: [
      {
        hub: "SM City Cebu",
        type: "modern_jeepney",
        mode: "transit",
        boarding: "SM City Cebu PUJ / Modern Jeepney Terminal",
        steps: [
          `Proceed to the SM City Cebu public transport terminal and check the verified route serving ${params.destinationName} (${params.lguName}).`,
          "Confirm the nearest drop-off landmark with the conductor before boarding.",
        ],
      },
      {
        hub: "Cebu IT Park",
        type: "taxi",
        mode: "driving",
        boarding: "Cebu IT Park Transport Terminal / Ride-hailing pickup",
        steps: [
          `Book a Grab or metered taxi from Cebu IT Park to ${params.destinationName} in ${params.lguName}.`,
          "Follow the Google Maps driving route for live Metro Cebu traffic conditions.",
        ],
      },
      {
        hub: "Ayala Center Cebu",
        type: "private_car",
        mode: "driving",
        boarding: "Ayala Center Cebu",
        steps: [
          `Drive from Ayala Center Cebu toward ${params.destinationName} (${params.lguName}) using the Google Maps navigation link.`,
          "Check parking availability near the destination before arrival.",
        ],
      },
    ],
    mactan_island: [
      {
        hub: "SM City Cebu",
        type: "public_bus",
        mode: "transit",
        boarding: "SM City Cebu MyBus / Mactan-bound Terminal",
        steps: [
          `From SM City Cebu, take a Mactan-bound bus or modern jeepney crossing to ${params.lguName}.`,
          `Transfer to a local tricycle, taxi, or Grab to reach ${params.destinationName}.`,
        ],
      },
      {
        hub: "Mactan-Cebu International Airport",
        type: "taxi",
        mode: "driving",
        boarding: "MCIA Arrivals Taxi / Grab Pickup Bay",
        steps: [
          `Take an airport taxi or Grab from Mactan-Cebu International Airport directly to ${params.destinationName} in ${params.lguName}.`,
        ],
      },
      {
        hub: "Cebu IT Park",
        type: "private_car",
        mode: "driving",
        boarding: "Cebu IT Park",
        steps: [
          `Drive from Cebu IT Park to ${params.destinationName} (${params.lguName}) via Marcelo Fernan Bridge, Mactan-Mandaue Bridge, or CCLEX depending on traffic.`,
        ],
      },
    ],
    south_cebu: [
      {
        hub: "Cebu South Bus Terminal",
        type: "ceres_bus",
        mode: "transit",
        boarding: "Cebu South Bus Terminal (N. Bacalso Ave, Cebu City)",
        steps: [
          `Go to Cebu South Bus Terminal and board a south-bound Ceres Bus serving ${params.lguName}.`,
          `Inform the conductor to drop you off at the nearest verified stop for ${params.destinationName}.`,
        ],
      },
      {
        hub: "Cebu South Bus Terminal",
        type: "v_hire",
        mode: "transit",
        boarding: "South-bound V-Hire Terminal",
        steps: [
          `Check available V-Hire vans bound for ${params.lguName} for a faster point-to-point trip.`,
          `Arrange a local tricycle or habal-habal from the ${params.lguName} town center to ${params.destinationName} if needed.`,
        ],
      },
      {
        hub: "Cebu City",
        type: "private_car",
        mode: "driving",
        boarding: "Cebu City",
        steps: [
          `Drive south from Cebu City to ${params.destinationName} in ${params.lguName} via the Cebu South Coastal Road / Natalio Bacalso Highway.`,
        ],
      },
    ],
    north_cebu: [
      {
        hub: "Cebu North Bus Terminal",
        type: "ceres_bus",
        mode: "transit",
        boarding: "Cebu North Bus Terminal (SM City Cebu area)",
        steps: [
          `Go to Cebu North Bus Terminal and board a north-bound Ceres Bus serving ${params.lguName}.`,
          `Inform the conductor to drop you off at the nearest verified stop for ${params.destinationName}.`,
        ],
      },
      {
        hub: "Cebu North Bus Terminal",
        type: "v_hire",
        mode: "transit",
        boarding: "North-bound V-Hire Terminal",
        steps: [
          `Check available V-Hire vans bound for ${params.lguName}, then take local transport to ${params.destinationName} if off the main highway.`,
        ],
      },
      {
        hub: "Cebu City",
        type: "private_car",
        mode: "driving",
        boarding: "Cebu City",
        steps: [
          `Drive north from Cebu City to ${params.destinationName} in ${params.lguName} via Cebu North Road using Google Maps navigation.`,
        ],
      },
    ],
    cebu_islands: [
      {
        hub: "Cebu North Bus Terminal",
        type: "ferry",
        mode: "transit",
        boarding: "Cebu North Bus Terminal → Connecting Cebu Port (Hagnaya / Danao)",
        steps: [
          `Take a north-bound bus or van from Cebu North Bus Terminal to the connecting port serving ${params.lguName}.`,
          `Board a verified passenger ferry to ${params.lguName}, then take a local tricycle or motorcycle to ${params.destinationName}.`,
        ],
      },
      {
        hub: "Cebu City",
        type: "private_vehicle",
        mode: "driving",
        boarding: "Cebu City",
        steps: [
          `Drive to the connecting RORO port for ${params.lguName} and check current ferry schedules before departure.`,
        ],
      },
    ],
  };

  const specs = corridorSpecs[corridor];
  const filteredSpecs = params.startingPoints?.length
    ? specs.filter((s) => params.startingPoints?.includes(s.hub))
    : specs;
  const activeSpecs = filteredSpecs.length > 0 ? filteredSpecs : specs;

  return activeSpecs.map((spec) => {
    const { directionsUrl } = buildGoogleMapsUrls({
      destinationName: params.destinationName,
      lguName: params.lguName,
      startingPoint: spec.hub,
      latitude: params.latitude,
      longitude: params.longitude,
      travelMode: spec.mode,
    });

    return {
      startingPoint: spec.hub,
      transportationType: spec.type,
      boardingLocation: spec.boarding,
      directions: spec.steps,
      googleMapsUrl: directionsUrl,
      verificationStatus: "pending_verification",
      isManuallyVerified: false,
    };
  });
}
