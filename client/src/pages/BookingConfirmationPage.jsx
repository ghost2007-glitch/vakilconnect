import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../services/AuthContext';
import { formatConsultationDate } from '../services/vakilService';

export default function BookingConfirmationPage() {
  const { state } = useLocation();
  const { user } = useAuth();
  const booking = state?.booking;

  if (!booking) {
    return (
      <main className="flex-1 max-w-3xl w-full mx-auto px-gutter-md sm:px-gutter-lg py-12 flex flex-col gap-gutter-lg">
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl shadow-sm flex flex-col items-start gap-gutter-md">
          <h1 className="font-headline text-headline-md text-light-primary">
            No active booking selected
          </h1>
          <p className="text-body-md text-light-on-surface-variant">
            View all your scheduled consultations in your Client Dashboard or browse verified advocates.
          </p>
          <div className="flex flex-wrap gap-gutter-sm">
            <Link
              to="/client/dashboard"
              className="px-gutter-lg py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
            >
              Go to Client Dashboard
            </Link>
            <Link
              to="/lawyers"
              className="px-gutter-md py-2 rounded border border-light-primary text-light-primary font-label text-label-lg hover:bg-light-surface-container-low"
            >
              Browse Advocates
            </Link>
          </div>
        </section>
      </main>
    );
  }

  const fullDateTimeDisplay =
    booking.fullDateTimeDisplay || `${formatConsultationDate(booking.date)} · ${booking.slot} IST`;
  const durationAndFee =
    booking.durationAndFee ||
    `${booking.durationMinutes || 30} minutes · ₹${(booking.fee || 1500).toLocaleString('en-IN')}`;

  return (
    <main className="flex-1 max-w-3xl w-full mx-auto px-gutter-md sm:px-gutter-lg py-12 flex flex-col gap-gutter-lg">
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg sm:p-gutter-xl shadow-sm flex flex-col gap-gutter-lg">
        <div className="flex flex-col items-start gap-gutter-sm pb-gutter-md border-b border-light-outline-variant">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-md">
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              check_circle
            </span>
            <span>Consultation Request Submitted</span>
          </span>
          <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-light-primary">
            Your consultation call is scheduled
          </h1>
          <p className="text-body-md text-light-on-surface-variant tabular-nums">
            Booking Reference:{' '}
            <span className="font-mono text-mono-sm text-light-primary">{booking.reference}</span>
          </p>
        </div>

        <div className="flex items-center gap-gutter-md p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant">
          <img
            src={booking.lawyerImage}
            alt={`Portrait of ${booking.lawyerName}`}
            className="w-16 h-16 rounded object-cover border border-light-outline-variant shrink-0"
          />
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-sm text-light-primary">
              {booking.lawyerName}
            </h2>
            <p className="text-body-sm text-light-on-surface-variant tabular-nums">
              {booking.lawyerPracticeLine}
            </p>
          </div>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          <div className="p-gutter-md rounded border border-light-outline-variant flex flex-col gap-gutter-xs">
            <dt className="font-label text-label-md text-light-on-surface-variant">Date &amp; Time</dt>
            <dd className="font-title text-title-md text-light-primary tabular-nums">
              {fullDateTimeDisplay}
            </dd>
          </div>
          <div className="p-gutter-md rounded border border-light-outline-variant flex flex-col gap-gutter-xs">
            <dt className="font-label text-label-md text-light-on-surface-variant">
              Duration &amp; Fee
            </dt>
            <dd className="font-title text-title-md text-light-primary tabular-nums">
              {durationAndFee}
            </dd>
          </div>
          <div className="p-gutter-md rounded border border-light-outline-variant flex flex-col gap-gutter-xs">
            <dt className="font-label text-label-md text-light-on-surface-variant">Client</dt>
            <dd className="font-title text-title-md text-light-primary">
              {user?.name || booking.clientName}
            </dd>
          </div>
          <div className="p-gutter-md rounded border border-light-outline-variant flex flex-col gap-gutter-xs">
            <dt className="font-label text-label-md text-light-on-surface-variant">Call Format</dt>
            <dd className="font-title text-title-md text-light-primary">
              {booking.callFormat || 'Encrypted Video Consultation'}
            </dd>
          </div>
        </dl>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm pt-gutter-sm">
          <Link
            to="/client/dashboard"
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-light-primary text-light-on-primary font-label text-label-lg transition-colors duration-state-change hover:bg-light-primary-container"
          >
            <span>View in Client Dashboard</span>
          </Link>
          <Link
            to="/lawyers"
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded border border-light-primary text-light-primary bg-light-surface-container-lowest font-label text-label-lg transition-colors duration-state-change hover:bg-light-surface-container-low"
          >
            <span>Browse More Advocates</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
