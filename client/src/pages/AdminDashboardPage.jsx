import { useCallback, useEffect, useState } from 'react';
import { StatusBadge } from '../components/Badge';
import api from '../services/api';

export default function AdminDashboardPage() {
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadQueue = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/admin/dashboard', { params: { limit: 20 } });
      setQueue(data.verifications || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load verification queue.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadQueue();
  }, [loadQueue]);

  const awaitingCount = queue.filter((row) => row.status === 'Pending').length;

  const updateRowStatus = async (id, verificationStatus) => {
    setError('');
    try {
      const { data } = await api.patch(`/admin/verifications/${id}`, { verificationStatus });
      setQueue((prev) => prev.map((row) => (row.id === id ? data.verification : row)));
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update verification status.');
    }
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-gutter-xl flex flex-col gap-gutter-xl">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md pb-gutter-lg border-b border-light-outline-variant">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-primary">
            Advocate Verification Queue
          </h1>
          <p className="text-body-md text-light-on-surface-variant">
            Verify Bar Council enrolment numbers and Certificates of Practice before publishing
            advocate profiles
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-sm self-start sm:self-auto">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-md">
            <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
              verified_user
            </span>
            <span>Admin Session Verified</span>
          </span>
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-md tabular-nums">
            {awaitingCount} awaiting review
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

      {/* Verifications Table */}
      <section
        aria-label="Advocate verifications"
        className="w-full overflow-x-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-md"
      >
        {loading ? (
          <div className="p-gutter-xl text-body-md text-light-on-surface-variant">
            Loading verification queue...
          </div>
        ) : (
          <table className="w-full min-w-[720px] text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                <th
                  scope="col"
                  className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant uppercase"
                >
                  Advocate Name
                </th>
                <th
                  scope="col"
                  className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant uppercase"
                >
                  Bar Enrolment No.
                </th>
                <th
                  scope="col"
                  className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant uppercase"
                >
                  State Bar Council
                </th>
                <th
                  scope="col"
                  className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant uppercase"
                >
                  Practice &amp; City
                </th>
                <th
                  scope="col"
                  className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant uppercase"
                >
                  Submitted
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
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {queue.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-light-surface-container-low transition-colors duration-state-change"
                >
                  <td className="px-gutter-md py-4 font-title text-title-md text-light-primary">
                    {row.name}
                  </td>
                  <td className="px-gutter-md py-4 font-mono text-mono-sm text-light-on-surface tabular-nums">
                    {row.barEnrolmentNo}
                  </td>
                  <td className="px-gutter-md py-4 text-body-md text-light-on-surface-variant">
                    {row.stateBarCouncil}
                  </td>
                  <td className="px-gutter-md py-4 text-body-md text-light-on-surface-variant">
                    {row.practiceAndCity}
                  </td>
                  <td className="px-gutter-md py-4 text-body-sm text-light-on-surface-variant tabular-nums">
                    {row.submittedDate}
                  </td>
                  <td className="px-gutter-md py-4">
                    <StatusBadge status={row.status} />
                  </td>
                  <td className="px-gutter-md py-4 text-right">
                    {row.status === 'Pending' ? (
                      <div className="inline-flex items-center gap-gutter-sm">
                        <button
                          type="button"
                          onClick={() => updateRowStatus(row.id, 'Rejected')}
                          className="px-3 py-1.5 rounded border border-light-error text-light-error font-label text-label-md hover:bg-light-error-container"
                        >
                          Reject
                        </button>
                        <button
                          type="button"
                          onClick={() => updateRowStatus(row.id, 'Verified')}
                          className="px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
                        >
                          Verify
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => updateRowStatus(row.id, 'Pending')}
                        className="font-label text-label-md text-light-on-surface-variant hover:text-light-primary hover:underline"
                      >
                        Reset to Pending
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </main>
  );
}
