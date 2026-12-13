import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { getDashboardPathForRole, getPostAuthPath, useAuth } from '../services/AuthContext';

export default function LoginPage() {
  const { isAuthenticated, user, loading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!loading && isAuthenticated && user) {
    return <Navigate to={getDashboardPathForRole(user.role)} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const loggedInUser = await login({ email, password });
      const target = getPostAuthPath(loggedInUser.role, location.state?.from?.pathname);
      navigate(target, { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to sign in. Please check your credentials.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex-1 max-w-md w-full mx-auto px-gutter-md py-12 flex flex-col justify-center">
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg sm:p-gutter-xl shadow-sm flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs pb-gutter-md border-b border-light-outline-variant">
          <div className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full bg-gold-soft border border-gold text-on-gold-soft font-label text-label-md">
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              lock
            </span>
            <span>Secure Portal Access</span>
          </div>
          <h1 className="font-headline text-headline-lg-mobile sm:text-headline-md text-light-primary mt-1">
            Sign in to VakilConnect
          </h1>
          <p className="text-body-md text-light-on-surface-variant">
            Access your client consultations, advocate workspace, or verification queue.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="px-gutter-md py-3 rounded bg-light-error-container text-light-on-error-container text-body-sm font-label"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-primary">Email Address</span>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-primary">Password</span>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-light-primary text-light-on-primary font-label text-label-lg transition-colors duration-state-change hover:bg-light-primary-container disabled:opacity-50"
          >
            <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
          </button>
        </form>

        <p className="text-body-sm text-light-on-surface-variant text-center pt-gutter-sm border-t border-light-outline-variant">
          New to VakilConnect?{' '}
          <Link to="/register" className="font-label text-light-primary hover:underline">
            Create an account
          </Link>
        </p>
      </section>
    </main>
  );
}
