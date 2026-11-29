import { Link } from 'react-router-dom';
import { Building2, Zap, Sparkles, ArrowRight } from 'lucide-react';
import { useServiceVisibility } from '../../hooks/useServiceVisibility';
export const ServicePromotions = ({ includeCleaning = false }: { includeCleaning?: boolean }) => {
  const visibility = useServiceVisibility();
  const cards = [
    { key: 'cleaning' as const, title: 'Cleaning & home services', text: 'Plan a regular clean, a one-off visit or help with household chores.', path: '/home-services', icon: Sparkles },
    { key: 'apartments' as const, title: 'Apartments & property', text: 'Discover short stays and explore properties for rent or sale.', path: '/apartments', icon: Building2 },
    { key: 'bills' as const, title: 'Bills & utilities', text: 'Electricity, airtime, data and television payments in one place.', path: '/bills', icon: Zap },
  ].filter(card => visibility[card.key] && (includeCleaning || card.key !== 'cleaning'));
  if (!cards.length) return null;
  return <section aria-label="Explore Lofix services" className="max-w-7xl mx-auto px-4 sm:px-8 py-10 sm:py-16">
    <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">More from Lofix</h2>
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-6">
      {cards.map(({ key, title, text, path, icon: Icon }) => <Link key={key} to={path} className="group rounded-2xl border border-slate-200 bg-white p-6 hover:border-emerald-400 focus-visible:outline-emerald-600">
        <Icon className="w-8 h-8 text-emerald-700" /><h3 className="mt-4 text-lg font-bold">{title}</h3><p className="text-sm text-slate-600 mt-2">{text}</p><span className="mt-5 flex items-center gap-2 font-semibold text-sm text-emerald-700">Explore <ArrowRight className="w-4 h-4" /></span>
      </Link>)}
    </div>
  </section>;
};
