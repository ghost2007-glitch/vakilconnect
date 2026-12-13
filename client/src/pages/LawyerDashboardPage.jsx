import { useCallback, useEffect, useState } from 'react';
import { BarVerifiedBadge, StatusBadge } from '../components/Badge';
import api from '../services/api';
import { useAuth } from '../services/AuthContext';
import { formatSlotDateTimeIST } from '../services/vakilService';

export default function LawyerDashboardPage({ section = 'all' }) {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [profileMeta, setProfileMeta] = useState(null);
  const [profileForm, setProfileForm] = useState({
    city: '',
    courts: '',
    languages: '',
    about: '',
  });
  const [weeklySchedule, setWeeklySchedule] = useState([]);
  const [exceptions, setExceptions] = useState([]);
  const [newDayOff, setNewDayOff] = useState('');
  const [newDayOffReason, setNewDayOffReason] = useState('Court holiday');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [profileSaved, setProfileSaved] = useState(false);
  const [availabilitySaved, setAvailabilitySaved] = useState(false);

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/lawyer/dashboard', { params: { limit: 20 } });
      setRequests(data.requests || []);
      if (data.profile) {
        setProfileMeta(data.profile);
        setProfileForm({
          city: data.profile.city || '',
          courts: (data.profile.courtsList || []).join(', '),
          languages: (data.profile.languages || []).join(', '),
          about: data.profile.about || '',
        });
      }
      if (data.availability) {
        setWeeklySchedule(data.availability.weeklySchedule || []);
        setExceptions(data.availability.exceptions || []);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load advocate workspace.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  const pendingCount = requests.filter((r) => r.status === 'pending').length;

  const handleBookingTransition = async (id, endpoint) => {
    setError('');
    try {
      const { data } = await api.patch(`/bookings/${id}/${endpoint}`);
      setRequests((prev) => prev.map((r) => (r.id === id ? data.booking : r)));
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update consultation request.');
    }
  };

  const updateDayField = (dayOfWeek, field, value) => {
    setWeeklySchedule((prev) =>
      prev.map((d) => (d.dayOfWeek === dayOfWeek ? { ...d, [field]: value } : d))
    );
    setAvailabilitySaved(false);
  };

  const handleAddException = () => {
    if (!newDayOff) return;
    if (exceptions.some((ex) => ex.date === newDayOff)) return;
    setExceptions((prev) => [
      ...prev,
      { date: newDayOff, isDayOff: true, reason: newDayOffReason.trim() || 'Day off' },
    ]);
    setNewDayOff('');
    setAvailabilitySaved(false);
  };

  const handleRemoveException = (dateStr) => {
    setExceptions((prev) => prev.filter((ex) => ex.date !== dateStr));
    setAvailabilitySaved(false);
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const { data } = await api.put('/lawyer/profile', profileForm);
      setProfileMeta(data.profile);
      setProfileSaved(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save profile changes.');
    }
  };

  const handleAvailabilitySave = async () => {
    setError('');
    try {
      const { data } = await api.put('/lawyer/availability', {
        weeklySchedule,
        exceptions,
      });
      setWeeklySchedule(data.availability.weeklySchedule || weeklySchedule);
      setExceptions(data.availability.exceptions || exceptions);
      setAvailabilitySaved(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update weekly availability.');
    }
  };

  const showRequests = section === 'all' || section === 'requests';
  const showProfile = section === 'all' || section === 'profile';
  const showAvailability = section === 'all' || section === 'availability';

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-gutter-xl flex flex-col gap-gutter-xl">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md pb-gutter-lg border-b border-light-outline-variant">
        <div className="flex items-center gap-gutter-md">
          <img
            src={profileMeta?.image || '/images/lawyer_arjun_mehta.jpg'}
            alt={`Portrait of ${user?.name || 'Advocate'}`}
            className="w-16 h-16 rounded-md object-cover border border-light-outline-variant shrink-0"
          />
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-primary">
                Advocate Workspace
              </h1>
              {profileMeta?.barEnrolmentNo && (
                <BarVerifiedBadge label={profileMeta.barEnrolmentNo} />
              )}
            </div>
            <p className="text-body-md text-light-on-surface-variant">
              Signed in as {user?.name || 'Advocate'} · Manage incoming consultation requests,
              weekly availability, and profile details
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-sm">
          {profileMeta?.verificationStatus && (
            <StatusBadge status={profileMeta.verificationStatus} />
          )}
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-md">
            <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
              verified_user
            </span>
            <span>Advocate Session Verified</span>
          </span>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="px-gutter-md py-3 rounded bg-light-error-container text-light-on-error-container text-body-sm font-label"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl text-body-md text-light-on-surface-variant">
          Loading advocate workspace...
        </div>
      ) : (
        <>
          {/* Incoming Booking Requests */}
          {showRequests && (
            <section className="flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-headline-md text-light-primary">
                  Consultation requests
                </h2>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-md tabular-nums">
                  {pendingCount} pending
                </span>
              </div>

              {requests.length > 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg items-stretch">
                  {requests.map((req) => (
                    <article
                      key={req.id}
                      className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md"
                    >
                      <div className="flex flex-col gap-gutter-sm">
                        <div className="flex items-center justify-between gap-gutter-sm">
                          <h3 className="font-title text-title-lg text-light-primary">
                            {req.clientName}
                          </h3>
                          <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                            {formatSlotDateTimeIST(req.slotStart)}
                          </span>
                        </div>
                        <p className="font-label text-label-md text-light-secondary">
                          {req.practiceTopic}
                        </p>
                        <p className="text-body-md text-light-on-surface-variant">
                          {req.matterSummary || 'Preliminary legal consultation request.'}
                        </p>
                      </div>
                      <footer className="pt-gutter-sm border-t border-light-outline-variant flex items-center justify-between gap-gutter-sm">
                        <StatusBadge status={req.status} />
                        <div className="flex items-center gap-gutter-sm">
                          {req.status === 'pending' && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleBookingTransition(req.id, 'decline')}
                                className="px-gutter-md py-2 rounded border border-light-error text-light-error font-label text-label-lg hover:bg-light-error-container"
                              >
                                Decline
                              </button>
                              <button
                                type="button"
                                onClick={() => handleBookingTransition(req.id, 'accept')}
                                className="px-gutter-lg py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
                              >
                                Accept Request
                              </button>
                            </>
                          )}
                          {req.status === 'confirmed' && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleBookingTransition(req.id, 'cancel')}
                                className="px-gutter-md py-2 rounded border border-light-outline-variant text-light-error font-label text-label-lg hover:bg-light-error-container"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => handleBookingTransition(req.id, 'complete')}
                                className="px-gutter-md py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
                              >
                                Mark Completed
                              </button>
                            </>
                          )}
                        </div>
                      </footer>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg text-body-md text-light-on-surface-variant">
                  No consultation requests received yet.
                </div>
              )}
            </section>
          )}

          {/* Profile Editor & Weekly Availability Editor */}
          {(showProfile || showAvailability) && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
              {showProfile && (
                <section
                  className={`${
                    showAvailability ? 'lg:col-span-5' : 'lg:col-span-8'
                  } bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md`}
                >
                  <div className="pb-gutter-sm border-b border-light-outline-variant">
                    <h2 className="font-headline text-headline-sm text-light-primary">
                      Profile editor
                    </h2>
                    <p className="text-body-sm text-light-on-surface-variant">
                      Update your practice summary, courts, and languages
                    </p>
                  </div>

                  <form onSubmit={handleProfileSave} className="flex flex-col gap-gutter-md">
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-md text-light-primary">
                        City of Practice
                      </span>
                      <input
                        type="text"
                        required
                        value={profileForm.city}
                        onChange={(e) => {
                          setProfileForm({ ...profileForm, city: e.target.value });
                          setProfileSaved(false);
                        }}
                        className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                      />
                    </label>

                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-md text-light-primary">
                        Courts Practiced In
                      </span>
                      <input
                        type="text"
                        required
                        value={profileForm.courts}
                        onChange={(e) => {
                          setProfileForm({ ...profileForm, courts: e.target.value });
                          setProfileSaved(false);
                        }}
                        className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                      />
                    </label>

                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-md text-light-primary">
                        Languages Spoken
                      </span>
                      <input
                        type="text"
                        required
                        value={profileForm.languages}
                        onChange={(e) => {
                          setProfileForm({ ...profileForm, languages: e.target.value });
                          setProfileSaved(false);
                        }}
                        className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                      />
                    </label>

                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-md text-light-primary">Biography</span>
                      <textarea
                        rows={3}
                        required
                        minLength={10}
                        value={profileForm.about}
                        onChange={(e) => {
                          setProfileForm({ ...profileForm, about: e.target.value });
                          setProfileSaved(false);
                        }}
                        className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                      />
                    </label>

                    <div className="flex items-center justify-between gap-gutter-sm">
                      {profileSaved ? (
                        <span className="text-body-sm text-success font-label">
                          Profile changes saved to database.
                        </span>
                      ) : (
                        <span />
                      )}
                      <button
                        type="submit"
                        className="px-gutter-lg py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
                      >
                        Save Profile Changes
                      </button>
                    </div>
                  </form>
                </section>
              )}

              {showAvailability && (
                <section
                  className={`${
                    showProfile ? 'lg:col-span-7' : 'lg:col-span-9'
                  } bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md`}
                >
                  <div className="pb-gutter-sm border-b border-light-outline-variant">
                    <h2 className="font-headline text-headline-sm text-light-primary">
                      Weekly availability &amp; days off
                    </h2>
                    <p className="text-body-sm text-light-on-surface-variant">
                      Configure recurring consultation hours (IST) and slot duration
                    </p>
                  </div>

                  <div className="flex flex-col divide-y divide-light-outline-variant">
                    {weeklySchedule.map((item) => (
                      <div
                        key={item.dayOfWeek}
                        className="py-3 flex flex-wrap items-center justify-between gap-gutter-sm"
                      >
                        <label
                          className={`flex items-center gap-gutter-sm font-title text-title-md cursor-pointer min-w-[130px] ${
                            item.enabled ? 'text-light-primary' : 'text-light-on-surface-variant'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={item.enabled}
                            onChange={(e) =>
                              updateDayField(item.dayOfWeek, 'enabled', e.target.checked)
                            }
                            className="rounded border-light-outline text-light-primary focus:ring-light-primary"
                          />
                          <span>{item.dayName}</span>
                        </label>

                        {item.enabled ? (
                          <div className="flex flex-wrap items-center gap-gutter-xs">
                            <input
                              type="time"
                              value={item.startTime}
                              onChange={(e) =>
                                updateDayField(item.dayOfWeek, 'startTime', e.target.value)
                              }
                              className="rounded border border-light-outline-variant px-2 py-1 text-body-sm tabular-nums"
                            />
                            <span className="text-light-on-surface-variant">–</span>
                            <input
                              type="time"
                              value={item.endTime}
                              onChange={(e) =>
                                updateDayField(item.dayOfWeek, 'endTime', e.target.value)
                              }
                              className="rounded border border-light-outline-variant px-2 py-1 text-body-sm tabular-nums"
                            />
                            <select
                              value={item.slotDurationMinutes}
                              onChange={(e) =>
                                updateDayField(
                                  item.dayOfWeek,
                                  'slotDurationMinutes',
                                  Number(e.target.value)
                                )
                              }
                              className="rounded border border-light-outline-variant px-2 py-1 text-body-sm tabular-nums"
                            >
                              <option value={30}>30m</option>
                              <option value={45}>45m</option>
                              <option value={60}>60m</option>
                            </select>
                          </div>
                        ) : (
                          <span className="font-body text-body-sm text-light-on-surface-variant">
                            Unavailable
                          </span>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Date-Specific Exceptions */}
                  <div className="pt-gutter-sm border-t border-light-outline-variant flex flex-col gap-gutter-sm">
                    <h3 className="font-label text-label-md text-light-primary">
                      Date exceptions (Days off)
                    </h3>
                    <div className="flex flex-wrap items-center gap-gutter-sm">
                      <input
                        type="date"
                        value={newDayOff}
                        onChange={(e) => setNewDayOff(e.target.value)}
                        className="rounded border border-light-outline-variant px-2.5 py-1.5 text-body-sm"
                      />
                      <input
                        type="text"
                        value={newDayOffReason}
                        onChange={(e) => setNewDayOffReason(e.target.value)}
                        placeholder="Reason (e.g., Court holiday)"
                        className="rounded border border-light-outline-variant px-2.5 py-1.5 text-body-sm flex-1 min-w-[160px]"
                      />
                      <button
                        type="button"
                        onClick={handleAddException}
                        className="px-gutter-md py-1.5 rounded border border-light-outline-variant font-label text-label-md text-light-primary hover:bg-light-surface-container-low"
                      >
                        Add Day Off
                      </button>
                    </div>
                    {exceptions.length > 0 && (
                      <div className="flex flex-wrap gap-gutter-xs">
                        {exceptions.map((ex) => (
                          <span
                            key={ex.date}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant text-body-sm"
                          >
                            <span className="font-mono text-mono-sm">{ex.date}</span>
                            <span className="text-light-on-surface-variant">({ex.reason})</span>
                            <button
                              type="button"
                              onClick={() => handleRemoveException(ex.date)}
                              aria-label={`Remove ${ex.date}`}
                              className="text-light-error hover:underline"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-gutter-sm pt-gutter-xs">
                    {availabilitySaved ? (
                      <span className="text-body-sm text-success font-label">
                        Weekly availability saved.
                      </span>
                    ) : (
                      <span />
                    )}
                    <button
                      type="button"
                      onClick={handleAvailabilitySave}
                      className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded border border-light-primary text-light-primary bg-light-surface-container-lowest font-label text-label-lg transition-colors duration-state-change hover:bg-light-surface-container-low"
                    >
                      Update Availability
                    </button>
                  </div>
                </section>
              )}
            </div>
          )}
        </>
      )}
    </main>
  );
}
