import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import LawyerCard from '../components/LawyerCard';
import api from '../services/api';
import {
  getCities,
  getLanguages,
  getPracticeAreas,
} from '../services/vakilService';

export default function SearchResultsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const practiceAreaOptions = getPracticeAreas();
  const cities = getCities();
  const languageOptions = getLanguages();

  const initialPracticeArea = searchParams.get('practiceArea');
  const initialCity = searchParams.get('city') || 'All Cities';

  const [searchText, setSearchText] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedPracticeAreas, setSelectedPracticeAreas] = useState(
    initialPracticeArea ? [initialPracticeArea] : []
  );
  const [selectedCity, setSelectedCity] = useState(initialCity);
  const [selectedLanguages, setSelectedLanguages] = useState([]);
  const [minExperience, setMinExperience] = useState(0);
  const [page, setPage] = useState(1);

  const [lawyers, setLawyers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchText.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchText]);

  const fetchLawyers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 10 };
      if (debouncedSearch) params.search = debouncedSearch;
      if (selectedPracticeAreas.length > 0) params.practiceArea = selectedPracticeAreas.join(',');
      if (selectedCity && selectedCity !== 'All Cities') params.city = selectedCity;
      if (selectedLanguages.length > 0) params.language = selectedLanguages.join(',');
      if (minExperience > 0) params.minExperience = minExperience;

      const { data } = await api.get('/lawyers', { params });
      setLawyers(data.lawyers || []);
      setPagination(data.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 });
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load verified advocates.');
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, selectedPracticeAreas, selectedCity, selectedLanguages, minExperience]);

  useEffect(() => {
    fetchLawyers();
  }, [fetchLawyers]);

  const toggleItem = useCallback((list, setter, value) => {
    setPage(1);
    setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
  }, []);

  const handleReset = useCallback(() => {
    setSearchText('');
    setDebouncedSearch('');
    setSelectedPracticeAreas([]);
    setSelectedCity('All Cities');
    setSelectedLanguages([]);
    setMinExperience(0);
    setPage(1);
    setSearchParams({});
  }, [setSearchParams]);

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-gutter-xl">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md pb-gutter-lg border-b border-light-outline-variant mb-gutter-xl">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-primary">
            Verified Advocates
          </h1>
          <p className="text-body-md text-light-on-surface-variant tabular-nums">
            Showing {pagination.total} Bar-verified{' '}
            {pagination.total === 1 ? 'advocate' : 'advocates'} available for consultation calls
          </p>
        </div>

        <label className="w-full sm:w-72 relative flex items-center">
          <span
            className="material-symbols-outlined absolute left-3 text-light-on-surface-variant text-title-md pointer-events-none"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="search"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search by name, city, or court..."
            aria-label="Search advocates"
            className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest pl-10 pr-gutter-md py-2 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        {/* Filter Sidebar */}
        <aside
          aria-label="Filter advocates"
          className="lg:col-span-3 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-lg"
        >
          <div className="flex items-center justify-between pb-gutter-sm border-b border-light-outline-variant">
            <h2 className="font-title text-title-md text-light-primary">Filters</h2>
            <button
              type="button"
              onClick={handleReset}
              className="font-label text-label-md text-light-secondary hover:underline"
            >
              Reset all
            </button>
          </div>

          {/* Practice Area */}
          <fieldset className="flex flex-col gap-gutter-sm">
            <legend className="font-label text-label-md text-light-primary mb-1">
              Practice Area
            </legend>
            {practiceAreaOptions.map((area) => (
              <label
                key={area.id}
                className="flex items-center gap-gutter-sm text-body-md text-light-on-surface cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={selectedPracticeAreas.includes(area.id)}
                  onChange={() =>
                    toggleItem(selectedPracticeAreas, setSelectedPracticeAreas, area.id)
                  }
                  className="rounded border-light-outline text-light-primary focus:ring-light-primary"
                />
                <span>{area.name}</span>
              </label>
            ))}
          </fieldset>

          {/* City */}
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-primary">City</span>
            <select
              value={selectedCity}
              onChange={(e) => {
                setPage(1);
                setSelectedCity(e.target.value);
              }}
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            >
              <option value="All Cities">All Cities</option>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>

          {/* Language */}
          <fieldset className="flex flex-col gap-gutter-sm">
            <legend className="font-label text-label-md text-light-primary mb-1">Language</legend>
            {languageOptions.map((lang) => (
              <label
                key={lang}
                className="flex items-center gap-gutter-sm text-body-md text-light-on-surface cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={selectedLanguages.includes(lang)}
                  onChange={() => toggleItem(selectedLanguages, setSelectedLanguages, lang)}
                  className="rounded border-light-outline text-light-primary focus:ring-light-primary"
                />
                <span>{lang}</span>
              </label>
            ))}
          </fieldset>

          {/* Experience */}
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-primary">Experience</span>
            <select
              value={minExperience}
              onChange={(e) => {
                setPage(1);
                setMinExperience(Number(e.target.value));
              }}
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            >
              <option value={0}>Any experience</option>
              <option value={5}>5+ years</option>
              <option value={10}>10+ years</option>
              <option value={15}>15+ years</option>
            </select>
          </label>
        </aside>

        {/* Lawyer Cards List */}
        <section aria-label="Search results" className="lg:col-span-9 flex flex-col gap-gutter-md">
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
              Loading Bar-verified advocates...
            </div>
          ) : lawyers.length > 0 ? (
            <>
              {lawyers.map((lawyer) => (
                <LawyerCard key={lawyer.id || lawyer.slug} lawyer={lawyer} />
              ))}

              {pagination.totalPages > 1 && (
                <div className="flex items-center justify-between pt-gutter-sm">
                  <span className="text-body-sm text-light-on-surface-variant tabular-nums">
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  <div className="flex items-center gap-gutter-sm">
                    <button
                      type="button"
                      disabled={pagination.page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="px-gutter-md py-2 rounded border border-light-outline-variant text-light-primary font-label text-label-md disabled:opacity-50"
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      disabled={pagination.page >= pagination.totalPages}
                      onClick={() => setPage((p) => p + 1)}
                      className="px-gutter-md py-2 rounded border border-light-outline-variant text-light-primary font-label text-label-md disabled:opacity-50"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl flex flex-col items-start gap-gutter-md">
              <h2 className="font-headline text-headline-sm text-light-primary">
                No advocates match the selected filters
              </h2>
              <p className="text-body-md text-light-on-surface-variant">
                Adjust your search term, practice area, city, language, or experience filters to
                view available Bar-verified advocates.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="px-gutter-lg py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
              >
                Reset all filters
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
