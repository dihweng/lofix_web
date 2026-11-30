import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Droplets, Hammer, Wrench, Zap } from 'lucide-react';
import { homeCareApi } from '../../api/homeCare';
const icons = { PLUMBING: Droplets, ELECTRICAL: Zap, CARPENTRY: Hammer, WELDING: Wrench };
export const HomeCareServices = () => {
  const query = useQuery({ queryKey: ['home-care-services'], queryFn: homeCareApi.services, staleTime: 10000, refetchInterval: 30000 });
  if (query.isPending || query.isError) return <section id="home-care-services" className="max-w-7xl mx-auto px-4 sm:px-8 py-10 scroll-mt-24" aria-label="Home repairs and maintenance"><h2 className="text-2xl font-bold">Home repairs & maintenance</h2>{query.isPending ? <p className="mt-4" role="status">Loading home-care services…</p> : <p className="mt-4" role="alert">We couldn’t load our home-care services. <button onClick={() => query.refetch()} className="text-emerald-700 underline min-h-11">Try again</button></p>}</section>;
  if (!query.data?.length) return null;
  return <section id="home-care-services" className="max-w-7xl mx-auto px-4 sm:px-8 py-10 sm:py-16 scroll-mt-24" aria-label="Home repairs and maintenance">
    <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">Lofix Home Care</p><h2 className="mt-3 text-2xl sm:text-3xl font-bold">Care beyond cleaning.</h2><p className="mt-4 max-w-2xl text-slate-600">We’re building a team for repairs and maintenance. Register your interest in upcoming services, or send a request where a service is available. A request does not confirm a visit.</p>
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-7">{query.data.map(service => { const Icon = icons[service.trade]; return <article key={service.trade} className="rounded-2xl border border-slate-200 p-5 flex flex-col"><Icon className="w-8 h-8 text-emerald-700" /><h3 className="font-bold mt-4">{service.title}</h3><span className="text-xs font-semibold text-amber-800 mt-2">{service.state === 'COMING_SOON' ? 'Coming soon' : 'Available for enquiries'}</span><p className="text-sm text-slate-600 mt-3 mb-4">{service.state === 'COMING_SOON' ? 'Tell us what you need. Our team can review your interest while we prepare this service.' : 'Tell us about the work. Our team will review the scope and discuss next steps.'}</p><Link className="min-h-11 inline-flex items-center mt-auto font-semibold text-sm text-emerald-700 underline" to={`/home-care/request/${service.trade.toLowerCase()}`}>{service.state === 'COMING_SOON' ? 'Register interest' : 'Request help'}</Link></article>; })}</div>
    <Link to="/home-care/requests" className="inline-flex min-h-11 items-center mt-4 text-sm font-semibold text-emerald-700">Track my home care requests →</Link>
  </section>;
};
