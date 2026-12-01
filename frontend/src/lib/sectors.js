export const DEFAULT_20_SECTORS = [
    { name: 'Office of the Mayor (Kentiba Office)', code: 'BATI-EXEC', icon: '🏛️' },
    { name: 'Health & Sanitation Bureau', code: 'BATI-HLTH', icon: '🏥' },
    { name: 'Education & Capacity Building Bureau', code: 'BATI-EDUC', icon: '🎓' },
    { name: 'Trade, Industry & Market Development', code: 'BATI-TRAD', icon: '⚖️' },
    { name: 'Agriculture & Rural Development Sector', code: 'BATI-AGRI', icon: '🌾' },
    { name: 'Revenues & Customs Authority', code: 'BATI-REVN', icon: '💰' },
    { name: 'Infrastructure & Urban Planning Bureau', code: 'BATI-INFR', icon: '🏗️' },
    { name: 'Water Supply & Sewerage Enterprise', code: 'BATI-WATR', icon: '💧' },
    { name: 'Electric & Clean Energy Sector', code: 'BATI-ELEC', icon: '⚡' },
    { name: 'Transport, Roads & Traffic Management', code: 'BATI-TRAN', icon: '🚌' },
    { name: 'Peace, Security & Emergency Preparedness', code: 'BATI-SECR', icon: '🛡️' },
    { name: 'Land Administration & Municipal Cadastre', code: 'BATI-LAND', icon: '🗺️' },
    { name: 'Environment, Forestry & Greenery Bureau', code: 'BATI-ENVT', icon: '🌲' },
    { name: 'Labor, Skills & Job Creation Sector', code: 'BATI-LABR', icon: '💼' },
    { name: 'Women, Children & Social Affairs Bureau', code: 'BATI-SOCA', icon: '🤝' },
    { name: 'Culture, Heritage & Tourism Bureau', code: 'BATI-CULT', icon: '🎭' },
    { name: 'Youth & Sports Affairs Sector', code: 'BATI-SPRT', icon: '⚽' },
    { name: 'Civil Registration & Vital Events Agency', code: 'BATI-VITA', icon: '📋' },
    { name: 'Finance & Economic Development Bureau', code: 'BATI-FINC', icon: '📊' },
    { name: 'Public Relations, Communications & Citizen Affairs', code: 'BATI-PRCO', icon: '📢' },
];

export const DEFAULT_OPERATING_HOURS = {
    start: '08:00',
    end: '17:00',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    timezone: 'Africa/Addis_Ababa',
};

const parseTimeToMinutes = (hhmm, fallbackMinutes) => {
    if (typeof hhmm !== 'string') return fallbackMinutes;
    const match = hhmm.trim().match(/^(\d{1,2}):(\d{2})$/);
    if (!match) return fallbackMinutes;
    const hours = Number(match[1]);
    const mins = Number(match[2]);
    if (Number.isNaN(hours) || Number.isNaN(mins) || hours < 0 || hours > 23 || mins < 0 || mins > 59) {
        return fallbackMinutes;
    }
    return hours * 60 + mins;
};

export const formatTime12Hour = (hhmm, fallback = '8:00 AM') => {
    if (typeof hhmm !== 'string') return fallback;
    const match = hhmm.trim().match(/^(\d{1,2}):(\d{2})$/);
    if (!match) return fallback;
    let hours = Number(match[1]);
    const mins = match[2];
    if (Number.isNaN(hours)) return fallback;
    const suffix = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    return `${hours}:${mins} ${suffix}`;
};

export const getSectorOperatingStatus = (sectorMeta, now = new Date()) => {
    const rawHours = sectorMeta?.operatingHours || {};
    const startStr = rawHours.start || DEFAULT_OPERATING_HOURS.start;
    const endStr = rawHours.end || DEFAULT_OPERATING_HOURS.end;
    const days = Array.isArray(rawHours.days) && rawHours.days.length > 0
        ? rawHours.days
        : DEFAULT_OPERATING_HOURS.days;
    const timezone = rawHours.timezone || DEFAULT_OPERATING_HOURS.timezone;

    const hoursLabel = `${formatTime12Hour(startStr, '8:00 AM')} – ${formatTime12Hour(endStr, '5:00 PM')}`;

    let currentDay = 'Mon';
    let currentMinutes = 9 * 60;

    try {
        const parts = new Intl.DateTimeFormat('en-US', {
            timeZone: timezone,
            weekday: 'short',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
        }).formatToParts(now);

        const dayPart = parts.find((p) => p.type === 'weekday')?.value;
        const hourPart = Number(parts.find((p) => p.type === 'hour')?.value);
        const minutePart = Number(parts.find((p) => p.type === 'minute')?.value);

        if (dayPart) currentDay = dayPart.slice(0, 3);
        if (!Number.isNaN(hourPart) && !Number.isNaN(minutePart)) {
            currentMinutes = (hourPart === 24 ? 0 : hourPart) * 60 + minutePart;
        }
    } catch {
        // Fallback to local time if Intl timezone fails
        const localDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        currentDay = localDays[now.getDay()];
        currentMinutes = now.getHours() * 60 + now.getMinutes();
    }

    const startMinutes = parseTimeToMinutes(startStr, 8 * 60);
    const endMinutes = parseTimeToMinutes(endStr, 17 * 60);
    const normalizedDays = days.map((d) => String(d).trim().slice(0, 3).toLowerCase());
    const isWorkingDay = normalizedDays.includes(currentDay.toLowerCase());
    const isWithinHours = currentMinutes >= startMinutes && currentMinutes < endMinutes;
    const isOpen = isWorkingDay && isWithinHours;

    return {
        isOpen,
        hoursLabel,
        daysLabel: days.join(', '),
        timezone,
        badgeText: isOpen
            ? 'Official Sector • Active'
            : `Official Sector • Hours: ${hoursLabel}`,
        detailedText: isOpen
            ? `Open • ${hoursLabel}`
            : `Hours: ${hoursLabel}`,
    };
};
