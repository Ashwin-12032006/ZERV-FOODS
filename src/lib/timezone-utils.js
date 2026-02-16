import moment from "moment-timezone";

/**
 * Helper to handle invalid/legacy timezone strings
 * Maps common legacy timezone formats to valid IANA timezone identifiers
 * @param {string} timezone - The timezone string to validate
 * @returns {string} A valid IANA timezone identifier or 'UTC' as fallback
 */
export const getSafeTimezone = (timezone) => {
    if (!timezone) return 'UTC';

    const mappings = {
        'Central Standard Time(CST)': 'America/Chicago',
        'Eastern Standard Time(EST)': 'America/New_York',
        'Pacific Standard Time(PST)': 'America/Los_Angeles',
        'Mountain Standard Time(MST)': 'America/Denver',
        'CST': 'America/Chicago',
        'EST': 'America/New_York',
        'PST': 'America/Los_Angeles',
        'MST': 'America/Denver'
    };

    if (mappings[timezone]) return mappings[timezone];

    // Check if valid in moment-timezone
    if (moment.tz.zone(timezone)) return timezone;

    console.warn(`Invalid timezone: ${timezone}, defaulting to UTC`);
    return 'UTC';
};
