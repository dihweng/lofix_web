import { Link } from 'react-router-dom';
import { useServiceVisibility } from '../hooks/useServiceVisibility';
import { LandingPage } from './LandingPage';
import { CustomerLayout } from '../components/layout/CustomerLayout';
import { ServicePromotions } from '../components/common/ServicePromotions';
export const HomePage = () => {
  const visibility = useServiceVisibility();
  if (visibility.cleaning) return <LandingPage />;
  return <CustomerLayout>
    <section className="bg-slate-950 text-white px-4 py-16"><div className="max-w-7xl mx-auto"><p className="text-emerald-300 font-semibold">Welcome to Lofix</p><h1 className="text-3xl sm:text-5xl font-bold mt-4">Services for the way you live.</h1><p className="text-slate-300 mt-5">{visibility.apartments || visibility.bills ? 'Explore the services currently available from Lofix.' : 'We’re preparing our services. Contact our team for updates.'}</p><Link to="/contact" className="inline-flex min-h-11 items-center text-emerald-300 underline mt-4">Contact Lofix</Link></div></section>
    <ServicePromotions includeCleaning />
  </CustomerLayout>;
};
