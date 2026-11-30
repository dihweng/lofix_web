import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { beforeEach, afterEach, it, expect, vi } from 'vitest';
import { HomeCarePage } from '../../pages/homeCare/HomeCarePage';
import { HomeCareServices } from '../../components/homeCare/HomeCareServices';
import { homeCareApi } from '../../api/homeCare';
vi.mock('../../api/homeCare', async original => ({ ...await original<typeof import('../../api/homeCare')>(), homeCareApi: { services: vi.fn(), create: vi.fn(), mine: vi.fn(), detail: vi.fn(), cancel: vi.fn() } }));
vi.mock('../../context/AuthContext', () => ({ useAuth: () => ({ isAuthenticated: true, user: { id: 1, phoneNumber: '08000000000' } }) }));
vi.mock('../../components/layout/CustomerLayout', () => ({ CustomerLayout: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
vi.mock('../../components/auth/AuthModals', () => ({ AuthModals: () => null }));
beforeEach(() => { vi.resetAllMocks(); vi.mocked(homeCareApi.services).mockResolvedValue([{ trade: 'PLUMBING', title: 'Plumbing', state: 'COMING_SOON' }]); });
afterEach(cleanup);
function mount(path: string, cards = false) { return render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })}><MemoryRouter initialEntries={[path]}>{cards ? <HomeCareServices /> : <Routes><Route path="/home-care/request/:trade" element={<HomeCarePage />} /><Route path="/home-care/requests" element={<HomeCarePage />} /></Routes>}</MemoryRouter></QueryClientProvider>); }
it('shows coming-soon interest links without booking actions', async () => {
  mount('/', true);
  expect(await screen.findByText('Coming soon')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Register interest' })).toHaveAttribute('href', '/home-care/request/plumbing');
  expect(screen.queryByRole('button', { name: /book|pay/i })).not.toBeInTheDocument();
});
it('does not offer a request form for a hidden or unknown service', async () => {
  vi.mocked(homeCareApi.services).mockResolvedValue([]);
  mount('/home-care/request/plumbing');
  expect(await screen.findByText('This service is not currently accepting requests.')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Register interest' })).not.toBeInTheDocument();
});
it('retries an interest submission with the same idempotency key and reports its reference', async () => {
  vi.mocked(homeCareApi.create).mockRejectedValueOnce(Error('network')).mockResolvedValueOnce({ id: 9, intakeState: 'COMING_SOON' } as never);
  mount('/home-care/request/plumbing');
  await screen.findByRole('button', { name: 'Register interest' });
  fireEvent.change(screen.getByLabelText('City / area'), { target: { value: 'Lekki' } });
  fireEvent.change(screen.getByLabelText('Property address'), { target: { value: '10 Example Street' } });
  fireEvent.change(screen.getByLabelText('Describe the work'), { target: { value: 'Repair a leaking kitchen tap' } });
  fireEvent.click(screen.getByRole('checkbox'));
  fireEvent.click(screen.getByRole('button', { name: 'Register interest' }));
  await screen.findByRole('alert');
  fireEvent.click(screen.getByRole('button', { name: 'Register interest' }));
  expect(await screen.findByText(/Interest registered — #9/)).toBeInTheDocument();
  const calls = vi.mocked(homeCareApi.create).mock.calls;
  expect(calls[0][0]).toEqual(expect.objectContaining({ trade: 'PLUMBING', consent: true, area: 'Lekki' }));
  expect(calls[0][0].submissionId).toBe(calls[1][0].submissionId);
});
it('shows customer request history without offering cancellation after work starts', async () => {
  const request = { id: 9, trade: 'PLUMBING', status: 'IN_PROGRESS', intakeState: 'COMING_SOON', area: 'Lekki', description: 'Repair a leaking tap', revision: 3 } as const;
  vi.mocked(homeCareApi.mine).mockResolvedValue({ items: [request as never], total: 1 });
  vi.mocked(homeCareApi.detail).mockResolvedValue({ request: request as never, events: [{ id: 1, action: 'START', note: 'Work started on site.', createdAt: new Date().toISOString() }] });
  mount('/home-care/requests'); fireEvent.click(await screen.findByRole('button', { name: /#9/ }));
  await waitFor(() => expect(screen.getByText('Work started on site.')).toBeInTheDocument());
  expect(screen.queryByRole('button', { name: 'Cancel request' })).not.toBeInTheDocument();
});

it('shows a retry action instead of silently hiding services when the catalogue fails', async () => {
  vi.mocked(homeCareApi.services).mockRejectedValueOnce(Error('offline')).mockResolvedValueOnce([{ trade: 'PLUMBING', title: 'Plumbing', state: 'COMING_SOON' }]);
  mount('/', true);
  expect(await screen.findByRole('alert')).toHaveTextContent('couldn’t load');
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByText('Coming soon')).toBeInTheDocument();
});
