import { useNavigate } from 'react-router-dom';
import { Shield, Globe, Heart, Award, ArrowRight, Users, Home, Star } from 'lucide-react';

const TEAM = [
  { name: 'Alexandra Sterling', role: 'CEO & Co-Founder', img: 'https://images.pexels.com/photos/1130626/pexels-photo-1130626.jpeg?auto=compress&cs=tinysrgb&h=200&w=200' },
  { name: 'Marcus Osei', role: 'Head of Properties', img: 'https://images.pexels.com/photos/1212984/pexels-photo-1212984.jpeg?auto=compress&cs=tinysrgb&h=200&w=200' },
  { name: 'Sophie Beaumont', role: 'Guest Experience Lead', img: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&h=200&w=200' },
  { name: 'James Hartwell', role: 'Technology Director', img: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&h=200&w=200' },
];

const VALUES = [
  { icon: Shield, title: 'Trust & Safety', desc: 'Every property is verified, every transaction protected. We put your security first, always.' },
  { icon: Globe, title: 'Global Reach', desc: 'From urban lofts to tropical villas, we connect travelers with extraordinary spaces worldwide.' },
  { icon: Heart, title: 'Genuine Hospitality', desc: 'We believe every stay should feel personal, warm, and memorable — not just transactional.' },
  { icon: Award, title: 'Premium Standards', desc: 'Our quality bar is set high. Properties that don\'t meet it simply don\'t appear on HavenStay.' },
];

export default function About() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen pt-20">
      {/* Hero */}
      <section className="relative h-72 flex items-end pb-12">
        <img
          src="https://images.pexels.com/photos/7546314/pexels-photo-7546314.jpeg?auto=compress&cs=tinysrgb&h=500&w=1600"
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 to-black/70" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="gold-divider" />
          <h1 className="font-serif text-4xl md:text-5xl font-bold text-white">About HavenStay</h1>
          <p className="text-white/80 mt-2 text-lg">Our story, our mission, our people</p>
        </div>
      </section>

      {/* Mission */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <div className="gold-divider" />
            <h2 className="section-title mb-6">Our Mission</h2>
            <div className="space-y-4 text-gray-600 leading-relaxed">
              <p>
                HavenStay was founded on a simple belief: everyone deserves an extraordinary place to stay.
                Whether you're a business executive needing a sophisticated city apartment, a family seeking a
                peaceful countryside retreat, or a couple celebrating a special occasion in a clifftop villa —
                we make it effortless to find and book the perfect property.
              </p>
              <p>
                We help travelers discover comfortable, secure, and memorable stays while enabling property
                owners to manage bookings effortlessly. Our platform combines the trust and curation of a
                premium hotel with the authenticity and variety of a private rental marketplace.
              </p>
              <p>
                Founded in 2021 and now operating in 120+ destinations across 40 countries, HavenStay has
                become the preferred choice for discerning travelers who refuse to compromise on quality.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <img src="https://images.pexels.com/photos/12720677/pexels-photo-12720677.jpeg?auto=compress&cs=tinysrgb&h=400&w=400" alt="" className="rounded-2xl object-cover h-48 w-full" />
            <img src="https://images.pexels.com/photos/7377669/pexels-photo-7377669.jpeg?auto=compress&cs=tinysrgb&h=400&w=400" alt="" className="rounded-2xl object-cover h-48 w-full mt-8" />
            <img src="https://images.pexels.com/photos/6585598/pexels-photo-6585598.jpeg?auto=compress&cs=tinysrgb&h=400&w=400" alt="" className="rounded-2xl object-cover h-48 w-full -mt-8" />
            <img src="https://images.pexels.com/photos/1131573/pexels-photo-1131573.jpeg?auto=compress&cs=tinysrgb&h=400&w=400" alt="" className="rounded-2xl object-cover h-48 w-full" />
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-onyx-900 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { icon: Home, value: '10,000+', label: 'Premium Listings' },
              { icon: Users, value: '50,000+', label: 'Happy Guests' },
              { icon: Globe, value: '120+', label: 'Destinations' },
              { icon: Star, value: '4.9 / 5', label: 'Average Rating' },
            ].map(({ icon: Icon, value, label }) => (
              <div key={label} className="flex flex-col items-center">
                <Icon size={24} className="text-gold-400 mb-3" />
                <div className="font-serif text-3xl font-bold text-white">{value}</div>
                <div className="text-onyx-400 text-sm mt-1">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-12">
          <div className="gold-divider mx-auto" />
          <h2 className="section-title">Our Values</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {VALUES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-gold-50 rounded-xl flex items-center justify-center mb-4">
                <Icon size={22} className="text-gold-500" />
              </div>
              <h3 className="font-semibold text-onyx-900 mb-2">{title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Team */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="gold-divider mx-auto" />
            <h2 className="section-title">Meet the Team</h2>
            <p className="text-gray-500 mt-3 max-w-xl mx-auto">The passionate people behind HavenStay's mission to make every stay extraordinary.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {TEAM.map(({ name, role, img }) => (
              <div key={name} className="text-center group">
                <div className="w-24 h-24 mx-auto rounded-2xl overflow-hidden mb-4 shadow-md group-hover:shadow-xl transition-shadow duration-300">
                  <img src={img} alt={name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                </div>
                <h3 className="font-semibold text-onyx-900 text-sm">{name}</h3>
                <p className="text-gray-500 text-xs mt-0.5">{role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-4xl mx-auto px-4 py-20 text-center">
        <div className="gold-divider mx-auto" />
        <h2 className="section-title mb-4">Ready to experience HavenStay?</h2>
        <p className="text-gray-500 mb-8 max-w-xl mx-auto">Join thousands of travelers who have discovered their perfect stay through our platform.</p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button onClick={() => navigate('/properties')} className="btn-gold px-8 py-4">
            Browse Properties <ArrowRight size={17} />
          </button>
          <button onClick={() => navigate('/contact')} className="btn-outline px-8 py-4">
            Get in Touch
          </button>
        </div>
      </section>
    </div>
  );
}
