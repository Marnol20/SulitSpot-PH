"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";

export type LocationSource = "none" | "gps" | "manual";
export type GeoPermissionStatus =
  | "idle"
  | "requesting"
  | "granted"
  | "denied"
  | "unavailable"
  | "timeout"
  | "unsupported";

export interface DiscoveryState {
  latitude: number | null;
  longitude: number | null;
  locationName: string;
  lguSlug: string;
  locationSource: LocationSource;
  geoStatus: GeoPermissionStatus;
  geoMessage: string | null;
  categorySlug: string;
  budgetTier: string;
  timePeriod: string;
  selectedListingSlug: string | null;
}

interface DiscoveryContextValue extends DiscoveryState {
  requestCurrentLocation: () => Promise<boolean>;
  setManualLocation: (lguSlug: string, locationName: string) => void;
  clearLocation: () => void;
  setCategorySlug: (slug: string) => void;
  setBudgetTier: (tier: string) => void;
  setTimePeriod: (period: string) => void;
  focusListingOnMap: (slug: string, lguSlug: string, locationName: string) => void;
  resetAllFilters: () => void;
}

const DiscoveryContext = createContext<DiscoveryContextValue | null>(null);

/**
 * Centralized shared discovery state connecting /map and SulitSpot AI.
 * Never requests GPS automatically on page load — only when the user explicitly
 * clicks "Use My Current Location".
 */
export function DiscoveryProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DiscoveryState>({
    latitude: null,
    longitude: null,
    locationName: "",
    lguSlug: "",
    locationSource: "none",
    geoStatus: "idle",
    geoMessage: null,
    categorySlug: "",
    budgetTier: "",
    timePeriod: "",
    selectedListingSlug: null,
  });

  const requestCurrentLocation = useCallback((): Promise<boolean> => {
    return new Promise((resolve) => {
      if (typeof window === "undefined" || !("geolocation" in navigator)) {
        setState((prev) => ({
          ...prev,
          geoStatus: "unsupported",
          geoMessage:
            "Your browser does not support location access. Choose a Cebu city or town manually instead.",
        }));
        resolve(false);
        return;
      }

      setState((prev) => ({
        ...prev,
        geoStatus: "requesting",
        geoMessage: "Requesting location permission...",
      }));

      navigator.geolocation.getCurrentPosition(
        (position) => {
          setState((prev) => ({
            ...prev,
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            locationName: "Your Current Location",
            lguSlug: "",
            locationSource: "gps",
            geoStatus: "granted",
            geoMessage: "Using your current location.",
          }));
          resolve(true);
        },
        (error) => {
          let geoStatus: GeoPermissionStatus = "unavailable";
          let geoMessage =
            "Location unavailable right now. You can pick any Cebu city or town manually.";

          if (error.code === error.PERMISSION_DENIED) {
            geoStatus = "denied";
            geoMessage =
              "Location permission was denied. Choose a Cebu city or town manually instead.";
          } else if (error.code === error.TIMEOUT) {
            geoStatus = "timeout";
            geoMessage =
              "Location request timed out. Try again or pick a Cebu city or town manually.";
          }

          setState((prev) => ({
            ...prev,
            geoStatus,
            geoMessage,
          }));
          resolve(false);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
      );
    });
  }, []);

  const setManualLocation = useCallback((lguSlug: string, locationName: string) => {
    setState((prev) => ({
      ...prev,
      latitude: null,
      longitude: null,
      lguSlug,
      locationName: lguSlug ? locationName : "",
      locationSource: lguSlug ? "manual" : "none",
      geoStatus: "idle",
      geoMessage: null,
    }));
  }, []);

  const clearLocation = useCallback(() => {
    setState((prev) => ({
      ...prev,
      latitude: null,
      longitude: null,
      lguSlug: "",
      locationName: "",
      locationSource: "none",
      geoStatus: "idle",
      geoMessage: null,
    }));
  }, []);

  const setCategorySlug = useCallback((categorySlug: string) => {
    setState((prev) => ({ ...prev, categorySlug }));
  }, []);

  const setBudgetTier = useCallback((budgetTier: string) => {
    setState((prev) => ({ ...prev, budgetTier }));
  }, []);

  const setTimePeriod = useCallback((timePeriod: string) => {
    setState((prev) => ({ ...prev, timePeriod }));
  }, []);

  const focusListingOnMap = useCallback(
    (slug: string, lguSlug: string, locationName: string) => {
      setState((prev) => ({
        ...prev,
        selectedListingSlug: slug,
        lguSlug,
        locationName,
        locationSource: "manual",
        latitude: null,
        longitude: null,
      }));
    },
    []
  );

  const resetAllFilters = useCallback(() => {
    setState((prev) => ({
      ...prev,
      lguSlug: "",
      locationName: "",
      latitude: null,
      longitude: null,
      locationSource: "none",
      geoStatus: "idle",
      geoMessage: null,
      categorySlug: "",
      budgetTier: "",
      timePeriod: "",
      selectedListingSlug: null,
    }));
  }, []);

  return (
    <DiscoveryContext.Provider
      value={{
        ...state,
        requestCurrentLocation,
        setManualLocation,
        clearLocation,
        setCategorySlug,
        setBudgetTier,
        setTimePeriod,
        focusListingOnMap,
        resetAllFilters,
      }}
    >
      {children}
    </DiscoveryContext.Provider>
  );
}

export function useDiscovery() {
  const ctx = useContext(DiscoveryContext);
  if (!ctx) {
    throw new Error("useDiscovery must be used inside DiscoveryProvider");
  }
  return ctx;
}
