import Booking from '../models/Booking.js';

const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;
const CLEANUP_INTERVAL_MS = 15 * 60 * 1000;

export async function expireStalePendingBookings() {
  const cutoff = new Date(Date.now() - TWENTY_FOUR_HOURS_MS);
  const result = await Booking.updateMany(
    {
      status: 'pending',
      isActive: true,
      createdAt: { $lte: cutoff },
    },
    {
      $set: {
        status: 'cancelled',
        isActive: false,
      },
    }
  );
  if (result.modifiedCount > 0) {
    console.log(`Expired ${result.modifiedCount} pending booking(s) older than 24 hours.`);
  }
  return result.modifiedCount;
}

export function startBookingExpirationJob() {
  expireStalePendingBookings().catch((err) => {
    console.error('Initial pending-booking cleanup error:', err.message);
  });

  const timer = setInterval(() => {
    expireStalePendingBookings().catch((err) => {
      console.error('Scheduled pending-booking cleanup error:', err.message);
    });
  }, CLEANUP_INTERVAL_MS);

  timer.unref();
  return timer;
}
