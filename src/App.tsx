import { HomeCarePage } from './pages/homeCare/HomeCarePage';
import { HomePage } from './pages/HomePage';
import { ServiceLandingPage } from './pages/ServiceLandingPage';
import { CleaningEnquiryPage } from './pages/cleaning/CleaningEnquiryPage';
import React from 'react';
import { PasswordRecoveryPage } from './pages/PasswordRecoveryPage';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import { ErrorBoundary } from './components/common/ErrorBoundary';

// Customer Web App Pages
import { LandingPage } from './pages/LandingPage';
import { ShortletsBrowsePage } from './pages/shortlets/ShortletsBrowsePage';
import { ShortletDetailPage } from './pages/shortlets/ShortletDetailPage';
import { ListingDetailPage } from './pages/listings/ListingDetailPage';
import { CleaningCalculatorPage } from './pages/cleaning/CleaningCalculatorPage';
import { UtilitiesPage } from './pages/utilities/UtilitiesPage';
import { UserDashboardPage } from './pages/dashboard/UserDashboardPage';
import { PrivacyPolicyPage } from './pages/legal/PrivacyPolicyPage';
import { TermsOfServicePage } from './pages/legal/TermsOfServicePage';
import { EmailVerificationPage } from './pages/EmailVerificationPage';
import { FaqPage } from './pages/FaqPage';
import { ContactPage } from './pages/ContactPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

export const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AuthProvider>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/home-care/requests" element={<HomeCarePage />} />
          <Route path="/home-care/request/:trade" element={<HomeCarePage />} />
          <Route path="/home-services" element={<LandingPage />} />
              <Route path="/apartments" element={<ServiceLandingPage service="apartments" />} />
              <Route path="/bills" element={<ServiceLandingPage service="bills" />} />
              <Route path="/shortlets" element={<ShortletsBrowsePage />} />
              <Route path="/shortlets/:type/:id" element={<ShortletDetailPage />} />
              <Route path="/listings/:id" element={<ListingDetailPage />} />
              <Route path="/cleaning/enquiry/:kind" element={<CleaningEnquiryPage />} />
              <Route path="/cleaning" element={<CleaningCalculatorPage />} />
              <Route path="/utilities" element={<UtilitiesPage />} />
              <Route path="/dashboard" element={<UserDashboardPage />} />
              <Route path="/account/forgot-password" element={<PasswordRecoveryPage />} />
              <Route path="/account/reset-password" element={<PasswordRecoveryPage />} />
              <Route path="/privacy" element={<PrivacyPolicyPage />} />
              <Route path="/terms" element={<TermsOfServicePage />} />
              <Route path="/faqs" element={<FaqPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/account/verify-email" element={<EmailVerificationPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AuthProvider>
        </BrowserRouter>
      </QueryClientProvider>
    </ErrorBoundary>
  );
};

export default App;
