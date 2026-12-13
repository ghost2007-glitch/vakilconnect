import { Link } from 'react-router-dom';
import { BarVerifiedBadge } from './Badge';

export default function LawyerCard({ lawyer }) {
  return (
    <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col sm:flex-row gap-gutter-lg justify-between">
      <div className="flex flex-col sm:flex-row gap-gutter-md">
        <img
          src={lawyer.image}
          alt={`Portrait of ${lawyer.name}`}
          className="w-20 h-20 sm:w-24 sm:h-24 rounded-md object-cover border border-light-outline-variant shrink-0"
        />
        <div className="flex flex-col gap-gutter-sm">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <h2 className="font-headline text-headline-sm text-light-primary">{lawyer.name}</h2>
            <BarVerifiedBadge label={`Bar Verified · ${lawyer.barEnrolmentNo}`} />
          </div>
          <p className="text-body-md text-light-on-surface-variant tabular-nums">
            {lawyer.experienceYears} years experience · {lawyer.city} · {lawyer.languages.join(', ')}
          </p>
          <div className="flex flex-wrap gap-gutter-xs">
            {lawyer.practiceAreas.map((area) => (
              <span
                key={area}
                className="px-2.5 py-1 rounded bg-light-surface-container-low text-light-primary font-label text-label-md"
              >
                {area}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-gutter-sm shrink-0 border-t sm:border-t-0 pt-gutter-sm sm:pt-0 border-light-outline-variant">
        <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
          {lawyer.courtsSummary}
        </span>
        <Link
          to={`/lawyers/${lawyer.slug}`}
          className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg transition-colors duration-state-change hover:bg-light-primary-container"
        >
          <span>View Profile</span>
        </Link>
      </div>
    </article>
  );
}
