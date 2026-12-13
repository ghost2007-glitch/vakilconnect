import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { BarVerifiedBadge } from '../components/Badge';
import api from '../services/api';
import { useAuth } from '../services/AuthContext';
import { formatConsultationDate } from '../services/vakilService';

export default function LawyerProfilePage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const [lawyer, setLawyer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedDate, setSelectedDate] = useState('2026-12-20');
  const [selectedTime, setSelectedTime] = useState('11:30 AM');
  const [matterNote, setMatterNote] = useState('');
  const [bookingError, setBookingError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    api
      .get(`/lawyers/${slug || 'arjun-mehta'}`, { params: { date: selectedDate } })
      .then(({ data }) => {
        if (!active) return;
        const fetched = data.lawyer;
        setLawyer(fetched);

        const booked = new Set(fetched.bookedSlots || []);
        const firstOpen = (fetched.availableSlots || []).find((slot) => !booked.has(slot));
        if (firstOpen && (booked.has(selectedTime) || !(fetched.availableSlots || []).includes(selectedTime))) {
          setSelectedTime(firstOpen);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || 'Unable to load advocate profile.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug, selectedDate]);

  const isNonClientLoggedIn = isAuthenticated && user?.role !== 'client';

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    setBookingError('');

    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/lawyers/${lawyer.slug}` } } });
      return;
    }

    if (user?.role !== 'client') {
      setBookingError(
        `Signed in as ${user.role}. Consultation bookings can only be placed from a Client account.`
      );
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post('/bookings', {
        lawyerId: lawyer.id,
        date: selectedDate,
        slot: selectedTime,
        matterSummary: matterNote.trim(),
      });
      navigate('/client/booking-confirmation', { state: { booking: data.booking } });
    } catch (err) {
      setBookingError(
        err.response?.data?.message || 'Unable to confirm consultation call. Please try another slot.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-gutter-xl">
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl text-body-md text-light-on-surface-variant">
          Loading advocate profile...
        </div>
      </main>
    );
  }

  if (error || !lawyer) {
    return (
      <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-gutter-xl">
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl text-body-md text-light-error">
          {error || 'Advocate profile not found.'}
        </div>
      </main>
    );
  }

  const bookedSet = new Set(lawyer.bookedSlots || []);
  const slots = lawyer.availableSlots || ['10:00 AM', '11:30 AM', '03:00 PM', '04:30 PM', '06:00 PM'];

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-gutter-xl">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        {/* Left Column: Profile Details */}
        <div className="lg:col-span-8 flex flex-col gap-gutter-lg">
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col sm:flex-row gap-gutter-lg items-start">
            <img
              src={lawyer.image}
              alt={`Portrait of ${lawyer.name}`}
              className="w-28 h-28 sm:w-32 sm:h-32 rounded-md object-cover border border-light-outline-variant shrink-0"
            />
            <div className="flex flex-col gap-gutter-sm flex-1">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-primary">
                  {lawyer.name}
                </h1>
                <BarVerifiedBadge label={`Bar Verified · ${lawyer.barEnrolmentNo}`} size="md" />
              </div>
              <p className="text-body-lg text-light-on-surface-variant tabular-nums">
                {lawyer.experienceYears} years in practice · {lawyer.city}
              </p>
              <div className="flex flex-wrap gap-gutter-xs pt-gutter-xs">
                {(lawyer.profileTags || lawyer.practiceAreas || []).map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 rounded bg-light-surface-container-low text-light-primary font-label text-label-md"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </section>

          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
            <h2 className="font-headline text-headline-sm text-light-primary">About</h2>
            <p className="text-body-md text-light-on-surface leading-relaxed max-w-prose text-pretty">
              {lawyer.about}
            </p>
          </section>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-lg">
            <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
              <h2 className="font-headline text-headline-sm text-light-primary">
                Courts practiced in
              </h2>
              <ul className="flex flex-col gap-gutter-sm text-body-md text-light-on-surface">
                {(lawyer.courtsList || []).map((court) => (
                  <li key={court} className="flex items-center gap-gutter-sm">
                    <span
                      className="material-symbols-outlined text-light-secondary text-title-md"
                      aria-hidden="true"
                    >
                      account_balance
                    </span>
                    <span>{court}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
              <h2 className="font-headline text-headline-sm text-light-primary">Languages</h2>
              <ul className="flex flex-col gap-gutter-sm text-body-md text-light-on-surface">
                {(lawyer.languagesDetailed || lawyer.languages || []).map((lang) => (
                  <li key={lang} className="flex items-center gap-gutter-sm">
                    <span
                      className="material-symbols-outlined text-light-secondary text-title-md"
                      aria-hidden="true"
                    >
                      translate
                    </span>
                    <span>{lang}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {lawyer.experienceTimeline?.length > 0 && (
            <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <h2 className="font-headline text-headline-sm text-light-primary">
                Experience timeline
              </h2>
              <ol className="flex flex-col gap-gutter-lg border-l-2 border-light-outline-variant pl-gutter-lg ml-2">
                {lawyer.experienceTimeline.map((entry) => (
                  <li key={entry.period} className="relative flex flex-col gap-gutter-xs">
                    <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
                      {entry.period}
                    </span>
                    <h3 className="font-title text-title-md text-light-primary">{entry.role}</h3>
                    <p className="text-body-md text-light-on-surface-variant">
                      {entry.description}
                    </p>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>

        {/* Right Column: Sticky Book a Call Panel */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24">
          <form
            onSubmit={handleConfirmBooking}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
          >
            <div className="flex flex-col gap-gutter-xs pb-gutter-sm border-b border-light-outline-variant">
              <h2 className="font-headline text-headline-sm text-light-primary">Book a call</h2>
              <p className="text-body-sm text-light-on-surface-variant tabular-nums">
                {lawyer.durationMinutes}-minute video or phone consultation · ₹
                {lawyer.consultationFee.toLocaleString('en-IN')}
              </p>
            </div>

            {bookingError && (
              <div
                role="alert"
                className="px-gutter-sm py-2 rounded bg-light-error-container text-light-on-error-container text-body-sm font-label"
              >
                {bookingError}
              </div>
            )}

            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="consult-date" className="font-label text-label-md text-light-primary">
                Select date
              </label>
              <input
                id="consult-date"
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                required
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-primary">
                Available time slots (IST)
              </span>
              <div
                className="grid grid-cols-2 gap-gutter-sm"
                role="radiogroup"
                aria-label="Available time slots"
              >
                {slots.map((slot) => {
                  const isBooked = bookedSet.has(slot);
                  const isSelected = selectedTime === slot && !isBooked;

                  if (isBooked) {
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled
                        className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-variant text-light-on-surface-variant cursor-not-allowed tabular-nums line-through"
                      >
                        {slot}
                      </button>
                    );
                  }

                  return (
                    <button
                      key={slot}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setSelectedTime(slot)}
                      className={
                        isSelected
                          ? 'px-3 py-2 rounded border-2 border-light-primary bg-light-surface-container-low font-label text-label-lg text-light-primary tabular-nums'
                          : 'px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-body-md text-light-on-surface tabular-nums hover:border-light-primary'
                      }
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="matter-note" className="font-label text-label-md text-light-primary">
                Brief matter summary (optional)
              </label>
              <textarea
                id="matter-note"
                rows={2}
                maxLength={500}
                value={matterNote}
                onChange={(e) => setMatterNote(e.target.value)}
                placeholder="e.g., Review of commercial lease agreement"
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || isNonClientLoggedIn || bookedSet.has(selectedTime)}
              className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-light-primary text-light-on-primary font-label text-label-lg transition-colors duration-state-change hover:bg-light-primary-container disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                calendar_today
              </span>
              <span>
                {!isAuthenticated
                  ? 'Sign in as Client to Book'
                  : isNonClientLoggedIn
                  ? 'Client Account Required'
                  : submitting
                  ? 'Confirming...'
                  : 'Confirm Consultation Call'}
              </span>
            </button>

            <p className="text-body-sm text-light-on-surface-variant text-center tabular-nums">
              Selected: {formatConsultationDate(selectedDate)} · {selectedTime} IST
            </p>
          </form>
        </aside>
      </div>
    </main>
  );
}
