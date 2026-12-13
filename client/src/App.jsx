import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import RoleRoute from './components/RoleRoute';
import { AuthProvider } from './services/AuthContext';

const LandingPage = lazy(() => import('./pages/LandingPage'));
const SearchResultsPage = lazy(() => import('./pages/SearchResultsPage'));
const LawyerProfilePage = lazy(() => import('./pages/LawyerProfilePage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const ClientDashboardPage = lazy(() => import('./pages/ClientDashboardPage'));
const BookingConfirmationPage = lazy(() => import('./pages/BookingConfirmationPage'));
const LawyerDashboardPage = lazy(() => import('./pages/LawyerDashboardPage'));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);
  return null;
}

function PageFallback() {
  return (
    <main className="flex-1 flex items-center justify-center py-16 px-gutter-md">
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md px-gutter-lg py-gutter-md text-body-md text-light-on-surface-variant">
        Loading page...
      </div>
    </main>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Layout>
          <Suspense fallback={<PageFallback />}>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/lawyers" element={<SearchResultsPage />} />
              <Route path="/lawyers/:slug" element={<LawyerProfilePage />} />
              <Route path="/lawyer-profile" element={<LawyerProfilePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              {/* Authenticated + Role-Protected Routes */}
              <Route element={<ProtectedRoute />}>
                {/* Client-only Routes */}
                <Route element={<RoleRoute allowedRoles={['client']} />}>
                  <Route path="/client" element={<Navigate to="/client/dashboard" replace />} />
                  <Route
                    path="/client/dashboard"
                    element={<ClientDashboardPage view="dashboard" />}
                  />
                  <Route
                    path="/client/bookings"
                    element={<ClientDashboardPage view="bookings" />}
                  />
                  <Route
                    path="/client/booking-confirmation"
                    element={<BookingConfirmationPage />}
                  />
                </Route>

                {/* Lawyer-only Routes */}
                <Route element={<RoleRoute allowedRoles={['lawyer']} />}>
                  <Route path="/lawyer" element={<Navigate to="/lawyer/dashboard" replace />} />
                  <Route path="/lawyer/dashboard" element={<LawyerDashboardPage section="all" />} />
                  <Route
                    path="/lawyer/requests"
                    element={<LawyerDashboardPage section="requests" />}
                  />
                  <Route
                    path="/lawyer/profile"
                    element={<LawyerDashboardPage section="profile" />}
                  />
                  <Route
                    path="/lawyer/availability"
                    element={<LawyerDashboardPage section="availability" />}
                  />
                </Route>

                {/* Admin-only Routes */}
                <Route element={<RoleRoute allowedRoles={['admin']} />}>
                  <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
                  <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
                  <Route path="/admin/verifications" element={<AdminDashboardPage />} />
                </Route>
              </Route>

              {/* Legacy route redirects */}
              <Route path="/client-dashboard" element={<Navigate to="/client/dashboard" replace />} />
              <Route path="/lawyer-dashboard" element={<Navigate to="/lawyer/dashboard" replace />} />
              <Route path="/admin-dashboard" element={<Navigate to="/admin/dashboard" replace />} />
              <Route
                path="/booking-confirmation"
                element={<Navigate to="/client/booking-confirmation" replace />}
              />

              {/* 404 Not Found */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </Layout>
      </BrowserRouter>
    </AuthProvider>
  );
}
