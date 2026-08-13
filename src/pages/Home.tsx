import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, CalendarDays, Users, Star, Shield, CreditCard, Zap, HeadphonesIcon, ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { supabase, Property } from '@/lib/supabase';
import PropertyCard from '@/components/PropertyCard';

const HERO_IMAGES = [
  'https://images.pexels.com/photos/7546314/pexels-photo-7546314.jpeg?auto=compress&cs=tinysrgb&h=900&w=1600',
  'https://images.pexels.com/photos/12720677/pexels-photo-12720677.jpeg?auto=compress&cs=tinysrgb&h=900&w=1600',
  'https://images.pexels.com/photos/7377669/pexels-photo-7377669.jpeg?auto=compress&cs=tinysrgb&h=900&w=1600',
];

const TESTIMONIALS = [
  { name: 'Emma Richardson', role: 'Business Executive', avatar: 'https://images.pexels.com/photos/1130626/pexels-photo-1130626.jpeg?auto=compress&cs=tinysrgb&h=100&w=100', rating: 5, text: 'HavenStay exceeded every expectation. The property was exactly as described, the check-in process was seamless, and the customer support team was phenomenal. I\'ll be booking again without hesitation.' },
  { name: 'David Osei', role: 'Travel Photographer', avatar: 'https://images.pexels.com/photos/1212984/pexels-photo-1212984.jpeg?auto=compress&cs=tinysrgb&h=100&w=100', rating: 5, text: 'As someone who travels 200+ days a year for work, I\'ve stayed everywhere. HavenStay properties consistently deliver a quality that rivals five-star hotels at a fraction of the cost. Absolutely brilliant.' },
  { name: 'Sophie Beaumont', role: 'Interior Designer', avatar: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&h=100&w=100', rating: 5, text: 'The curation of properties on HavenStay is unmatched. Every listing I\'ve chosen has been beautifully designed and impeccably maintained. This platform truly understands luxury.' },
];

const WHY_US = [
  { icon: Shield, title: 'Verified Properties', desc: 'Every listing is personally inspected and verified for quality, safety, and accuracy.' },
  { icon: CreditCard, title: 'Secure Payments', desc: 'Bank-level encryption protects your payment information at all times.' },
  { icon: Zap, title: 'Instant Booking', desc: 'Confirm your stay in seconds with our real-time availability system.' },
  { icon: HeadphonesIcon, title: '24/7 Support', desc: 'Our hospitality experts are available around the clock, wherever you are.' },
];

