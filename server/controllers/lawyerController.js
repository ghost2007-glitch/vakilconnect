import mongoose from 'mongoose';
import Availability from '../models/Availability.js';
import Booking from '../models/Booking.js';
import LawyerProfile from '../models/LawyerProfile.js';
import {
  generateScheduleSlotsForDate,
  getUtcRangeForDate,
} from '../services/slotService.js';

function parsePagination(query) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const rawLimit = Number.parseInt(query.limit, 10) || 10;
  const limit = Math.min(20, Math.max(1, rawLimit));
  return { page, limit, skip: (page - 1) * limit };
}

async function resolveLawyerProfile(idOrSlug) {
  if (!idOrSlug) return null;
  const isObjectId = mongoose.Types.ObjectId.isValid(idOrSlug);
  const query = isObjectId
    ? { $or: [{ _id: idOrSlug }, { user: idOrSlug }] }
    : { slug: String(idOrSlug).toLowerCase() };

  return LawyerProfile.findOne(query)
    .select(
      'user slug name barEnrolmentNo stateBarCouncil practiceAreas practiceAreaKeys profileTags city languages languagesDetailed experienceYears courtsSummary courtsList about consultationFee durationMinutes image experienceTimeline weeklyAvailability verificationStatus'
    )
    .lean();
}

export async function listLawyers(req, res, next) {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const filter = { verificationStatus: 'Verified' };

    if (typeof req.query.practiceArea === 'string' && req.query.practiceArea.trim()) {
      const areas = req.query.practiceArea
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
      if (areas.length > 0) {
        filter.practiceAreaKeys = { $in: areas };
      }
    }

    if (
      typeof req.query.city === 'string' &&
      req.query.city.trim() &&
      req.query.city !== 'All Cities'
    ) {
      const cityTerm = req.query.city.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.city = new RegExp(`^${cityTerm}$`, 'i');
    }

    if (typeof req.query.language === 'string' && req.query.language.trim()) {
      const langs = req.query.language
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      if (langs.length > 0) {
        filter.languages = { $in: langs };
      }
    }

    const minExp = Number.parseInt(req.query.minExperience, 10);
    if (!Number.isNaN(minExp) && minExp > 0) {
      filter.experienceYears = { $gte: minExp };
    }

    if (typeof req.query.search === 'string' && req.query.search.trim()) {
      const escaped = req.query.search
        .trim()
        .slice(0, 80)
        .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [
        { name: regex },
        { city: regex },
        { courtsSummary: regex },
        { practiceAreas: regex },
      ];
    }

    const projection =
      'user slug name barEnrolmentNo practiceAreas practiceAreaKeys city languages experienceYears courtsSummary consultationFee durationMinutes image';

    const [lawyers, total] = await Promise.all([
      LawyerProfile.find(filter)
        .select(projection)
        .sort({ experienceYears: -1, name: 1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      LawyerProfile.countDocuments(filter),
    ]);

    return res.status(200).json({
      lawyers: lawyers.map((l) => ({
        ...l,
        id: l._id.toString(),
        userId: l.user?.toString(),
        _id: undefined,
        user: undefined,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getLawyerByIdOrSlug(req, res, next) {
  try {
    const lawyer = await resolveLawyerProfile(req.params.idOrSlug);

    if (!lawyer) {
      return res.status(404).json({ message: 'Advocate profile not found.' });
    }

    return res.status(200).json({
      lawyer: {
        ...lawyer,
        id: lawyer._id.toString(),
        userId: lawyer.user.toString(),
        _id: undefined,
        user: undefined,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getLawyerSlots(req, res, next) {
  try {
    const date = typeof req.query.date === 'string' ? req.query.date.trim() : '';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ message: 'Query parameter date (YYYY-MM-DD) is required.' });
    }

    const lawyer = await resolveLawyerProfile(req.params.id);
    if (!lawyer || lawyer.verificationStatus !== 'Verified') {
      return res.status(404).json({ message: 'Verified advocate not found.' });
    }

    const availability = await Availability.findOne({ lawyer: lawyer.user }).lean();
    if (!availability) {
      return res.status(200).json({
        date,
        lawyerId: lawyer.user.toString(),
        isDayOff: false,
        slots: [],
      });
    }

    const { isDayOff, reason, slots: scheduledSlots } = generateScheduleSlotsForDate(
      availability,
      date
    );

    if (isDayOff || scheduledSlots.length === 0) {
      return res.status(200).json({
        date,
        lawyerId: lawyer.user.toString(),
        isDayOff: Boolean(isDayOff),
        reason: reason || null,
        slots: [],
      });
    }

    const nowMs = Date.now();
    const futureSlots = scheduledSlots.filter((s) => new Date(s.slotStart).getTime() > nowMs);

    const { startUtc, endUtc } = getUtcRangeForDate(date, availability.timezoneOffsetMinutes ?? 330);
    const activeBookings = await Booking.find({
      lawyer: lawyer.user,
      isActive: true,
      slotStart: { $gte: startUtc, $lt: endUtc },
    })
      .select('slotStart')
      .lean();

    const bookedTimes = new Set(activeBookings.map((b) => new Date(b.slotStart).getTime()));

    const slots = futureSlots.map((slot) => {
      const booked = bookedTimes.has(new Date(slot.slotStart).getTime());
      return {
        slotStart: slot.slotStart,
        slotEnd: slot.slotEnd,
        durationMinutes: slot.durationMinutes,
        available: !booked,
      };
    });

    return res.status(200).json({
      date,
      lawyerId: lawyer.user.toString(),
      isDayOff: false,
      slots,
    });
  } catch (err) {
    return next(err);
  }
}
