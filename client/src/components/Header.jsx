import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../services/AuthContext';

const GUEST_NAV_ITEMS = [
  { label: 'Browse Lawyers', to: '/lawyers', matchPaths: ['/lawyers'] },
  { label: 'How It Works', to: '/#how-it-works', matchPaths: [] },
];

const CLIENT_NAV_ITEMS = [
  { label: 'Browse Lawyers', to: '/lawyers', matchPaths: ['/lawyers'] },
  { label: 'Client Dashboard', to: '/client/dashboard', matchPaths: ['/client/dashboard'] },
  { label: 'My Bookings', to: '/client/bookings', matchPaths: ['/client/bookings'] },
];

const LAWYER_NAV_ITEMS = [
  { label: 'Dashboard', to: '/lawyer/dashboard', matchPaths: ['/lawyer/dashboard'] },
  { label: 'Booking Requests', to: '/lawyer/requests', matchPaths: ['/lawyer/requests'] },
  { label: 'Profile Editor', to: '/lawyer/profile', matchPaths: ['/lawyer/profile'] },
  { label: 'Availability', to: '/lawyer/availability', matchPaths: ['/lawyer/availability'] },
];

const ADMIN_NAV_ITEMS = [
  {
    label: 'Verification Queue',
    to: '/admin/dashboard',
    matchPaths: ['/admin/dashboard', '/admin/verifications'],
  },
];

export default function Header() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const getNavItems = () => {
    if (!isAuthenticated || !user) return GUEST_NAV_ITEMS;
    if (user.role === 'client') return CLIENT_NAV_ITEMS;
    if (user.role === 'lawyer') return LAWYER_NAV_ITEMS;
    if (user.role === 'admin') return ADMIN_NAV_ITEMS;
    return GUEST_NAV_ITEMS;
  };

  const navItems = getNavItems();

  const isNavActive = (item) => {
    if (item.matchPaths.length === 0) return false;
    return item.matchPaths.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
  };

  const handleLogout = async () => {
    await logout();
    setMobileMenuOpen(false);
    navigate('/login', { replace: true });
  };

  const roleLabel =
    user?.role === 'admin'
      ? 'Verification Admin'
      : user?.role === 'lawyer'
      ? `Advocate · ${user.name}`
      : user?.role === 'client'
      ? `Client · ${user.name}`
      : '';

  return (
    <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl h-16 flex items-center justify-between gap-gutter-md">
        <Link to="/" className="flex items-center gap-gutter-sm shrink-0">
          <span className="w-9 h-9 rounded bg-light-primary text-light-on-primary flex items-center justify-center border border-gold">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              balance
            </span>
          </span>
          <span className="font-headline text-headline-sm text-light-primary">VakilConnect</span>
        </Link>

        <nav aria-label="Primary" className="hidden md:flex items-center gap-gutter-lg">
          {navItems.map((item) => {
            const active = isNavActive(item);
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={
                  active
                    ? 'font-label text-label-lg text-light-primary border-b-2 border-gold py-1'
                    : 'font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change'
                }
              >
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-gutter-sm shrink-0">
          {!isAuthenticated ? (
            <>
              <Link
                to="/login"
                className="hidden sm:inline-flex items-center justify-center px-gutter-md py-2 rounded border border-light-primary text-light-primary bg-light-surface-container-lowest font-label text-label-lg transition-colors duration-state-change hover:bg-light-surface-container-low"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center justify-center px-gutter-md sm:px-gutter-lg py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg transition-colors duration-state-change hover:bg-light-primary-container"
              >
                Register
              </Link>
            </>
          ) : (
            <>
              <span className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-md text-light-primary">
                {roleLabel}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2 rounded border border-light-primary text-light-primary bg-light-surface-container-lowest font-label text-label-lg transition-colors duration-state-change hover:bg-light-surface-container-low"
              >
                <span>Logout</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="md:hidden border-t border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm flex flex-col gap-gutter-xs"
        >
          {navItems.map((item) => {
            const active = isNavActive(item);
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className={`px-gutter-sm py-2 rounded font-label text-label-lg ${
                  active
                    ? 'bg-light-surface-container-low text-light-primary border-l-2 border-gold'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-primary'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          {!isAuthenticated ? (
            <Link
              to="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="px-gutter-sm py-2 rounded font-label text-label-lg text-light-primary hover:bg-light-surface-container-low"
            >
              Login
            </Link>
          ) : (
            <button
              type="button"
              onClick={handleLogout}
              className="text-left px-gutter-sm py-2 rounded font-label text-label-lg text-light-error hover:bg-light-error-container"
            >
              Logout ({user.name})
            </button>
          )}
        </nav>
      )}
    </header>
  );
}
