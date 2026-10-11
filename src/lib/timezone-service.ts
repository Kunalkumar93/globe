import { useSyncExternalStore, useMemo } from "react";
import countryTimezonesData from "@/data/country-timezones.json";

const countryTimezonesMap: Record<string, string[]> = countryTimezonesData;

export interface LocalTimeInfo {
  timeZone: string;
  time12: string;            // e.g. "03:45 PM"
  time24: string;            // e.g. "15:45"
  timeWithSeconds: string;    // e.g. "15:45:12"
  seconds: string;           // e.g. "12"
  hours24: number;           // 0-23
  minutes: number;           // 0-59
  dateFormatted: string;     // e.g. "Sun, Oct 11"
  fullDate: string;          // e.g. "Sunday, October 11, 2026"
  timeZoneAbbr: string;      // e.g. "JST", "EDT", "GMT+9"
  utcOffset: string;         // e.g. "UTC+9", "UTC-4"
  relativeDiffString: string;// e.g. "+3.5h from you"
  isDaytime: boolean;        // true if 6:00 - 18:00
  period: "Morning" | "Afternoon" | "Evening" | "Night";
}

/**
 * Validates if an IANA timezone string is supported by Intl.DateTimeFormat
 */
export function isValidTimezone(timeZone: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone });
    return true;
  } catch {
    return false;
  }
}

/**
 * Returns all verified IANA time zones for a country by ISO alpha-3 code
 */
export function getCountryTimezones(countryCode: string): string[] {
  const code = countryCode.toUpperCase();
  const zones = countryTimezonesMap[code];
  if (zones && zones.length > 0) {
    return zones;
  }
  return ["UTC"];
}

/**
 * Returns primary / capital timezone for a country
 */
export function getPrimaryTimezone(countryCode: string): string {
  const zones = getCountryTimezones(countryCode);
  return zones[0] || "UTC";
}

/**
 * Formats an IANA timezone identifier into a clean city / territory label
 * e.g. "America/New_York" -> "New York", "Australia/Sydney" -> "Sydney"
 */
export function formatTimezoneCity(timeZone: string): string {
  const parts = timeZone.split("/");
  const last = parts[parts.length - 1];
  return last.replace(/_/g, " ");
}

/**
 * Computes comprehensive local time information using native Intl.DateTimeFormat
 */
