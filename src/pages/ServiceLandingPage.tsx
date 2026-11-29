import { Link } from 'react-router-dom';
import { ArrowRight, Building2, CalendarDays, Home, MapPin, Zap, Smartphone, Wifi, Tv, ShieldCheck, Receipt, Search } from 'lucide-react';
import { CustomerLayout } from '../components/layout/CustomerLayout';
import { useServiceVisibility } from '../hooks/useServiceVisibility';

const apartmentFeatures = [
  { icon: CalendarDays, title: 'Short stays', text: 'Find a furnished apartment for a work trip, a weekend away or a longer visit.', href: '/shortlets?purpose=SHORTLET', action: 'Browse shortlets' },
  { icon: Home, title: 'A place to call home', text: 'Explore rental listings, ask questions and arrange an inspection with the agent.', href: '/shortlets?purpose=RENT', action: 'Explore rentals' },
  { icon: Building2, title: 'Your next property', text: 'View properties for sale and enquire about the details before making a decision.', href: '/shortlets?purpose=SALE', action: 'Explore properties' },
];
const billFeatures = [
  { icon: Zap, title: 'Electricity', text: 'Verify your meter details and purchase electricity through the utility checkout.' },
  { icon: Smartphone, title: 'Airtime', text: 'Top up your number or send airtime to someone else.' },
  { icon: Wifi, title: 'Mobile data', text: 'Explore available networks and data bundles for your phone.' },
  { icon: Tv, title: 'TV subscriptions', text: 'Renew a supported television subscription using your customer details.' },
];
export const ServiceLandingPage = ({ service }: { service: 'apartments' | 'bills' }) => {
  const visibility = useServiceVisibility();
  const apartments = service === 'apartments';
  return <CustomerLayout>
    {!visibility[service] && <div className="bg-amber-50 border-b border-amber-200 px-4 py-3 text-sm text-amber-900"><div className="max-w-7xl mx-auto">Service preview · Not currently promoted on the Lofix homepage. Booking and payment actions still use the normal service.</div></div>}
    <section className="bg-slate-950 text-white">
      <div className="max-w-7xl mx-auto grid lg:grid-cols-2">
        <div className="px-4 sm:px-8 py-10 sm:py-20">
          <p className="text-emerald-300 text-sm font-semibold">{apartments ? 'Lofix Apartments & Property' : 'Lofix Bills & Utilities'}</p>
          <h1 className="text-3xl sm:text-5xl font-bold leading-tight mt-5">{apartments ? 'Find your next stay. Discover your next home.' : 'Everyday bills. One familiar place.'}</h1>
          <p className="text-slate-300 mt-5 leading-relaxed max-w-xl">{apartments ? 'Explore shortlets, rentals and properties for sale. Compare the details, speak with an agent and take the next step at your own pace.' : 'Manage electricity, airtime, data and television payments with Lofix. Review your details, pay securely and keep track of each transaction.'}</p>
          <div className="flex flex-col sm:flex-row gap-3 mt-7">
            <Link to={apartments ? '/shortlets' : '/utilities'} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 font-semibold hover:bg-emerald-500">{apartments ? 'Explore properties' : 'Pay a bill'}<ArrowRight className="w-4 h-4" /></Link>
            <a href="#service-overview" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-slate-600 px-6 py-3 font-semibold">How it works</a>
          </div>
        </div>
        {apartments ? <div className="relative min-h-[240px] sm:min-h-[360px]"><img src="https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80" alt="Bright furnished apartment living room" className="absolute inset-0 w-full h-full object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 to-transparent" /></div> :
        <div className="grid grid-cols-2 gap-4 p-6 sm:p-12 items-center">{billFeatures.map(({ icon: Icon, title }) => <div key={title} className="rounded-2xl border border-slate-700 bg-slate-900 p-6 sm:p-8"><Icon className="w-8 h-8 text-emerald-300 mb-4" /><p className="font-semibold">{title}</p></div>)}</div>}
      </div>
    </section>
    <section className="max-w-7xl mx-auto px-4 sm:px-8 py-10 sm:py-16">
      <p className="text-xs uppercase tracking-widest font-bold text-emerald-700">{apartments ? 'A space for every chapter' : 'Take care of the essentials'}</p>
      <h2 className="text-2xl sm:text-3xl font-bold mt-3">{apartments ? 'Stay, rent or buy.' : 'Choose what you need.'}</h2>
      <div className={`grid sm:grid-cols-2 ${apartments ? 'lg:grid-cols-3' : 'lg:grid-cols-4'} gap-5 mt-7`}>
        {(apartments ? apartmentFeatures : billFeatures.map(feature => ({ ...feature, href: '/utilities', action: 'Open utility checkout' }))).map(({ icon: Icon, title, text, href, action }) => <article key={title} className="rounded-2xl bg-white border border-slate-200 p-6 flex flex-col"><Icon className="text-emerald-700 w-8 h-8" /><h3 className="text-lg font-bold mt-4">{title}</h3><p className="text-sm text-slate-600 mt-3 mb-5">{text}</p><Link className="mt-auto min-h-11 inline-flex items-center text-sm font-bold text-emerald-700" to={href}>{action} →</Link></article>)}
      </div>
    </section>
    <section id="service-overview" className="bg-emerald-50 border-y border-emerald-100 scroll-mt-24"><div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 sm:py-16"><h2 className="text-2xl sm:text-3xl font-bold">{apartments ? 'From browsing to your next step.' : 'Simple steps, clear records.'}</h2><div className="grid md:grid-cols-3 gap-8 mt-8">
      {(apartments ? [
        { icon: Search, title: 'Explore your options', text: 'Browse property details, location, photos and available pricing.' },
        { icon: MapPin, title: 'Check the details', text: 'Enquire about rentals and sales, or choose dates for a shortlet quote.' },
        { icon: CalendarDays, title: 'Arrange your next step', text: 'Schedule an inspection with the agent or complete an available shortlet booking.' },
      ] : [
        { icon: Search, title: 'Select your service', text: 'Choose a provider and enter the required meter, phone or subscription details.' },
        { icon: ShieldCheck, title: 'Review and pay', text: 'Check the amount and customer details before proceeding to payment.' },
        { icon: Receipt, title: 'Track the result', text: 'View the delivery status and transaction details from your account.' },
      ]).map(({ icon: Icon, title, text }, i) => <div key={title}><Icon className="w-7 h-7 text-emerald-700" /><h3 className="font-bold mt-4">{i + 1}. {title}</h3><p className="text-sm text-slate-600 mt-2">{text}</p></div>)}
    </div></div></section>
    <section className="max-w-7xl mx-auto px-4 sm:px-8 py-10 sm:py-16 flex flex-col sm:flex-row gap-5 sm:items-center sm:justify-between"><div><h2 className="text-2xl font-bold">Need a hand?</h2><p className="text-slate-600 mt-2">Our support team can help you understand the next steps.</p></div><Link to="/contact" className="inline-flex min-h-12 items-center justify-center rounded-xl bg-emerald-700 text-white px-6 font-semibold">Contact Lofix</Link></section>
  </CustomerLayout>;
};
