import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { getDashboardPathForRole, useAuth } from '../services/AuthContext';

const ROLE_OPTIONS = [
  {
    value: 'client',
    title: 'I am a Client',
    description: 'Search Bar-verified advocates and book legal consultation calls.',
    icon: 'person',
  },
  {
    value: 'lawyer',
    title: 'I am a Lawyer',
    description: 'Manage your advocate profile, availability, and consultation requests.',
    icon: 'gavel',
  },
];

export default function RegisterPage() {
  const { isAuthenticated, user, loading, register } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState('client');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!loading && isAuthenticated && user) {
    return <Navigate to={getDashboardPathForRole(user.role)} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (name.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }

    if (password.length < 8 || !/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
      setError('Password must be at least 8 characters and include a letter and a number.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const createdUser = await register({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
      });
      navigate(getDashboardPathForRole(createdUser.role), { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to create account. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex-1 max-w-lg w-full mx-auto px-gutter-md py-12 flex flex-col justify-center">
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg sm:p-gutter-xl shadow-sm flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs pb-gutter-md border-b border-light-outline-variant">
          <div className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full bg-gold-soft border border-gold text-on-gold-soft font-label text-label-md">
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              verified_user
            </span>
            <span>VakilConnect Registration</span>
          </div>
          <h1 className="font-headline text-headline-lg-mobile sm:text-headline-md text-light-primary mt-1">
            Create your account
          </h1>
          <p className="text-body-md text-light-on-surface-variant">
            Select your account type to get started on VakilConnect.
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
          <fieldset className="flex flex-col gap-gutter-xs">
            <legend className="font-label text-label-md text-light-primary mb-1">
              Account Role
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
              {ROLE_OPTIONS.map((option) => {
                const selected = role === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setRole(option.value)}
                    className={`text-left p-gutter-md rounded-md border transition-colors duration-state-change flex flex-col gap-gutter-xs ${
                      selected
                        ? 'border-2 border-light-primary bg-light-surface-container-low'
                        : 'border-light-outline-variant bg-light-surface-container-lowest hover:border-gold'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className="material-symbols-outlined text-title-lg text-light-primary"
                        aria-hidden="true"
                      >
                        {option.icon}
                      </span>
                      {selected && (
                        <span
                          className="material-symbols-outlined text-title-md text-light-secondary"
                          aria-hidden="true"
                        >
                          check_circle
                        </span>
                      )}
                    </div>
                    <span className="font-title text-title-md text-light-primary">
                      {option.title}
                    </span>
                    <span className="text-body-sm text-light-on-surface-variant">
                      {option.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-primary">Full Name</span>
            <input
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={role === 'lawyer' ? 'e.g., Adv. Meera Nair' : 'e.g., Siddharth Rao'}
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </label>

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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-primary">Password</span>
              <input
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min. 8 chars (letter + number)"
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-primary">Confirm Password</span>
              <input
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat password"
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-light-primary text-light-on-primary font-label text-label-lg transition-colors duration-state-change hover:bg-light-primary-container disabled:opacity-50"
          >
            <span>
              {submitting
                ? 'Creating account...'
                : role === 'lawyer'
                ? 'Register as Advocate'
                : 'Register as Client'}
            </span>
          </button>
        </form>

        <p className="text-body-sm text-light-on-surface-variant text-center pt-gutter-sm border-t border-light-outline-variant">
          Already have an account?{' '}
          <Link to="/login" className="font-label text-light-primary hover:underline">
            Sign in
          </Link>
        </p>
      </section>
    </main>
  );
}
