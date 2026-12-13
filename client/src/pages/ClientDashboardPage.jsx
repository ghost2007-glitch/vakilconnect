import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { StatusBadge } from '../components/Badge';
import api from '../services/api';
import { useAuth } from '../services/AuthContext';
import {
  formatSlotDateTimeIST,
  formatSlotTimeIST,
  getTomorrowDateStr,
} from '../services/vakilService';

export default function ClientDashboardPage({ view = 'dashboard' }) {
  const { user } = useAuth();
  const location = useLocation();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(() => {
    const created = location.state?.newBooking;
    if (created) {
      return `Consultation request ${created.reference} submitted with ${created.lawyerName} (status: ${created.status}).`;
    }
    return '';
  });

  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [rescheduleDate, setRescheduleDate] = useState(getTomorrowDateStr);
  const [rescheduleSlots, setRescheduleSlots] = useState([]);
  const [rescheduleSlotStart, setRescheduleSlotStart] = useState('');
  const [rescheduling, setRescheduling] = useState(false);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/client/dashboard', { params: { limit: 20 } });
      setBookings(data.bookings || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load bookings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  useEffect(() => {
    if (!rescheduleTarget) return;
    let active = true;
    api
      .get(`/lawyers/${rescheduleTarget.lawyerSlug}/slots`, {
        params: { date: rescheduleDate },
      })
      .then(({ data }) => {
        if (!active) return;
        const available = (data.slots || []).filter((s) => s.available);
        setRescheduleSlots(available);
        setRescheduleSlotStart(available[0]?.slotStart || '');
      })
      .catch(() => {
        if (active) {
          setRescheduleSlots([]);
          setRescheduleSlotStart('');
        }
      });
    return () => {
      active = false;
    };
  }, [rescheduleTarget, rescheduleDate]);

  const upcomingBookings = bookings.filter(
    (b) => b.status === 'confirmed' || b.status === 'pending'
  );
  const pastBookings = bookings.filter(
    (b) => b.status === 'completed' || b.status === 'cancelled'
  );

  const handleJoinCall = (booking) => {
    const linkInfo = booking.meetingLink ? ` Room: ${booking.meetingLink}` : '';
    setNotice(
      `Encrypted video consultation room ready for ${booking.reference} with ${booking.lawyerName}.${linkInfo}`
    );
  };

  const handleCancel = async (booking) => {
    setError('');
    try {
      const { data } = await api.patch(`/bookings/${booking.id}/cancel`);
      setBookings((prev) => prev.map((b) => (b.id === booking.id ? data.booking : b)));
      setNotice(`Consultation ${booking.reference} has been cancelled and the slot is released.`);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to cancel booking.');
    }
  };

  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    if (!rescheduleTarget || !rescheduleSlotStart || rescheduling) return;
    setError('');
    setRescheduling(true);
    try {
      const { data } = await api.patch(`/client/bookings/${rescheduleTarget.id}`, {
        action: 'reschedule',
        slotStart: rescheduleSlotStart,
      });
      setBookings((prev) => prev.map((b) => (b.id === rescheduleTarget.id ? data.booking : b)));
      setNotice(
        `Consultation ${rescheduleTarget.reference} rescheduled to ${formatSlotDateTimeIST(
          rescheduleSlotStart
        )}.`
      );
      setRescheduleTarget(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to reschedule consultation.');
    } finally {
      setRescheduling(false);
    }
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-gutter-xl flex flex-col gap-gutter-xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md pb-gutter-lg border-b border-light-outline-variant">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-primary">
            {view === 'bookings' ? 'My Bookings' : 'Client Dashboard'}
          </h1>
          <p className="text-body-md text-light-on-surface-variant">
            Welcome back, {user?.name || 'Client'} · Manage your upcoming and past legal
            consultation calls
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-md self-start sm:self-auto">
          <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
            verified_user
          </span>
          <span>Client Session Verified</span>
        </span>
      </div>

      {error && (
        <div
          role="alert"
          className="px-gutter-md py-3 rounded bg-light-error-container text-light-on-error-container text-body-sm font-label"
        >
          {error}
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="flex items-center justify-between gap-gutter-md px-gutter-md py-3 rounded-md bg-light-surface-container-low border border-gold text-light-primary text-body-md"
        >
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice('')}
            aria-label="Dismiss notification"
            className="text-light-on-surface-variant hover:text-light-primary"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>
      )}

      {rescheduleTarget && (
        <form
          onSubmit={handleRescheduleSubmit}
          className="bg-light-surface-container-lowest border border-gold rounded-md p-gutter-lg flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md"
        >
          <div className="flex flex-col sm:flex-row gap-gutter-md flex-1">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-primary">
                New Date ({rescheduleTarget.reference})
              </span>
              <input
                type="date"
                min={new Date().toISOString().slice(0, 10)}
                value={rescheduleDate}
                onChange={(e) => setRescheduleDate(e.target.value)}
                required
                className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-primary">
                Available Slot (IST)
              </span>
              <select
                value={rescheduleSlotStart}
                onChange={(e) => setRescheduleSlotStart(e.target.value)}
                required
                className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              >
                {rescheduleSlots.length > 0 ? (
                  rescheduleSlots.map((slot) => (
                    <option key={slot.slotStart} value={slot.slotStart}>
                      {formatSlotTimeIST(slot.slotStart)} IST
                    </option>
                  ))
                ) : (
                  <option value="">No slots available</option>
                )}
              </select>
            </label>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => setRescheduleTarget(null)}
              className="px-gutter-md py-2 rounded border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!rescheduleSlotStart || rescheduling}
              className="px-gutter-md py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-50"
            >
              {rescheduling ? 'Saving...' : 'Confirm New Slot'}
            </button>
          </div>
        </form>
      )}

      {/* Upcoming Bookings */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-md text-light-primary">Upcoming bookings</h2>
          <span
            role="status"
            className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-md tabular-nums"
          >
            {upcomingBookings.length}
          </span>
        </div>

        {loading ? (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg text-body-md text-light-on-surface-variant">
            Loading your bookings...
          </div>
        ) : upcomingBookings.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg items-stretch">
            {upcomingBookings.map((booking) => (
              <article
                key={booking.id}
                className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md"
              >
                <div className="flex items-start justify-between gap-gutter-md">
                  <div className="flex items-center gap-gutter-md">
                    <img
                      src={booking.lawyerImage}
                      alt={`Portrait of ${booking.lawyerName}`}
                      className="w-14 h-14 rounded object-cover border border-light-outline-variant shrink-0"
                    />
                    <div className="flex flex-col gap-gutter-xs">
                      <h3 className="font-headline text-headline-sm text-light-primary">
                        {booking.lawyerName}
                      </h3>
                      <p className="text-body-sm text-light-on-surface-variant">
                        {booking.lawyerSubtitle}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={booking.status} />
                </div>

                <div className="grid grid-cols-2 gap-gutter-sm p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant">
                  <div>
                    <span className="block font-label text-label-md text-light-on-surface-variant">
                      Date &amp; Time
                    </span>
                    <span className="font-title text-title-md text-light-primary tabular-nums">
                      {formatSlotDateTimeIST(booking.slotStart)}
                    </span>
                  </div>
                  <div>
                    <span className="block font-label text-label-md text-light-on-surface-variant">
                      Reference
                    </span>
                    <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                      {booking.reference}
                    </span>
                  </div>
                </div>

                {booking.status === 'confirmed' ? (
                  <footer className="flex items-center justify-end gap-gutter-sm pt-gutter-xs">
                    <button
                      type="button"
                      onClick={() => handleCancel(booking)}
                      className="px-gutter-md py-2 rounded border border-light-outline-variant text-light-error font-label text-label-lg hover:bg-light-error-container"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => setRescheduleTarget(booking)}
                      className="px-gutter-md py-2 rounded border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low"
                    >
                      Reschedule
                    </button>
                    <button
                      type="button"
                      onClick={() => handleJoinCall(booking)}
                      className="px-gutter-md py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
                    >
                      Join Call
                    </button>
                  </footer>
                ) : (
                  <footer className="flex items-center justify-end gap-gutter-sm pt-gutter-xs">
                    <button
                      type="button"
                      onClick={() => handleCancel(booking)}
                      className="px-gutter-md py-2 rounded border border-light-outline-variant text-light-error font-label text-label-lg hover:bg-light-error-container"
                    >
                      Cancel Request
                    </button>
                    <Link
                      to={`/lawyers/${booking.lawyerSlug}`}
                      className="px-gutter-md py-2 rounded border border-light-primary text-light-primary font-label text-label-lg hover:bg-light-surface-container-low"
                    >
                      View Profile
                    </Link>
                  </footer>
                )}
              </article>
            ))}
          </div>
        ) : (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg text-body-md text-light-on-surface-variant">
            No upcoming consultation calls scheduled.{' '}
            <Link to="/lawyers" className="text-light-primary font-label hover:underline">
              Browse verified advocates
            </Link>
            .
          </div>
        )}
      </section>

      {/* Past & Cancelled Bookings */}
      <section className="flex flex-col gap-gutter-md">
        <h2 className="font-headline text-headline-md text-light-primary">
          Past &amp; cancelled bookings
        </h2>

        <div className="w-full overflow-x-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-md">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                <th
                  scope="col"
                  className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant uppercase"
                >
                  Advocate
                </th>
                <th
                  scope="col"
                  className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant uppercase"
                >
                  Practice Area
                </th>
                <th
                  scope="col"
                  className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant uppercase"
                >
                  Date &amp; Time
                </th>
                <th
                  scope="col"
                  className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant uppercase"
                >
                  Status
                </th>
                <th
                  scope="col"
                  className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant uppercase text-right"
                >
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {pastBookings.length > 0 ? (
                pastBookings.map((booking) => (
                  <tr key={booking.id}>
                    <td className="px-gutter-md py-4 font-title text-title-md text-light-primary">
                      {booking.lawyerName}
                    </td>
                    <td className="px-gutter-md py-4 text-body-md text-light-on-surface-variant">
                      {booking.practiceTopic}
                    </td>
                    <td className="px-gutter-md py-4 text-body-md text-light-on-surface tabular-nums">
                      {formatSlotDateTimeIST(booking.slotStart)}
                    </td>
                    <td className="px-gutter-md py-4">
                      <StatusBadge status={booking.status} />
                    </td>
                    <td className="px-gutter-md py-4 text-right">
                      <Link
                        to={`/lawyers/${booking.lawyerSlug}`}
                        className="font-label text-label-lg text-light-primary hover:underline"
                      >
                        Book Follow-up
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={5}
                    className="px-gutter-md py-6 text-body-md text-light-on-surface-variant text-center"
                  >
                    No past or cancelled consultation calls recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
