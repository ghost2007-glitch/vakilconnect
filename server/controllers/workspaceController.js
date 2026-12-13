import Availability from '../models/Availability.js';
import Booking from '../models/Booking.js';
import LawyerProfile from '../models/LawyerProfile.js';

function parsePagination(query) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const rawLimit = Number.parseInt(query.limit, 10) || 10;
  const limit = Math.min(20, Math.max(1, rawLimit));
  return { page, limit, skip: (page - 1) * limit };
}

const VALID_LAWYER_TRANSITIONS = {
  pending: new Set(['confirmed', 'cancelled']),
  confirmed: new Set(['completed', 'cancelled']),
  completed: new Set([]),
  cancelled: new Set([]),
};

export async function getLawyerDashboard(req, res, next) {
  try {
    const { page, limit, skip } = parsePagination(req.query);

    const [profile, availability, requests, totalRequests, pendingCount] = await Promise.all([
      LawyerProfile.findOne({ user: req.user._id })
        .select(
          'slug name barEnrolmentNo stateBarCouncil practiceAreas city languages courtsList courtsSummary about image verificationStatus'
        )
        .lean(),
      Availability.findOne({ lawyer: req.user._id })
        .select('weeklySchedule exceptions timezoneOffsetMinutes')
        .lean(),
      Booking.find({ lawyer: req.user._id })
        .select('reference clientName practiceTopic slotStart slotEnd matterSummary status isActive meetingLink createdAt')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Booking.countDocuments({ lawyer: req.user._id }),
      Booking.countDocuments({
        lawyer: req.user._id,
        status: 'pending',
        isActive: true,
      }),
    ]);

    return res.status(200).json({
      role: 'lawyer',
      message: 'Lawyer dashboard verified via httpOnly JWT & RBAC.',
      user: req.user.toSafeObject(),
      profile: profile ? { ...profile, id: profile._id.toString(), _id: undefined } : null,
      availability: availability
        ? {
            weeklySchedule: availability.weeklySchedule || [],
            exceptions: availability.exceptions || [],
          }
        : null,
      requests: requests.map((r) => ({ ...r, id: r._id.toString(), _id: undefined })),
      summary: {
        pendingRequests: pendingCount,
        activeWeeklyDays:
          availability?.weeklySchedule?.filter((d) => d.enabled).length || 0,
      },
      pagination: {
        page,
        limit,
        total: totalRequests,
        totalPages: Math.max(1, Math.ceil(totalRequests / limit)),
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getLawyerRequests(req, res, next) {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const filter = { lawyer: req.user._id };

    const [requests, total] = await Promise.all([
      Booking.find(filter)
        .select('reference clientName practiceTopic slotStart slotEnd matterSummary status isActive meetingLink createdAt')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Booking.countDocuments(filter),
    ]);

    return res.status(200).json({
      requests: requests.map((r) => ({ ...r, id: r._id.toString(), _id: undefined })),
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

export async function updateLawyerRequest(req, res, next) {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking request not found.' });
    }

    if (booking.lawyer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: 'Forbidden: you can only respond to your own consultation requests.',
      });
    }

    const nextStatus = req.body.status;
    const allowed = VALID_LAWYER_TRANSITIONS[booking.status];
    if (!allowed || !allowed.has(nextStatus)) {
      return res.status(400).json({
        message: `Invalid status transition from '${booking.status}' to '${nextStatus}'.`,
      });
    }

    booking.status = nextStatus;
    booking.isActive = nextStatus === 'pending' || nextStatus === 'confirmed';
    if (nextStatus === 'confirmed' && !booking.meetingLink) {
      booking.meetingLink = `https://meet.vakilconnect.demo/room/${booking.reference.toLowerCase()}`;
    }

    await booking.save();
    return res.status(200).json({ request: booking.toJSON() });
  } catch (err) {
    return next(err);
  }
}

export async function updateLawyerProfile(req, res, next) {
  try {
    const { city, courts, languages, about } = req.body;

    const courtsList = courts
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const languagesList = languages
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const profile = await LawyerProfile.findOneAndUpdate(
      { user: req.user._id },
      {
        $set: {
          city,
          courtsList: courtsList.length > 0 ? courtsList : [courts],
          courtsSummary: courtsList.slice(0, 2).join(' · ') || courts,
          languages: languagesList.length > 0 ? languagesList : [languages],
          languagesDetailed: (languagesList.length > 0 ? languagesList : [languages]).map(
            (l) => `${l} (Fluent)`
          ),
          about,
        },
      },
      { new: true, runValidators: true }
    );

    if (!profile) {
      return res.status(404).json({ message: 'Advocate profile not found for this account.' });
    }

    return res.status(200).json({ profile: profile.toJSON() });
  } catch (err) {
    return next(err);
  }
}

export async function updateLawyerAvailability(req, res, next) {
  try {
    const { weeklySchedule, exceptions } = req.body;

    const profile = await LawyerProfile.findOne({ user: req.user._id }).select('_id');
    if (!profile) {
      return res.status(404).json({ message: 'Advocate profile not found for this account.' });
    }

    const availability = await Availability.findOneAndUpdate(
      { lawyer: req.user._id },
      {
        $set: {
          lawyerProfile: profile._id,
          weeklySchedule,
          exceptions,
        },
      },
      { new: true, upsert: true, runValidators: true }
    );

    return res.status(200).json({ availability: availability.toJSON() });
  } catch (err) {
    return next(err);
  }
}

export async function getAdminDashboard(req, res, next) {
  try {
    const { page, limit, skip } = parsePagination(req.query);

    const [profiles, total, pendingCount] = await Promise.all([
      LawyerProfile.find({})
        .select(
          'name barEnrolmentNo stateBarCouncil practiceAreas city submittedDate verificationStatus slug'
        )
        .sort({ verificationStatus: 1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      LawyerProfile.countDocuments({}),
      LawyerProfile.countDocuments({ verificationStatus: 'Pending' }),
    ]);

    return res.status(200).json({
      role: 'admin',
      message: 'Admin verification dashboard verified via httpOnly JWT & RBAC.',
      user: req.user.toSafeObject(),
      summary: {
        awaitingVerification: pendingCount,
        totalAdvocates: total,
      },
      verifications: profiles.map((p) => ({
        id: p._id.toString(),
        name: p.name,
        slug: p.slug,
        barEnrolmentNo: p.barEnrolmentNo,
        stateBarCouncil: p.stateBarCouncil,
        practiceAndCity: `${(p.practiceAreas[0] || 'General').replace(' Law', '')} · ${p.city}`,
        submittedDate: p.submittedDate,
        status: p.verificationStatus,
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

export async function updateVerificationStatus(req, res, next) {
  try {
    const profile = await LawyerProfile.findByIdAndUpdate(
      req.params.id,
      { $set: { verificationStatus: req.body.verificationStatus } },
      { new: true, runValidators: true }
    );

    if (!profile) {
      return res.status(404).json({ message: 'Advocate verification record not found.' });
    }

    return res.status(200).json({
      verification: {
        id: profile._id.toString(),
        name: profile.name,
        barEnrolmentNo: profile.barEnrolmentNo,
        stateBarCouncil: profile.stateBarCouncil,
        practiceAndCity: `${(profile.practiceAreas[0] || 'General').replace(' Law', '')} · ${profile.city}`,
        submittedDate: profile.submittedDate,
        status: profile.verificationStatus,
      },
    });
  } catch (err) {
    return next(err);
  }
}
