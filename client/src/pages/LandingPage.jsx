import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getCities, getPracticeAreas } from '../services/vakilService';

const HOW_IT_WORKS_STEPS = [
  {
    step: 1,
    icon: 'manage_search',
    title: 'Filter by practice & city',
    description:
      'Narrow down advocates by legal specialty, jurisdiction, spoken languages, and years of courtroom experience.',
  },
  {
    step: 2,
    icon: 'verified_user',
    title: 'Review Bar credentials',
    description:
      "Inspect each advocate's verified Bar Council enrolment number, courts practiced in, and career timeline.",
  },
  {
    step: 3,
    icon: 'event_available',
    title: 'Book a consultation call',
    description:
      "Choose an open date and time slot directly from the advocate's weekly calendar and receive instant confirmation details.",
  },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const { hash } = useLocation();
  const practiceAreas = getPracticeAreas();
  const cities = getCities();

  const [practiceArea, setPracticeArea] = useState('');
  const [city, setCity] = useState('');

  useEffect(() => {
    if (hash === '#how-it-works') {
      const el = document.getElementById('how-it-works');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [hash]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (practiceArea) params.set('practiceArea', practiceArea);
    if (city) params.set('city', city);
    const query = params.toString();
    navigate(query ? `/lawyers?${query}` : '/lawyers');
  };

  return (
    <main className="flex-1">
      {/* Hero Section */}
      <section className="bg-light-primary text-light-on-primary border-b-2 border-gold">
        <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
            <div className="inline-flex items-center gap-gutter-sm self-start px-3 py-1 rounded-full bg-light-primary-container border border-gold text-light-on-primary-container">
              <span className="material-symbols-outlined text-body-md text-gold" aria-hidden="true">
                verified
              </span>
              <span className="font-label text-label-md">Bar Council Enrolment Verified</span>
            </div>

            <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-primary text-balance">
              Direct legal consultations with verified advocates.
            </h1>

            <p className="font-body text-body-lg text-light-on-primary-container max-w-prose text-pretty">
              Browse advocates by practice area, city, and court experience. Every profile is checked
              against State Bar Council enrolment records before going live.
            </p>

            {/* Hero Search Bar */}
            <form
              onSubmit={handleSearchSubmit}
              className="bg-light-surface-container-lowest text-light-on-surface p-gutter-md rounded-md border border-light-outline-variant shadow-sm grid grid-cols-1 sm:grid-cols-12 gap-gutter-sm items-end"
            >
              <label className="sm:col-span-5 flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">
                  Practice Area
                </span>
                <div className="relative flex items-center">
                  <span
                    className="material-symbols-outlined absolute left-3 text-light-on-surface-variant text-title-md pointer-events-none"
                    aria-hidden="true"
                  >
                    gavel
                  </span>
                  <select
                    value={practiceArea}
                    onChange={(e) => setPracticeArea(e.target.value)}
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest pl-10 pr-8 py-2.5 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  >
                    <option value="">All Practice Areas</option>
                    {practiceAreas.map((area) => (
                      <option key={area.id} value={area.id}>
                        {area.label}
                      </option>
                    ))}
                  </select>
                </div>
              </label>

              <label className="sm:col-span-5 flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">City</span>
                <div className="relative flex items-center">
                  <span
                    className="material-symbols-outlined absolute left-3 text-light-on-surface-variant text-title-md pointer-events-none"
                    aria-hidden="true"
                  >
                    location_on
                  </span>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest pl-10 pr-8 py-2.5 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  >
                    <option value="">All Cities</option>
                    {cities.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </label>

              <div className="sm:col-span-2">
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg transition-colors duration-state-change hover:bg-light-primary-container"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    search
                  </span>
                  <span>Search</span>
                </button>
              </div>
            </form>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-lg overflow-hidden border border-gold bg-light-primary-container">
              <img
                src="/images/hero_legal_chambers.jpg"
                alt="Sunlit modern legal chambers with navy paneling and brass desk lamp"
                className="w-full h-64 sm:h-80 lg:h-96 object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Practice Areas Section */}
      <section className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-12 lg:py-section">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md mb-gutter-xl">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-primary text-balance">
              Browse by practice area
            </h2>
            <p className="text-body-md text-light-on-surface-variant max-w-prose">
              Select a legal domain to view verified advocates practicing in relevant courts and
              tribunals.
            </p>
          </div>
          <Link
            to="/lawyers"
            className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary hover:underline shrink-0"
          >
            <span>View all advocates</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_forward
            </span>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-gutter-md items-stretch">
          {practiceAreas.map((area) => (
            <Link
              key={area.id}
              to={`/lawyers?practiceArea=${area.id}`}
              className="h-full flex flex-col justify-between gap-gutter-md bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg transition-colors duration-state-change hover:border-gold hover:bg-light-surface-container-low"
            >
              <div className="flex flex-col gap-gutter-sm">
                <span className="w-10 h-10 rounded bg-light-surface-container-low text-light-primary flex items-center justify-center border border-light-outline-variant">
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    {area.icon}
                  </span>
                </span>
                <h3 className="font-headline text-headline-sm text-light-primary">{area.name}</h3>
                <p className="text-body-sm text-light-on-surface-variant">{area.description}</p>
              </div>
              <span className="font-label text-label-md text-light-secondary flex items-center gap-1">
                Explore{' '}
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  chevron_right
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* How It Works (3 Steps) */}
      <section
        id="how-it-works"
        className="bg-light-surface-container-low border-t border-light-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-12 lg:py-section">
          <div className="max-w-2xl mb-gutter-xl flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-primary text-balance">
              How VakilConnect works
            </h2>
            <p className="text-body-md text-light-on-surface-variant text-pretty">
              A straightforward process from finding a Bar-enrolled advocate to completing your
              consultation call.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            {HOW_IT_WORKS_STEPS.map((item) => (
              <div
                key={item.step}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md"
              >
                <div className="flex items-center justify-between">
                  <span className="w-10 h-10 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-label text-label-lg tabular-nums">
                    {item.step}
                  </span>
                  <span
                    className="material-symbols-outlined text-light-secondary text-headline-md"
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                </div>
                <h3 className="font-headline text-headline-sm text-light-primary">{item.title}</h3>
                <p className="text-body-md text-light-on-surface-variant text-pretty">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