export function getLocalTimeInfo(timeZone: string, date: Date = new Date()): LocalTimeInfo {
  const safeZone = isValidTimezone(timeZone) ? timeZone : "UTC";

  // 12-hour format e.g. "03:45 PM"
  const time12Formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: safeZone,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

  // 24-hour format e.g. "15:45"
  const time24Formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: safeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  // Time with seconds e.g. "15:45:09"
  const timeWithSecondsFormatter = new Intl.DateTimeFormat("en-US", {
    timeZone: safeZone,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  // Date short e.g. "Sun, Oct 11"
  const dateShortFormatter = new Intl.DateTimeFormat("en-US", {
    timeZone: safeZone,
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  // Full date e.g. "Sunday, October 11, 2026"
  const fullDateFormatter = new Intl.DateTimeFormat("en-US", {
    timeZone: safeZone,
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  // Timezone abbreviation e.g. "JST", "EDT", "GMT+9"
  const tzAbbrFormatter = new Intl.DateTimeFormat("en-US", {
    timeZone: safeZone,
    timeZoneName: "short",
  });

  // Numeric hour and minute for day/night determination
  const partsFormatter = new Intl.DateTimeFormat("en-US", {
    timeZone: safeZone,
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hour12: false,
  });

  const parts = partsFormatter.formatToParts(date);
  const hourPart = parts.find((p) => p.type === "hour");
  const minutePart = parts.find((p) => p.type === "minute");
  const secondPart = parts.find((p) => p.type === "second");

  const hours24 = hourPart ? parseInt(hourPart.value, 10) : 12;
  const minutes = minutePart ? parseInt(minutePart.value, 10) : 0;
  const seconds = secondPart ? secondPart.value : "00";

  // Abbreviation
  const tzParts = tzAbbrFormatter.formatToParts(date);
  const abbrPart = tzParts.find((p) => p.type === "timeZoneName");
  const timeZoneAbbr = abbrPart ? abbrPart.value : safeZone;

  // Compute UTC offset string
  // Using timeZoneName: 'shortOffset' if available, otherwise manual comparison
  let utcOffset = "";
  try {
    const offsetFormatter = new Intl.DateTimeFormat("en-US", {
      timeZone: safeZone,
      timeZoneName: "shortOffset",
    });
    const offPart = offsetFormatter.formatToParts(date).find((p) => p.type === "timeZoneName");
    utcOffset = offPart?.value ? offPart.value.replace("GMT", "UTC") : "";
  } catch {
    // Fallback offset calculation
    utcOffset = timeZoneAbbr.startsWith("GMT") ? timeZoneAbbr.replace("GMT", "UTC") : "";
  }

  if (!utcOffset) {
    utcOffset = timeZoneAbbr.includes("UTC") || timeZoneAbbr.includes("GMT")
      ? timeZoneAbbr.replace("GMT", "UTC")
      : `UTC`;
  }

  // Calculate relative difference from user's current environment time
  let relativeDiffString = "";
  try {
    // Format the date in target timezone and compare epoch representation
    const targetDateStr = partsFormatter.format(date);
    const [targetH, targetM] = targetDateStr.split(":").map(Number);
    const userH = date.getHours();
    const userM = date.getMinutes();
    
    // Difference in hours
    let diffHours = (targetH + targetM / 60) - (userH + userM / 60);
    // Wrap around 24 hours
    if (diffHours > 12) diffHours -= 24;
    if (diffHours < -12) diffHours += 24;

    const roundedDiff = Math.round(diffHours * 10) / 10;
    if (Math.abs(roundedDiff) < 0.1) {
      relativeDiffString = "Same time as you";
    } else if (roundedDiff > 0) {
      relativeDiffString = `+${roundedDiff}h from you`;
    } else {
      relativeDiffString = `${roundedDiff}h from you`;
    }
  } catch {
    relativeDiffString = "";
  }

  // Daytime check: 06:00 to 18:00
  const isDaytime = hours24 >= 6 && hours24 < 18;

  let period: "Morning" | "Afternoon" | "Evening" | "Night" = "Night";
  if (hours24 >= 5 && hours24 < 12) {
    period = "Morning";
  } else if (hours24 >= 12 && hours24 < 17) {
    period = "Afternoon";
  } else if (hours24 >= 17 && hours24 < 21) {
    period = "Evening";
  } else {
    period = "Night";
  }

  return {
    timeZone: safeZone,
    time12: time12Formatter.format(date),
    time24: time24Formatter.format(date),
    timeWithSeconds: timeWithSecondsFormatter.format(date),
    seconds,
    hours24,
    minutes,
    dateFormatted: dateShortFormatter.format(date),
    fullDate: fullDateFormatter.format(date),
    timeZoneAbbr,
    utcOffset,
    relativeDiffString,
    isDaytime,
    period,
  };
}

// Stable singleton tick store for useSyncExternalStore.
// Snapshots must be immutable and only change when the store notifies subscribers.
let currentTick = typeof window !== "undefined" ? Math.floor(Date.now() / 1000) * 1000 : 0;
const tickListeners = new Set<() => void>();
let tickerInterval: ReturnType<typeof setInterval> | null = null;

function ensureTicker() {
  if (typeof window === "undefined" || tickerInterval !== null) return;
  tickerInterval = setInterval(() => {
    currentTick = Date.now();
    tickListeners.forEach((listener) => listener());
  }, 1000);
}

function subscribeTick(callback: () => void) {
  tickListeners.add(callback);
  ensureTicker();
  return () => {
    tickListeners.delete(callback);
    if (tickListeners.size === 0 && tickerInterval !== null) {
      clearInterval(tickerInterval);
      tickerInterval = null;
    }
  };
}

function getClientTime(): number {
  return currentTick;
}

function getServerTime(): number {
  return 0;
}

/**
 * React hook to maintain live local time updating at regular intervals.
 * Safe against Next.js SSR hydration mismatches by mounting on client first via useSyncExternalStore.
 */
export function useLiveLocalTime(timeZone?: string) {
  const timestamp = useSyncExternalStore(subscribeTick, getClientTime, getServerTime);
  const isMounted = timestamp > 0;
  const targetZone = timeZone || "UTC";

  return useMemo(() => {
    const targetDate = isMounted ? new Date(timestamp) : new Date(0);
    const timeInfo = getLocalTimeInfo(targetZone, targetDate);
    return {
      ...timeInfo,
      isMounted,
    };
  }, [targetZone, timestamp, isMounted]);
}
