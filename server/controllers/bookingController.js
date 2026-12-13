import Availability from '../models/Availability.js';
import Booking from '../models/Booking.js';
import LawyerProfile from '../models/LawyerProfile.js';
import {
  generateScheduleSlotsForDate,
  getLocalDateStringFromUtc,
} from '../services/slotService.js';

function parsePagination(query) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const rawLimit = Number.parseInt(query.limit, 10) || 10;
  const limit = Math.min(20, Math.max(1, rawLimit));
  return { page, limit, skip: (page - 1) * limit };
}

function generateReference() {
  const rand = Math.floor(1000 + Math.random() * 9000);
  const stamp = String(Date.now()).slice(-4);
  return `VKC-2026-${rand}${stamp}`;
}

async function resolveVerifiedSlotForLawyer(lawyerUserId, slotStartIso) {
  const slotStartDate = new Date(slotStartIso);
  if (Number.isNaN(slotStartDate.getTime())) {
    return { errorStatus: 400, errorMessage: 'Invalid slotStart timestamp.' };
  }

  if (slotStartDate.getTime() <= Date.now()) {
    return { errorStatus: 400, errorMessage: 'Cannot book a consultation slot in the past.' };
  }

  const availability = await Availability.findOne({ lawyer: lawyerUserId }).lean();
  if (!availability) {
    return {
      errorStatus: 400,
      errorMessage: 'Advocate has not configured consultation availability.',
    };
  }

  const localDate = getLocalDateStringFromUtc(
    slotStartDate,
    availability.timezoneOffsetMinutes ?? 330
  );
  const { isDayOff, slots } = generateScheduleSlotsForDate(availability, localDate);

  if (isDayOff || slots.length === 0) {
    return {
      errorStatus: 400,
      errorMessage: 'Selected date is unavailable in the advocate schedule.',
    };
  }

  const matched = slots.find(
    (s) => new Date(s.slotStart).getTime() === slotStartDate.getTime()
  );
  if (!matched) {
    return {
      errorStatus: 400,
      errorMessage: 'Selected time is not an offered slot in the advocate schedule.',
    };
  }

  return {
    slotStartDate,
    slotEndDate: new Date(matched.slotEnd),
    durationMinutes: matched.durationMinutes,
  };
}

export async function createBooking(req, res, next) {
  try {
    const { lawyerId, slotStart, matterSummary } = req.body;

    const lawyer = await LawyerProfile.findOne({
      $or: [{ _id: lawyerId }, { user: lawyerId }],
    }).lean();

    if (!lawyer || lawyer.verificationStatus !== 'Verified') {
      return res.status(404).json({ message: 'Verified advocate not found.' });
    }

    if (lawyer.user.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot book a consultation with yourself.' });
    }

    const slotCheck = await resolveVerifiedSlotForLawyer(lawyer.user, slotStart);
    if (slotCheck.errorStatus) {
      return res.status(slotCheck.errorStatus).json({ message: slotCheck.errorMessage });
    }

    const reference = generateReference();
    const booking = await Booking.create({
      reference,
      client: req.user._id,
      lawyer: lawyer.user,
      lawyerProfile: lawyer._id,
      slotStart: slotCheck.slotStartDate,
      slotEnd: slotCheck.slotEndDate,
      status: 'pending',
      isActive: true,
      meetingLink: '',
      clientName: req.user.name,
      lawyerSlug: lawyer.slug,
      lawyerName: lawyer.name,
      lawyerSubtitle: `${lawyer.practiceAreas.join(' & ')} · ${lawyer.barEnrolmentNo}`,
      lawyerPracticeLine: `${lawyer.practiceAreas.join(' & ')} · Bar Enrolment: ${lawyer.barEnrolmentNo}`,
      lawyerImage: lawyer.image,
      practiceTopic: lawyer.practiceAreas[0] || 'Legal Consultation',
      matterSummary,
      fee: lawyer.consultationFee,
      durationMinutes: slotCheck.durationMinutes,
      callFormat: 'Encrypted Video Consultation',
    });

    return res.status(201).json({ booking: booking.toJSON() });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        message: 'This slot was just booked by someone else. Please choose another time.',
      });
    }
    return next(err);
  }
}

export async function cancelBooking(req, res, next) {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found.' });
    }

    const userId = req.user._id.toString();
    const isOwner =
      booking.client.toString() === userId || booking.lawyer.toString() === userId;

    if (!isOwner) {
      return res.status(403).json({
        message: 'Forbidden: only the client or advocate on this booking can cancel it.',
      });
    }

    if (booking.status !== 'pending' && booking.status !== 'confirmed') {
      return res.status(400).json({
        message: `Cannot cancel a booking that is already ${booking.status}.`,
      });
    }

    booking.status = 'cancelled';
    booking.isActive = false;
    await booking.save();

    return res.status(200).json({ booking: booking.toJSON() });
  } catch (err) {
    return next(err);
  }
}

