import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { BarVerifiedBadge } from '../components/Badge';
import api from '../services/api';
import { useAuth } from '../services/AuthContext';
import {
  formatConsultationDate,
  formatSlotTimeIST,
  getTomorrowDateStr,
} from '../services/vakilService';

export default function LawyerProfilePage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const [lawyer, setLawyer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedDate, setSelectedDate] = useState(getTomorrowDateStr);
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(true);
  const [isDayOff, setIsDayOff] = useState(false);
  const [dayOffReason, setDayOffReason] = useState('');
  const [selectedSlotStart, setSelectedSlotStart] = useState('');

  const [matterNote, setMatterNote] = useState('');
  const [bookingError, setBookingError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    api
      .get(`/lawyers/${slug || 'arjun-mehta'}`)
      .then(({ data }) => {
        if (active) setLawyer(data.lawyer);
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
  }, [slug]);

  const fetchSlots = useCallback(async () => {
    setSlotsLoading(true);
    try {
      const { data } = await api.get(`/lawyers/${slug || 'arjun-mehta'}/slots`, {
        params: { date: selectedDate },
      });
      const nextSlots = data.slots || [];
      setSlots(nextSlots);
      setIsDayOff(Boolean(data.isDayOff));
      setDayOffReason(data.reason || '');

      setSelectedSlotStart((prev) => {
        const stillAvailable = nextSlots.find((s) => s.slotStart === prev && s.available);
        if (stillAvailable) return prev;
        const firstAvailable = nextSlots.find((s) => s.available);
        return firstAvailable ? firstAvailable.slotStart : '';
      });
    } catch {
      setSlots([]);
      setSelectedSlotStart('');
    } finally {
      setSlotsLoading(false);
    }
  }, [slug, selectedDate]);

  useEffect(() => {
    fetchSlots();
  }, [fetchSlots]);

  const isNonClientLoggedIn = isAuthenticated && user?.role !== 'client';

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    if (submitting) return;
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

    if (!selectedSlotStart) {
      setBookingError('Please select an available consultation slot.');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post('/bookings', {
        lawyerId: lawyer.userId || lawyer.id,
        slotStart: selectedSlotStart,
        matterSummary: matterNote.trim(),
      });
      navigate('/client/bookings', { state: { newBooking: data.booking } });
    } catch (err) {
      const status = err.response?.status;
      const message =
        err.response?.data?.message || 'Unable to confirm consultation call. Please try another slot.';
      setBookingError(message);

      if (status === 409) {
        await fetchSlots();
      }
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
                className="px-gutter-sm py-2.5 rounded bg-light-error-container text-light-on-error-container text-body-sm font-label"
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
                min={new Date().toISOString().slice(0, 10)}
                value={selectedDate}
                onChange={(e) => {
                  setBookingError('');
                  setSelectedDate(e.target.value);
                }}
                required
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-light-primary">
                  Available time slots (IST)
                </span>
                <button
                  type="button"
                  onClick={fetchSlots}
                  disabled={slotsLoading}
                  className="font-label text-label-sm text-light-secondary hover:underline disabled:opacity-50"
                >
                  Refresh
                </button>
              </div>

              {slotsLoading ? (
                <div className="py-4 text-center text-body-sm text-light-on-surface-variant">
                  Checking slot availability...
                </div>
              ) : isDayOff || slots.length === 0 ? (
                <div className="p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface-variant">
                  {dayOffReason || 'No consultation slots available on this date.'}
                </div>
              ) : (
                <div
                  className="grid grid-cols-2 gap-gutter-sm max-h-56 overflow-y-auto pr-1"
                  role="radiogroup"
                  aria-label="Available time slots"
                >
                  {slots.map((slot) => {
                    const label = formatSlotTimeIST(slot.slotStart);
                    const isBooked = !slot.available;
                    const isSelected = selectedSlotStart === slot.slotStart && slot.available;

                    if (isBooked) {
                      return (
                        <button
                          key={slot.slotStart}
                          type="button"
                          disabled
                          title="Already booked"
                          className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-variant text-light-on-surface-variant cursor-not-allowed tabular-nums line-through"
                        >
                          {label}
                        </button>
                      );
                    }

                    return (
                      <button
                        key={slot.slotStart}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => {
                          setBookingError('');
                          setSelectedSlotStart(slot.slotStart);
                        }}
                        className={
                          isSelected
                            ? 'px-3 py-2 rounded border-2 border-light-primary bg-light-surface-container-low font-label text-label-lg text-light-primary tabular-nums'
                            : 'px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-body-md text-light-on-surface tabular-nums hover:border-light-primary'
                        }
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              )}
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
              disabled={submitting || isNonClientLoggedIn || (isAuthenticated && !selectedSlotStart)}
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
                  ? 'Booking...'
                  : 'Confirm Consultation Call'}
              </span>
            </button>

            <p className="text-body-sm text-light-on-surface-variant text-center tabular-nums">
              {selectedSlotStart
                ? `Selected: ${formatConsultationDate(selectedDate)} · ${formatSlotTimeIST(
                    selectedSlotStart
                  )} IST`
                : 'Select an available slot to book'}
            </p>
          </form>
        </aside>
      </div>
    </main>
  );
}