export default function Home() {
  const navigate = useNavigate();
  const [heroIdx, setHeroIdx] = useState(0);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const [search, setSearch] = useState({ location: '', checkIn: '', checkOut: '', guests: '1' });

  useEffect(() => {
    supabase.from('properties').select('*').eq('is_featured', true).order('created_at').then(({ data }) => {
      if (data) setProperties(data);
      setLoading(false);
    });

    const interval = setInterval(() => setHeroIdx(i => (i + 1) % HERO_IMAGES.length), 5000);
    return () => clearInterval(interval);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search.location) params.set('location', search.location);
    if (search.checkIn) params.set('checkIn', search.checkIn);
    if (search.checkOut) params.set('checkOut', search.checkOut);
    if (search.guests !== '1') params.set('guests', search.guests);
    navigate(`/properties?${params.toString()}`);
  };

  return (
    <div className="min-h-screen">
      {/* HERO */}
      <section className="relative h-screen min-h-[700px] flex items-center justify-center overflow-hidden">
        {HERO_IMAGES.map((src, i) => (
          <div
            key={i}
            className="absolute inset-0 transition-opacity duration-1000"
            style={{ opacity: i === heroIdx ? 1 : 0 }}
          >
            <img src={src} alt="" className="w-full h-full object-cover" />
          </div>
        ))}
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/40 to-black/60" />

        {/* Hero Content */}
        <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto animate-fade-in">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-2 mb-6 text-sm font-medium">
            <Star size={14} className="text-gold-400 fill-gold-400" />
            <span>Trusted by 50,000+ travelers worldwide</span>
          </div>
          <h1 className="font-serif text-5xl md:text-7xl font-bold mb-6 leading-tight">
            Find Your
            <span className="text-gold-400"> Perfect </span>
            Stay
          </h1>
          <p className="text-lg md:text-xl text-white/80 max-w-2xl mx-auto mb-10 leading-relaxed">
            Book unique apartments, vacation homes, and premium accommodations with ease.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button onClick={() => navigate('/properties')} className="btn-gold text-base px-8 py-4">
              Browse Properties <ArrowRight size={18} />
            </button>
            <button onClick={() => navigate('/properties')} className="btn-outline text-base px-8 py-4 border-white text-white hover:bg-white hover:text-onyx-900">
              Book Now
            </button>
          </div>
        </div>

        {/* Hero Nav Dots */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2 z-10">
          {HERO_IMAGES.map((_, i) => (
            <button
              key={i}
              onClick={() => setHeroIdx(i)}
              className={`transition-all duration-300 rounded-full ${i === heroIdx ? 'w-8 h-2 bg-gold-400' : 'w-2 h-2 bg-white/50'}`}
            />
          ))}
        </div>
      </section>

      {/* SEARCH */}
      <section className="relative z-20 max-w-5xl mx-auto px-4 -mt-20">
        <form onSubmit={handleSearch} className="bg-white rounded-2xl shadow-2xl p-6 md:p-8 border border-gray-100">
          <h2 className="text-lg font-semibold text-onyx-900 mb-5">Where would you like to stay?</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gold-400" />
              <input
                type="text"
                placeholder="Location or property"
                value={search.location}
                onChange={e => setSearch({ ...search, location: e.target.value })}
                className="input-field pl-9"
              />
            </div>
            <div className="relative">
              <CalendarDays size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gold-400" />
              <input
                type="date"
                value={search.checkIn}
                onChange={e => setSearch({ ...search, checkIn: e.target.value })}
                className="input-field pl-9"
                min={new Date().toISOString().split('T')[0]}
              />
            </div>
            <div className="relative">
              <CalendarDays size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gold-400" />
              <input
                type="date"
                value={search.checkOut}
                onChange={e => setSearch({ ...search, checkOut: e.target.value })}
                className="input-field pl-9"
                min={search.checkIn || new Date().toISOString().split('T')[0]}
              />
            </div>
            <div className="relative">
              <Users size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gold-400" />
              <select
                value={search.guests}
                onChange={e => setSearch({ ...search, guests: e.target.value })}
                className="input-field pl-9 appearance-none"
              >
                {[1,2,3,4,5,6,8,10,12].map(n => (
                  <option key={n} value={n}>{n} Guest{n !== 1 ? 's' : ''}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="mt-4 flex justify-end">
            <button type="submit" className="btn-gold px-8 py-3.5">
              <Search size={17} /> Search Properties
            </button>
          </div>
        </form>
      </section>

      {/* FEATURED PROPERTIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 mt-12">
        <div className="flex items-end justify-between mb-12">
          <div>
            <div className="gold-divider" />
            <h2 className="section-title">Featured Properties</h2>
            <p className="text-gray-500 mt-3 max-w-xl">Handpicked stays that deliver exceptional experiences — from city penthouses to tropical villas.</p>
          </div>
          <button
            onClick={() => navigate('/properties')}
            className="hidden md:flex items-center gap-2 text-gold-500 font-semibold hover:text-gold-600 transition-colors"
          >
            View All <ArrowRight size={16} />
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-gray-100 rounded-2xl h-80 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map(p => <PropertyCard key={p.id} property={p} />)}
          </div>
        )}

        <div className="mt-8 text-center md:hidden">
          <button onClick={() => navigate('/properties')} className="btn-gold">
            View All Properties <ArrowRight size={16} />
          </button>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="bg-onyx-900 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <div className="gold-divider mx-auto" />
            <h2 className="font-serif text-3xl md:text-4xl font-semibold text-white">Why Choose HavenStay</h2>
            <p className="text-onyx-300 mt-3 max-w-xl mx-auto">We set the standard for premium short-term accommodations, combining trust, technology, and hospitality.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {WHY_US.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="text-center group">
                <div className="w-16 h-16 bg-onyx-800 border border-onyx-600 group-hover:border-gold-400 group-hover:bg-gold-400/10 rounded-2xl flex items-center justify-center mx-auto mb-4 transition-all duration-300">
                  <Icon size={28} className="text-gold-400" />
                </div>
                <h3 className="text-white font-semibold mb-2">{title}</h3>
                <p className="text-onyx-400 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* STATS BANNER */}
      <section className="bg-gold-400 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: '10,000+', label: 'Premium Properties' },
              { value: '50,000+', label: 'Happy Guests' },
              { value: '120+', label: 'Destinations' },
              { value: '4.9/5', label: 'Average Rating' },
            ].map(({ value, label }) => (
              <div key={label}>
                <div className="font-serif text-3xl md:text-4xl font-bold text-onyx-900">{value}</div>
                <div className="text-onyx-700 text-sm mt-1 font-medium">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="text-center mb-12">
          <div className="gold-divider mx-auto" />
          <h2 className="section-title">What Our Guests Say</h2>
          <p className="text-gray-500 mt-3 max-w-xl mx-auto">Real stories from travelers who experienced the HavenStay difference.</p>
        </div>

        <div className="relative">
          <div className="max-w-3xl mx-auto">
            {TESTIMONIALS.map((t, i) => (
              <div
                key={i}
                className={`transition-all duration-500 ${i === testimonialIdx ? 'block animate-fade-in' : 'hidden'}`}
              >
                <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 md:p-10 text-center">
                  <div className="flex justify-center mb-4">
                    {[...Array(t.rating)].map((_, j) => (
                      <Star key={j} size={18} className="text-gold-400 fill-gold-400" />
                    ))}
                  </div>
                  <p className="text-gray-600 text-lg leading-relaxed italic mb-8">"{t.text}"</p>
                  <div className="flex items-center justify-center gap-4">
                    <img src={t.avatar} alt={t.name} className="w-12 h-12 rounded-full object-cover" />
                    <div className="text-left">
                      <div className="font-semibold text-onyx-900">{t.name}</div>
                      <div className="text-gray-500 text-sm">{t.role}</div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-center gap-4 mt-6">
            <button
              onClick={() => setTestimonialIdx(i => (i - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)}
              className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center hover:border-gold-400 hover:text-gold-400 transition-colors"
            >
              <ChevronLeft size={18} />
            </button>
            {TESTIMONIALS.map((_, i) => (
              <button
                key={i}
                onClick={() => setTestimonialIdx(i)}
                className={`w-2 h-2 rounded-full transition-all ${i === testimonialIdx ? 'w-6 bg-gold-400' : 'bg-gray-300'}`}
              />
            ))}
            <button
              onClick={() => setTestimonialIdx(i => (i + 1) % TESTIMONIALS.length)}
              className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center hover:border-gold-400 hover:text-gold-400 transition-colors"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden">
        <img
          src="https://images.pexels.com/photos/8135492/pexels-photo-8135492.jpeg?auto=compress&cs=tinysrgb&h=600&w=1600"
          alt=""
          className="w-full h-96 object-cover"
        />
        <div className="absolute inset-0 bg-black/65 flex items-center justify-center">
          <div className="text-center text-white px-4 animate-fade-in">
            <h2 className="font-serif text-4xl md:text-5xl font-bold mb-4">
              Ready for your next getaway?
            </h2>
            <p className="text-white/80 text-lg mb-8 max-w-lg mx-auto">
              Thousands of extraordinary properties are waiting for you. Start planning today.
            </p>
            <button onClick={() => navigate('/properties')} className="btn-gold text-base px-10 py-4">
              Book Your Stay <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
