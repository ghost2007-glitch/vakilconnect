import { CITIES, LANGUAGES, PRACTICE_AREAS } from './mockData';

export function getPracticeAreas() {
  return PRACTICE_AREAS;
}

export function getCities() {
  return CITIES;
}

export function getLanguages() {
  return LANGUAGES;
}

export function getTomorrowDateStr() {
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(tomorrow);
}

export function formatConsultationDate(isoDate) {
  if (!isoDate) return '';
  const parsed = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-GB', {
    timeZone: 'UTC',
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatSlotTimeIST(isoTimestamp) {
  if (!isoTimestamp) return '';
  const parsed = new Date(isoTimestamp);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toLocaleTimeString('en-US', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatSlotDateIST(isoTimestamp) {
  if (!isoTimestamp) return '';
  const parsed = new Date(isoTimestamp);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toLocaleDateString('en-GB', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatSlotDateTimeIST(isoTimestamp) {
  if (!isoTimestamp) return '';
  return `${formatSlotDateIST(isoTimestamp)} · ${formatSlotTimeIST(isoTimestamp)} IST`;
}
