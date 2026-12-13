import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import LawyerProfile from '../models/LawyerProfile.js';

function parsePagination(query) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const rawLimit = Number.parseInt(query.limit, 10) || 10;
  const limit = Math.min(20, Math.max(1, rawLimit));
  return { page, limit, skip: (page - 1) * limit };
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

    if (typeof req.query.city === 'string' && req.query.city.trim() && req.query.city !== 'All Cities') {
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
      const escaped = req.query.search.trim().slice(0, 80).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [
        { name: regex },
        { city: regex },
        { courtsSummary: regex },
        { practiceAreas: regex },
      ];
    }

    const projection =
      'slug name barEnrolmentNo practiceAreas practiceAreaKeys city languages experienceYears courtsSummary consultationFee durationMinutes image';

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
      lawyers: lawyers.map((l) => ({ ...l, id: l._id.toString(), _id: undefined })),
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
    const { idOrSlug } = req.params;
    const isObjectId = mongoose.Types.ObjectId.isValid(idOrSlug);
    const query = isObjectId ? { _id: idOrSlug } : { slug: idOrSlug.toLowerCase() };

    const lawyer = await LawyerProfile.findOne(query)
      .select(
        'slug name barEnrolmentNo stateBarCouncil practiceAreas practiceAreaKeys profileTags city languages languagesDetailed experienceYears courtsSummary courtsList about consultationFee durationMinutes image experienceTimeline weeklyAvailability availableSlots verificationStatus'
      )
      .lean();

    if (!lawyer) {
      return res.status(404).json({ message: 'Advocate profile not found.' });
    }

    let bookedSlots = [];
    if (typeof req.query.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(req.query.date)) {
      const bookings = await Booking.find({
        lawyer: lawyer._id,
        date: req.query.date,
        status: { $in: ['Confirmed', 'Awaiting Confirmation'] },
      })
        .select('slot')
        .lean();
      bookedSlots = bookings.map((b) => b.slot);
    }

    return res.status(200).json({
      lawyer: {
        ...lawyer,
        id: lawyer._id.toString(),
        _id: undefined,
        bookedSlots,
      },
    });
  } catch (err) {
    return next(err);
  }
}
