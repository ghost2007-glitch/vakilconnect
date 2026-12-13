import {
  LAWYERS,
  PRACTICE_AREAS,
  CITIES,
  LANGUAGES,
  INITIAL_UPCOMING_BOOKINGS,
  INITIAL_PAST_BOOKINGS,
  INITIAL_LAWYER_REQUESTS,
  INITIAL_WEEKLY_AVAILABILITY,
  INITIAL_VERIFICATION_QUEUE,
} from './mockData';

export function getPracticeAreas() {
  return PRACTICE_AREAS;
}

export function getCities() {
  return CITIES;
}

export function getLanguages() {
  return LANGUAGES;
}

export function getAllLawyers() {
  return LAWYERS;
}

export function getLawyerBySlug(slug) {
  return LAWYERS.find((lawyer) => lawyer.slug === slug) || LAWYERS[0];
}

export function filterLawyers({
  practiceAreas = [],
  city = '',
  languages = [],
  minExperience = 0,
}) {
  return LAWYERS.filter((lawyer) => {
    if (practiceAreas.length > 0) {
      const matchesArea = practiceAreas.some((area) =>
        lawyer.practiceAreaKeys.includes(area)
      );
      if (!matchesArea) return false;
    }

    if (city && city !== 'All Cities') {
      const normalizedCity = city.toLowerCase();
      if (
        lawyer.city.toLowerCase() !== normalizedCity &&
        lawyer.citySlug.toLowerCase() !== normalizedCity
      ) {
        return false;
      }
    }

    if (languages.length > 0) {
      const matchesLanguage = languages.some((lang) =>
        lawyer.languages.includes(lang)
      );
      if (!matchesLanguage) return false;
    }

    if (minExperience > 0 && lawyer.experienceYears < minExperience) {
      return false;
    }

    return true;
  });
}

export function formatConsultationDate(isoDate) {
  if (!isoDate) return 'Mon, 14 Dec 2026';
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatShortDate(isoDate) {
  if (!isoDate) return '14 Dec 2026';
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function createBookingRecord({ lawyer, date, time, summary }) {
  const reference = `VKC-2026-${Math.floor(8500 + Math.random() * 1400)}`;
  const formattedFullDate = formatConsultationDate(date);
  const formattedShortDate = formatShortDate(date);
  return {
    id: reference,
    reference,
    lawyerSlug: lawyer.slug,
    lawyerName: lawyer.name,
    lawyerSubtitle: `${lawyer.practiceAreas.join(' & ')} · ${lawyer.barEnrolmentNo}`,
    lawyerBarNo: lawyer.barEnrolmentNo,
    lawyerPracticeLine: `${lawyer.practiceAreas.map((p) => p.replace(' Law', '')).join(' & ')} Law · Bar Enrolment: ${lawyer.barEnrolmentNo}`,
    lawyerImage: lawyer.image,
    status: 'Confirmed',
    dateTimeDisplay: `${formattedShortDate} · ${time}`,
    fullDateTimeDisplay: `${formattedFullDate} · ${time} IST`,
    durationAndFee: `${lawyer.durationMinutes} minutes · ₹${lawyer.consultationFee.toLocaleString('en-IN')}`,
    clientName: 'Siddharth Rao',
    callFormat: 'Encrypted Video Consultation',
    summary: summary || '',
  };
}

export function getDefaultBookingConfirmation() {
  return {
    reference: 'VKC-2026-8419',
    lawyerSlug: 'arjun-mehta',
    lawyerName: 'Adv. Arjun Mehta',
    lawyerPracticeLine: 'Corporate & Property Law · Bar Enrolment: D/1842/2011',
    lawyerImage: '/images/lawyer_arjun_mehta.jpg',
    fullDateTimeDisplay: 'Mon, 14 Dec 2026 · 11:30 AM IST',
    durationAndFee: '30 minutes · ₹1,500',
    clientName: 'Siddharth Rao',
    callFormat: 'Encrypted Video Consultation',
  };
}

export function getInitialClientBookings() {
  return {
    upcoming: INITIAL_UPCOMING_BOOKINGS,
    past: INITIAL_PAST_BOOKINGS,
  };
}

export function getInitialLawyerWorkspace() {
  return {
    requests: INITIAL_LAWYER_REQUESTS,
    availability: INITIAL_WEEKLY_AVAILABILITY,
    profile: {
      city: 'New Delhi',
      courts: 'High Court of Delhi, NCLT, Delhi District Courts',
      languages: 'English, Hindi',
      bio: 'Adv. Arjun Mehta advises founders, family businesses, and property owners on commercial contracts, shareholder disputes, and real estate title due diligence.',
    },
  };
}

export function getInitialVerificationQueue() {
  return INITIAL_VERIFICATION_QUEUE;
}
