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

/**
 * Generates safe, honestly labeled pending_verification route scaffolds
 * (Private Vehicle / Taxi via Google Maps) for major Cebu hubs without
 * inventing public jeepney route numbers, fares, or travel durations.
 */
export function buildInitialHubRoutes(params: {
  destinationName: string;
  lguName: string;
  startingPoints?: string[];
  latitude?: number | null;
  longitude?: number | null;
}): Array<Omit<TransportationRoute, "id" | "listingId">> {
  const hubs = params.startingPoints?.length
    ? params.startingPoints
    : ["SM City Cebu", "Cebu IT Park", "Ayala Center Cebu"];

  return hubs.map((hub) => {
    const { directionsUrl } = buildGoogleMapsUrls({
      destinationName: params.destinationName,
      lguName: params.lguName,
      startingPoint: hub,
      latitude: params.latitude,
      longitude: params.longitude,
      travelMode: "driving",
    });

    return {
      startingPoint: hub,
      transportationType: "taxi",
      directions: [
        `Open Google Maps directions from ${hub} to ${params.destinationName} (${params.lguName}, Cebu).`,
        "Confirm the exact drop-off point and fare with your driver before departing.",
      ],
      googleMapsUrl: directionsUrl,
      verificationStatus: "pending_verification",
      isManuallyVerified: false,
    };
  });
}
