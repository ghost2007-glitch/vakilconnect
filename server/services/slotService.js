const DAY_NAME_TO_NUM = {
  Sunday: 0,
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
  Saturday: 6,
};

const NUM_TO_DAY_NAME = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

function parseTimeToMinutes(hhmm) {
  const [hoursStr, minsStr] = hhmm.split(':');
  const hours = Number.parseInt(hoursStr, 10);
  const mins = Number.parseInt(minsStr, 10);
  if (Number.isNaN(hours) || Number.isNaN(mins)) return null;
  return hours * 60 + mins;
}

/**
 * Converts a calendar date (YYYY-MM-DD) + local minutes since midnight + timezone offset
 * into a UTC Date object.
 */
function localMinutesToUtcDate(dateStr, localMinutes, offsetMinutes = 330) {
  const [year, month, day] = dateStr.split('-').map((n) => Number.parseInt(n, 10));
  const utcMidnightMs = Date.UTC(year, month - 1, day, 0, 0, 0, 0);
  const targetMs = utcMidnightMs + (localMinutes - offsetMinutes) * 60 * 1000;
  return new Date(targetMs);
}

/**
 * Given a UTC Date and timezone offset (default IST +330 min), returns YYYY-MM-DD in that timezone.
 */
export function getLocalDateStringFromUtc(utcDate, offsetMinutes = 330) {
  const shifted = new Date(utcDate.getTime() + offsetMinutes * 60 * 1000);
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const d = String(shifted.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDayOfWeekFromDateString(dateStr) {
  const [year, month, day] = dateStr.split('-').map((n) => Number.parseInt(n, 10));
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

export function getDayNameFromNumber(num) {
  return NUM_TO_DAY_NAME[num] || 'Monday';
}

export function getDayNumberFromName(name) {
  return DAY_NAME_TO_NUM[name] ?? 1;
}

/**
 * Returns the UTC day window [startUtc, endUtc) for a YYYY-MM-DD date in the availability timezone.
 */
export function getUtcRangeForDate(dateStr, offsetMinutes = 330) {
  const startUtc = localMinutesToUtcDate(dateStr, 0, offsetMinutes);
  const endUtc = new Date(startUtc.getTime() + 24 * 60 * 60 * 1000);
  return { startUtc, endUtc };
}

/**
 * Generates all scheduled slot windows (in UTC) for a given Availability doc and YYYY-MM-DD date.
 */
export function generateScheduleSlotsForDate(availability, dateStr) {
  if (!availability || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return { isDayOff: false, slots: [] };
  }

  const exception = (availability.exceptions || []).find((ex) => ex.date === dateStr);
  if (exception?.isDayOff) {
    return { isDayOff: true, reason: exception.reason || 'Unavailable', slots: [] };
  }

  const dayOfWeek = getDayOfWeekFromDateString(dateStr);
  const dayRule = (availability.weeklySchedule || []).find((d) => d.dayOfWeek === dayOfWeek);

  if (!dayRule || !dayRule.enabled) {
    return { isDayOff: true, reason: 'Outside weekly consultation days', slots: [] };
  }

  const startMins = parseTimeToMinutes(dayRule.startTime);
  const endMins = parseTimeToMinutes(dayRule.endTime);
  const duration = dayRule.slotDurationMinutes || 30;
  const offset = availability.timezoneOffsetMinutes ?? 330;

  if (startMins === null || endMins === null || endMins <= startMins || duration < 15) {
    return { isDayOff: false, slots: [] };
  }

  const slots = [];
  for (let m = startMins; m + duration <= endMins; m += duration) {
    const slotStart = localMinutesToUtcDate(dateStr, m, offset);
    const slotEnd = new Date(slotStart.getTime() + duration * 60 * 1000);
    slots.push({
      slotStart: slotStart.toISOString(),
      slotEnd: slotEnd.toISOString(),
      durationMinutes: duration,
    });
  }

  return { isDayOff: false, slots };
}

/**
 * Parses legacy "10:00 AM – 06:00 PM" strings into { startTime: "10:00", endTime: "18:00" }
 */
export function parseHoursRangeTo24h(hoursStr) {
  if (!hoursStr || typeof hoursStr !== 'string') return null;
  const parts = hoursStr.split(/[-–]/).map((s) => s.trim());
  if (parts.length !== 2) return null;

  const to24h = (timeStr) => {
    const match = timeStr.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
    if (!match) return null;
    let h = Number.parseInt(match[1], 10);
    const min = Number.parseInt(match[2], 10);
    const period = match[3]?.toUpperCase();
    if (period === 'PM' && h < 12) h += 12;
    if (period === 'AM' && h === 12) h = 0;
    if (h < 0 || h > 23 || min < 0 || min > 59) return null;
    return `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
  };

  const startTime = to24h(parts[0]);
  const endTime = to24h(parts[1]);
  if (!startTime || !endTime) return null;
  return { startTime, endTime };
}
