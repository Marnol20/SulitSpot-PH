export type TimePeriodId =
  | "morning"
  | "noon"
  | "afternoon"
  | "evening"
  | "late-night";

export interface TimePeriod {
  id: TimePeriodId;
  label: string;
  timeRange: string;
  startHour: number;
  endHour: number;
  suggestions: string[];
}

/**
 * Time-based discovery periods calibrated for Asia/Manila (PHT).
 * Note: Time periods are discovery preferences and do not guarantee
 * that a business is currently open without verified schedule data.
 */
export const TIME_PERIODS: TimePeriod[] = [
  {
    id: "morning",
    label: "Morning",
    timeRange: "5:00 AM – 11:00 AM",
    startHour: 5,
    endHour: 11,
    suggestions: ["Breakfast", "Sunrise Experiences", "Coffee Shops", "Early Island Tours"],
  },
  {
    id: "noon",
    label: "Noon",
    timeRange: "11:00 AM – 2:00 PM",
    startHour: 11,
    endHour: 14,
    suggestions: ["Lunch", "Buffets", "Food Parks", "Indoor Attractions"],
  },
  {
    id: "afternoon",
    label: "Afternoon",
    timeRange: "2:00 PM – 5:00 PM",
    startHour: 14,
    endHour: 17,
    suggestions: ["Cafe Hopping", "Desserts", "Beach Activities", "Spa & Wellness"],
  },
  {
    id: "evening",
    label: "Evening",
    timeRange: "5:00 PM – 9:00 PM",
    startHour: 17,
    endHour: 21,
    suggestions: ["Sunset Views", "Dinner", "Happy Hours", "Night Markets"],
  },
  {
    id: "late-night",
    label: "Late Night & Midnight",
    timeRange: "9:00 PM – 5:00 AM",
    startHour: 21,
    endHour: 5,
    suggestions: ["Nightlife", "KTV", "Late-Night Food", "Overnight Experiences"],
  },
];

/**
 * Checks whether an operating schedule (in 24-hour Asia/Manila hours) overlaps
 * a discovery time period — correctly handling overnight schedules that cross midnight
 * (e.g. 20:00 to 02:00 overlaps both "evening" and "late-night").
 */
export function scheduleOverlapsTimePeriod(
  openHour: number,
  closeHour: number,
  periodId: TimePeriodId
): boolean {
  const period = TIME_PERIODS.find((p) => p.id === periodId);
  if (!period) return false;

  const toIntervals = (start: number, end: number): Array<[number, number]> =>
    start < end
      ? [[start, end]]
      : [
          [start, 24],
          [0, end],
        ];

  const venueIntervals = toIntervals(openHour, closeHour);
  const periodIntervals = toIntervals(period.startHour, period.endHour);

  return venueIntervals.some(([vStart, vEnd]) =>
    periodIntervals.some(([pStart, pEnd]) => vStart < pEnd && pStart < vEnd)
  );
}

export type BudgetTierId =
  | "free"
  | "under-100"
  | "100-300"
  | "300-500"
  | "500-1000"
  | "1000-2500"
  | "2500-plus";

export interface BudgetTier {
  id: BudgetTierId;
  label: string;
}

export const BUDGET_TIERS: BudgetTier[] = [
  { id: "free", label: "Free" },
  { id: "under-100", label: "Under ₱100" },
  { id: "100-300", label: "₱100 – ₱300" },
  { id: "300-500", label: "₱300 – ₱500" },
  { id: "500-1000", label: "₱500 – ₱1,000" },
  { id: "1000-2500", label: "₱1,000 – ₱2,500" },
  { id: "2500-plus", label: "₱2,500 and above" },
];

export const EVENT_DATE_FILTERS = [
  { id: "today", label: "Today" },
  { id: "tomorrow", label: "Tomorrow" },
  { id: "this-weekend", label: "This Weekend" },
  { id: "this-week", label: "This Week" },
  { id: "next-week", label: "Next Week" },
  { id: "this-month", label: "This Month" },
  { id: "upcoming", label: "Upcoming Events" },
] as const;
