export const mapTimezone = (tz: string): string => {
    if (!tz) return 'UTC';

    // Handle common legacy abbreviations and specific formats seen in logs
    const map: { [key: string]: string } = {
        'CST': 'America/Chicago',
        'EST': 'America/New_York',
        'MST': 'America/Denver',
        'PST': 'America/Los_Angeles',
        'Central Standard Time(CST)': 'America/Chicago',
        'Eastern Standard Time(EST)': 'America/New_York',
        'Mountain Standard Time(MST)': 'America/Denver',
        'Pacific Standard Time(PST)': 'America/Los_Angeles',
        'US/Central': 'America/Chicago',
        'US/Eastern': 'America/New_York',
        'US/Mountain': 'America/Denver',
        'US/Pacific': 'America/Los_Angeles',
        'India Standard Time': 'Asia/Kolkata',
        'IST': 'Asia/Kolkata',
    };

    return map[tz] || ezMap(tz) || tz;
};

export const getSafeTimezone = mapTimezone;

const ezMap = (tz: string): string | null => {
    if (tz.includes('Central Standard Time')) return 'America/Chicago';
    if (tz.includes('Eastern Standard Time')) return 'America/New_York';
    if (tz.includes('Mountain Standard Time')) return 'America/Denver';
    if (tz.includes('Pacific Standard Time')) return 'America/Los_Angeles';
    return null;
};