export async function acceptBooking(req, res, next) {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found.' });
    }

    if (booking.lawyer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: 'Forbidden: you can only accept your own consultation requests.',
      });
    }

    if (booking.status !== 'pending') {
      return res.status(400).json({
        message: `Invalid status transition from '${booking.status}' to 'confirmed'.`,
      });
    }

    booking.status = 'confirmed';
    booking.isActive = true;
    if (!booking.meetingLink) {
      booking.meetingLink = `https://meet.vakilconnect.demo/room/${booking.reference.toLowerCase()}`;
    }
    await booking.save();

    return res.status(200).json({ booking: booking.toJSON() });
  } catch (err) {
    return next(err);
  }
}

export async function declineBooking(req, res, next) {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found.' });
    }

    if (booking.lawyer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: 'Forbidden: you can only decline your own consultation requests.',
      });
    }

    if (booking.status !== 'pending') {
      return res.status(400).json({
        message: `Invalid status transition from '${booking.status}' to 'cancelled'.`,
      });
    }

    booking.status = 'cancelled';
    booking.isActive = false;
    await booking.save();

    return res.status(200).json({ booking: booking.toJSON() });
  } catch (err) {
    return next(err);
  }
}

export async function completeBooking(req, res, next) {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found.' });
    }

    if (booking.lawyer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: 'Forbidden: you can only complete your own consultations.',
      });
    }

    if (booking.status !== 'confirmed') {
      return res.status(400).json({
        message: `Invalid status transition from '${booking.status}' to 'completed'.`,
      });
    }

    booking.status = 'completed';
    booking.isActive = false;
    await booking.save();

    return res.status(200).json({ booking: booking.toJSON() });
  } catch (err) {
    return next(err);
  }
}

export async function getClientBookings(req, res, next) {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const filter = { client: req.user._id };

    const projection =
      'reference clientName lawyerSlug lawyerName lawyerSubtitle lawyerPracticeLine lawyerImage practiceTopic slotStart slotEnd matterSummary status isActive meetingLink fee durationMinutes callFormat createdAt';

    const [bookings, total] = await Promise.all([
      Booking.find(filter)
        .select(projection)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Booking.countDocuments(filter),
    ]);

    return res.status(200).json({
      bookings: bookings.map((b) => ({ ...b, id: b._id.toString(), _id: undefined })),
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

export async function getClientDashboard(req, res, next) {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const filter = { client: req.user._id };

    const [bookings, total, upcomingCount, completedCount] = await Promise.all([
      Booking.find(filter)
        .select(
          'reference clientName lawyerSlug lawyerName lawyerSubtitle lawyerPracticeLine lawyerImage practiceTopic slotStart slotEnd matterSummary status isActive meetingLink fee durationMinutes callFormat createdAt'
        )
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Booking.countDocuments(filter),
      Booking.countDocuments({
        client: req.user._id,
        isActive: true,
      }),
      Booking.countDocuments({
        client: req.user._id,
        status: 'completed',
      }),
    ]);

    return res.status(200).json({
      role: 'client',
      message: 'Client dashboard verified via httpOnly JWT & RBAC.',
      user: req.user.toSafeObject(),
      summary: {
        upcomingConsultations: upcomingCount,
        completedConsultations: completedCount,
      },
      bookings: bookings.map((b) => ({ ...b, id: b._id.toString(), _id: undefined })),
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

export async function updateClientBooking(req, res, next) {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found.' });
    }

    if (booking.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: 'Forbidden: you can only modify your own bookings.',
      });
    }

    const { action, slotStart } = req.body;
    if (action === 'cancel') {
      if (booking.status !== 'pending' && booking.status !== 'confirmed') {
        return res.status(400).json({
          message: `Cannot cancel a booking that is already ${booking.status}.`,
        });
      }
      booking.status = 'cancelled';
      booking.isActive = false;
    } else if (action === 'reschedule') {
      if (!slotStart) {
        return res.status(400).json({
          message: 'slotStart is required to reschedule.',
        });
      }
      if (booking.status !== 'pending' && booking.status !== 'confirmed') {
        return res.status(400).json({
          message: `Cannot reschedule a booking that is ${booking.status}.`,
        });
      }
      const slotCheck = await resolveVerifiedSlotForLawyer(booking.lawyer, slotStart);
      if (slotCheck.errorStatus) {
        return res.status(slotCheck.errorStatus).json({ message: slotCheck.errorMessage });
      }
      booking.slotStart = slotCheck.slotStartDate;
      booking.slotEnd = slotCheck.slotEndDate;
      booking.status = 'pending';
      booking.isActive = true;
    }

    await booking.save();
    return res.status(200).json({ booking: booking.toJSON() });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        message: 'This slot was just booked by someone else. Please choose another time.',
      });
    }
    return next(err);
  }
}
