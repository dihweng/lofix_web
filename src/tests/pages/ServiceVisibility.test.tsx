import { render, screen, waitFor, cleanup } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { serviceVisibilityApi } from '../../api/serviceVisibility';
import { ServicePromotions } from '../../components/common/ServicePromotions';
import { ServiceLandingPage } from '../../pages/ServiceLandingPage';
import { HomePage } from '../../pages/HomePage';
import { CustomerHeader } from '../../components/layout/CustomerHeader';
vi.mock('../../api/serviceVisibility', () => ({
  DEFAULT_SERVICE_VISIBILITY: { cleaning: true, apartments: false, bills: false },
  serviceVisibilityApi: { get: vi.fn() },
}));
vi.mock('../../context/AuthContext', () => ({ useAuth: () => ({ user: null, isAuthenticated: false }) }));
vi.mock('../../components/layout/CustomerLayout', () => ({ CustomerLayout: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
vi.mock('../../components/cleaning/QuickServiceModal', () => ({ QuickServiceModal: () => null }));
vi.mock('../../components/auth/AuthModals', () => ({ AuthModals: () => null }));
beforeEach(() => { vi.resetAllMocks(); });
afterEach(cleanup);
function mount(component: React.ReactNode) {
  return render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter>{component}</MemoryRouter></QueryClientProvider>);
}
it('does not advertise unlaunched services while settings load or fail', async () => {
  vi.mocked(serviceVisibilityApi.get).mockRejectedValue(Error('offline'));
  mount(<CustomerHeader />);
  expect(screen.queryByRole('link', { name: 'Apartments' })).not.toBeInTheDocument();
  expect(screen.queryByRole('link', { name: 'Bills & Utilities' })).not.toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Cleaning & Home' })).toHaveAttribute('href', '/home-services');
  await waitFor(() => expect(serviceVisibilityApi.get).toHaveBeenCalled());
});
it('shows navigation links and homepage promotions only for enabled services', async () => {
  vi.mocked(serviceVisibilityApi.get).mockResolvedValue({ cleaning: true, apartments: true, bills: false });
  mount(<><CustomerHeader /><ServicePromotions /></>);
  expect(await screen.findByRole('link', { name: 'Apartments' })).toHaveAttribute('href', '/apartments');
  expect(screen.getByRole('link', { name: /Apartments & property/ })).toHaveAttribute('href', '/apartments');
  expect(screen.queryByRole('link', { name: 'Bills & Utilities' })).not.toBeInTheDocument();
  expect(screen.queryByText('Bills & utilities')).not.toBeInTheDocument();
});
it('keeps the root cleaning-first with both other services off', async () => {
  vi.mocked(serviceVisibilityApi.get).mockResolvedValue({ cleaning: true, apartments: false, bills: false });
  mount(<HomePage />);
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Leave the cleaning.');
  expect(screen.queryByRole('region', { name: 'Explore Lofix services' })).not.toBeInTheDocument();
});
it('respects cleaning OFF and shows only remaining enabled services at root', async () => {
  vi.mocked(serviceVisibilityApi.get).mockResolvedValue({ cleaning: false, apartments: false, bills: true });
  mount(<HomePage />);
  expect(await screen.findByRole('heading', { name: 'Services for the way you live.' })).toBeInTheDocument();
  expect(screen.queryByText('Leave the cleaning.')).not.toBeInTheDocument();
  expect(screen.getByRole('link', { name: /Bills & utilities/ })).toHaveAttribute('href', '/bills');
  expect(screen.queryByText('Apartments & property')).not.toBeInTheDocument();
});
it.each(['apartments', 'bills'] as const)('keeps the %s landing page accessible when its promotion is OFF', async service => {
  vi.mocked(serviceVisibilityApi.get).mockResolvedValue({ cleaning: true, apartments: false, bills: false });
  mount(<ServiceLandingPage service={service} />);
  expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
  expect(screen.getByText(/Service preview/)).toBeInTheDocument();
  expect(screen.getAllByRole('link', { name: service === 'apartments' ? 'Explore properties' : 'Pay a bill' })[0]).toHaveAttribute('href', service === 'apartments' ? '/shortlets' : '/utilities');
});
it('shows a contact fallback when all services are OFF', async () => {
  vi.mocked(serviceVisibilityApi.get).mockResolvedValue({ cleaning: false, apartments: false, bills: false });
  mount(<HomePage />);
  expect(await screen.findByText(/We’re preparing our services/)).toBeInTheDocument();
  expect(screen.queryByRole('region', { name: 'Explore Lofix services' })).not.toBeInTheDocument();
});
