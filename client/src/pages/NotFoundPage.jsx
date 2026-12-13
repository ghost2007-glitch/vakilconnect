import { Link } from 'react-router-dom';
import { getDashboardPathForRole, useAuth } from '../services/AuthContext';

export default function NotFoundPage() {
  const { isAuthenticated, user } = useAuth();
  const primaryPath = isAuthenticated && user ? getDashboardPathForRole(user.role) : '/';
  const primaryLabel = isAuthenticated && user ? 'Go to Dashboard' : 'Return Home';

  return (
    <main className="flex-1 max-w-2xl w-full mx-auto px-gutter-md py-16 flex flex-col justify-center">
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl shadow-sm flex flex-col items-start gap-gutter-md">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold-soft border border-gold text-on-gold-soft font-label text-label-md">
          404 · Page Not Found
        </span>
        <h1 className="font-headline text-headline-lg text-light-primary">
          We could not find that page
        </h1>
        <p className="text-body-md text-light-on-surface-variant">
          The route you requested does not exist or may have moved.
        </p>
        <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs">
          <Link
            to={primaryPath}
            className="px-gutter-lg py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
          >
            {primaryLabel}
          </Link>
          <Link
            to="/lawyers"
            className="px-gutter-md py-2 rounded border border-light-primary text-light-primary font-label text-label-lg hover:bg-light-surface-container-low"
          >
            Browse Lawyers
          </Link>
        </div>
      </section>
    </main>
  );
}
