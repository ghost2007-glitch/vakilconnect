import Booking from '../models/Booking.js';
import LawyerProfile from '../models/LawyerProfile.js';

function parsePagination(query) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const rawLimit = Number.parseInt(query.limit, 10) || 10;
  const limit = Math.min(20, Math.max(1, rawLimit));
  return { page, limit, skip: (page - 1) * limit };
}

function generateReference() {
  const rand = Math.floor(1000 + Math.random() * 9000);
  const stamp = String(Date.now()).slice(-3);
  return `VKC-2026-${rand}${stamp}`;
}

export async function createBooking(req, res, next) {
  try {
    const { lawyerId, date, slot, matterSummary } = req.body;

    const lawyer = await LawyerProfile.findById(lawyerId).lean();
    if (!lawyer || lawyer.verificationStatus !== 'Verified') {
      return res.status(404).json({ message: 'Verified advocate not found.' });
    }

    const booking = await Booking.create({
      reference: generateReference(),
      client: req.user._id,
      clientName: req.user.name,
      lawyer: lawyer._id,
      lawyerUser: lawyer.user,
      lawyerSlug: lawyer.slug,
      lawyerName: lawyer.name,
      lawyerSubtitle: `${lawyer.practiceAreas.join(' & ')} · ${lawyer.barEnrolmentNo}`,
      lawyerPracticeLine: `${lawyer.practiceAreas.join(' & ')} · Bar Enrolment: ${lawyer.barEnrolmentNo}`,
      lawyerImage: lawyer.image,
      practiceTopic: lawyer.practiceAreas[0] || 'Legal Consultation',
      date,
      slot,
      matterSummary,
      status: 'Awaiting Confirmation',
      fee: lawyer.consultationFee,
      durationMinutes: lawyer.durationMinutes,
      callFormat: 'Encrypted Video Consultation',
    });

    return res.status(201).json({ booking: booking.toJSON() });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        message: 'This time slot is already booked for the selected date.',
      });
    }
    return next(err);
  }
}

export async function getClientBookings(req, res, next) {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const filter = { client: req.user._id };

    const projection =
      'reference clientName lawyerSlug lawyerName lawyerSubtitle lawyerPracticeLine lawyerImage practiceTopic date slot matterSummary status fee durationMinutes callFormat createdAt';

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
          'reference clientName lawyerSlug lawyerName lawyerSubtitle lawyerPracticeLine lawyerImage practiceTopic date slot matterSummary status fee durationMinutes callFormat createdAt'
        )
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Booking.countDocuments(filter),
      Booking.countDocuments({
        client: req.user._id,
        status: { $in: ['Confirmed', 'Awaiting Confirmation'] },
      }),
      Booking.countDocuments({
        client: req.user._id,
        status: 'Completed',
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

    const { action, date, slot } = req.body;
    if (action === 'cancel') {
      booking.status = 'Cancelled';
    } else if (action === 'reschedule') {
      if (!date || !slot) {
        return res.status(400).json({
          message: 'Both date and slot are required to reschedule.',
        });
      }
      booking.date = date;
      booking.slot = slot;
      booking.status = 'Awaiting Confirmation';
    }

    await booking.save();
    return res.status(200).json({ booking: booking.toJSON() });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        message: 'Selected date and slot are already booked.',
      });
    }
    return next(err);
  }
}
