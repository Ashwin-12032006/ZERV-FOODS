import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function mapTimezone(tz: string): string {
  if (!tz) return tz;

  const trimTz = tz.trim();

  // Explicit mapping for common formats found in the database
  const explicitMap: { [key: string]: string } = {
    "Central Standard Time(CST)": "America/Chicago",
    "Eastern Standard Time(EST)": "America/New_York",
    "Mountain Standard Time(MST)": "America/Denver",
    "Pacific Standard Time(PST)": "America/Los_Angeles",
    "Central Standard Time": "America/Chicago",
    "Eastern Standard Time": "America/New_York",
    "Mountain Standard Time": "America/Denver",
    "Pacific Standard Time": "America/Los_Angeles",
    "CST": "America/Chicago",
    "EST": "America/New_York",
    "MST": "America/Denver",
    "PST": "America/Los_Angeles",
  };

  if (explicitMap[trimTz]) return explicitMap[trimTz];

  // Extract abbreviation from "FullName(Abbr)" format if present as a fallback
  const abbrMatch = trimTz.match(/\(([^)]+)\)/);
  const normalizedTz = abbrMatch ? abbrMatch[1] : trimTz;

  const timezoneMap: { [key: string]: string } = {
    // US Abbreviations
    "CST": "America/Chicago",
    "EST": "America/New_York",
    "MST": "America/Denver",
    "PST": "America/Los_Angeles",
    "AKST": "America/Anchorage",
    "HAST": "Pacific/Honolulu",
    // Legacy mapping from the project
    "US/Eastern": "America/New_York",
    "US/Central": "America/Chicago",
    "US/Mountain": "America/Denver",
    "US/Pacific": "America/Los_Angeles",
    "US/Alaska": "America/Anchorage",
    "US/Hawaii": "Pacific/Honolulu",
    "Pacific/Midway": "Pacific/Midway",
  };

  return timezoneMap[normalizedTz] || timezoneMap[trimTz] || tz;
}
