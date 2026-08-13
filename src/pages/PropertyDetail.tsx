import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Star, MapPin, Users, BedDouble, Bath, Wifi, Car, Tv, UtensilsCrossed,
  Waves, Wind, ChevronLeft, ChevronRight, Heart, Share2, ArrowLeft,
  Calendar, Shield, CheckCircle
} from 'lucide-react';
import { supabase, Property, Review } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';

const AMENITY_ICONS: Record<string, React.ElementType> = {
  'WiFi': Wifi, 'Parking': Car, 'Smart TV': Tv,
  'Kitchen': UtensilsCrossed, 'Swimming Pool': Waves, 'Air Conditioning': Wind,
};

const ALL_AMENITIES = ['WiFi', 'Parking', 'Smart TV', 'Kitchen', 'Swimming Pool', 'Air Conditioning'];

function getPropertyAmenities(property: Property): string[] {
  const typeAmenities: Record<string, string[]> = {
    apartment: ['WiFi', 'Smart TV', 'Air Conditioning', 'Kitchen'],
    villa: ['WiFi', 'Swimming Pool', 'Parking', 'Kitchen', 'Air Conditioning', 'Smart TV'],
    studio: ['WiFi', 'Smart TV', 'Air Conditioning', 'Kitchen'],
    cabin: ['WiFi', 'Smart TV', 'Kitchen', 'Parking'],
    cottage: ['WiFi', 'Kitchen', 'Parking', 'Smart TV'],
    penthouse: ['WiFi', 'Swimming Pool', 'Smart TV', 'Kitchen', 'Air Conditioning', 'Parking'],
  };
  return typeAmenities[property.property_type] || ALL_AMENITIES;
}

export default function PropertyDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [property, setProperty] = useState<Property | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [imgIdx, setImgIdx] = useState(0);
  const [liked, setLiked] = useState(false);
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(1);

  const GALLERY_IMAGES = [
    property?.cover_image,
    'https://images.pexels.com/photos/7722168/pexels-photo-7722168.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/7045918/pexels-photo-7045918.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    'https://images.pexels.com/photos/2030037/pexels-photo-2030037.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  ].filter(Boolean) as string[];

  useEffect(() => {
    if (!id) return;
    Promise.all([
      supabase.from('properties').select('*').eq('id', id).maybeSingle(),
      supabase.from('reviews').select('*').eq('property_id', id).order('created_at', { ascending: false }),
    ]).then(([propRes, revRes]) => {
      if (propRes.data) setProperty(propRes.data);
      if (revRes.data) setReviews(revRes.data);
      setLoading(false);
    });

    if (user) {
      supabase.from('wishlists').select('id').eq('property_id', id).eq('user_id', user.id).maybeSingle()
        .then(({ data }) => setLiked(!!data));
    }
  }, [id, user]);

  const nights = checkIn && checkOut
    ? Math.max(0, Math.ceil((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86400000))
    : 0;

  const cleaningFee = 50;
  const serviceFee = property ? Math.round(property.price_per_night * nights * 0.12) : 0;
  const total = property ? property.price_per_night * nights + cleaningFee + serviceFee : 0;

  const handleReserve = () => {
    if (!property || !checkIn || !checkOut || nights <= 0) return;
    navigate(`/booking/${property.id}?checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}&nights=${nights}`);
  };

  const toggleWishlist = async () => {
    if (!user || !id) return;
    if (liked) {
      await supabase.from('wishlists').delete().eq('property_id', id).eq('user_id', user.id);
    } else {
      await supabase.from('wishlists').insert({ property_id: id });
    }
    setLiked(!liked);
  };

  if (loading) return (
    <div className="min-h-screen pt-20 flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-12 h-12 border-4 border-gold-400 border-t-transparent rounded-full animate-spin" />
        <p className="text-gray-500 text-sm">Loading property...</p>
      </div>
    </div>
  );

  if (!property) return (
    <div className="min-h-screen pt-20 flex items-center justify-center">
      <div className="text-center">
        <h2 className="font-serif text-2xl font-semibold mb-3">Property Not Found</h2>
        <button onClick={() => navigate('/properties')} className="btn-gold">Back to Properties</button>
      </div>
    </div>
  );

  const amenities = getPropertyAmenities(property);

  return (
    <div className="min-h-screen pt-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back */}
        <button onClick={() => navigate('/properties')} className="flex items-center gap-2 text-gray-500 hover:text-onyx-900 transition-colors mb-6 text-sm font-medium">
          <ArrowLeft size={16} /> Back to Properties
        </button>

        {/* Title Row */}
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <h1 className="font-serif text-3xl md:text-4xl font-semibold text-onyx-900 mb-2">{property.name}</h1>
            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
              <span className="flex items-center gap-1">
                <Star size={14} className="text-gold-400 fill-gold-400" />
                <strong>{property.rating}</strong> ({property.review_count} reviews)
              </span>
              <span className="flex items-center gap-1"><MapPin size={14} />{property.location}</span>
            </div>
          </div>
          <div className="flex gap-2">
            <button className="flex items-center gap-1.5 px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium hover:border-gray-300 transition-colors">
              <Share2 size={15} /> Share
            </button>
            <button
              onClick={toggleWishlist}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                liked ? 'bg-red-50 border border-red-200 text-red-600' : 'border border-gray-200 hover:border-gray-300'
              }`}
            >
              <Heart size={15} fill={liked ? 'currentColor' : 'none'} />
              {liked ? 'Saved' : 'Save'}
            </button>
          </div>
        </div>

        {/* Gallery */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mb-10 rounded-2xl overflow-hidden h-[420px]">
          <div className="md:col-span-2 relative">
            <img src={GALLERY_IMAGES[imgIdx]} alt={property.name} className="w-full h-full object-cover" />
            <button
              onClick={() => setImgIdx(i => (i - 1 + GALLERY_IMAGES.length) % GALLERY_IMAGES.length)}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 rounded-full flex items-center justify-center shadow-md hover:bg-white transition-colors"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              onClick={() => setImgIdx(i => (i + 1) % GALLERY_IMAGES.length)}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 rounded-full flex items-center justify-center shadow-md hover:bg-white transition-colors"
            >
              <ChevronRight size={18} />
            </button>
          </div>
          <div className="hidden md:grid grid-rows-2 gap-2">
            {GALLERY_IMAGES.slice(1, 3).map((src, i) => (
              <div key={i} className="overflow-hidden cursor-pointer" onClick={() => setImgIdx(i + 1)}>
                <img src={src} alt="" className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Left: Details */}
          <div className="lg:col-span-2 space-y-10">
            {/* Quick Stats */}
            <div className="flex flex-wrap gap-6 pb-8 border-b border-gray-100">
              {[
                { icon: Users, label: `${property.max_guests} Guests` },
                { icon: BedDouble, label: `${property.bedrooms} Bedroom${property.bedrooms !== 1 ? 's' : ''}` },
                { icon: Bath, label: `${property.bathrooms} Bathroom${property.bathrooms !== 1 ? 's' : ''}` },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-2.5 text-onyx-700">
                  <div className="w-10 h-10 bg-gold-50 rounded-lg flex items-center justify-center">
                    <Icon size={18} className="text-gold-500" />
                  </div>
                  <span className="font-medium text-sm">{label}</span>
                </div>
              ))}
              <div className="flex items-center gap-2.5 text-onyx-700">
                <div className="w-10 h-10 bg-gold-50 rounded-lg flex items-center justify-center">
                  <span className="text-xs font-bold text-gold-500 uppercase">{property.property_type.slice(0,3)}</span>
                </div>
                <span className="font-medium text-sm capitalize">{property.property_type}</span>
              </div>
            </div>

            {/* Description */}
            <div>
              <h2 className="font-serif text-xl font-semibold text-onyx-900 mb-4">About this property</h2>
              <p className="text-gray-600 leading-relaxed">{property.description}</p>
            </div>

            {/* Amenities */}
            <div>
              <h2 className="font-serif text-xl font-semibold text-onyx-900 mb-4">What's included</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {amenities.map(amenity => {
                  const Icon = AMENITY_ICONS[amenity] || CheckCircle;
                  return (
                    <div key={amenity} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                      <Icon size={18} className="text-gold-500" />
                      <span className="text-sm font-medium text-onyx-800">{amenity}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Map placeholder */}
            <div>
              <h2 className="font-serif text-xl font-semibold text-onyx-900 mb-4">Location</h2>
              <div className="bg-gray-100 rounded-2xl overflow-hidden h-56 flex items-center justify-center border border-gray-200 relative">
                <div className="text-center">
                  <MapPin size={32} className="text-gold-400 mx-auto mb-2" />
                  <p className="font-medium text-onyx-800">{property.location}</p>
                  <p className="text-sm text-gray-500 mt-1">{property.city}, {property.country}</p>
                </div>
                <div className="absolute inset-0 bg-gradient-to-br from-gray-200 to-gray-300 opacity-50 -z-10" />
              </div>
            </div>

            {/* Reviews */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-serif text-xl font-semibold text-onyx-900">
                  Guest Reviews
                  <span className="ml-2 inline-flex items-center gap-1 text-base font-normal text-gray-500">
                    <Star size={14} className="text-gold-400 fill-gold-400" />
                    {property.rating} ({property.review_count})
                  </span>
                </h2>
              </div>
              {reviews.length === 0 ? (
                <p className="text-gray-500 text-sm">No reviews yet for this property.</p>
              ) : (
                <div className="space-y-6">
                  {reviews.slice(0, 6).map(review => (
                    <div key={review.id} className="flex gap-4 pb-6 border-b border-gray-100 last:border-0 last:pb-0">
                      {review.reviewer_avatar ? (
                        <img src={review.reviewer_avatar} alt={review.reviewer_name} className="w-10 h-10 rounded-full object-cover shrink-0" />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-gold-100 flex items-center justify-center shrink-0 text-gold-600 font-semibold text-sm">
                          {review.reviewer_name[0]}
                        </div>
                      )}
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-semibold text-sm text-onyx-900">{review.reviewer_name}</span>
                          <span className="text-xs text-gray-400">{new Date(review.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>
                        </div>
                        <div className="flex gap-0.5 mb-2">
                          {[...Array(review.rating)].map((_, i) => (
                            <Star key={i} size={12} className="text-gold-400 fill-gold-400" />
                          ))}
                        </div>
                        <p className="text-sm text-gray-600 leading-relaxed">{review.comment}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: Booking Widget */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 bg-white rounded-2xl border border-gray-200 shadow-xl p-6">
              <div className="flex items-baseline gap-2 mb-6">
                <span className="font-serif text-3xl font-bold text-onyx-900">
                  ${property.price_per_night.toLocaleString()}
                </span>
                <span className="text-gray-400 text-sm">/night</span>
              </div>

              <div className="space-y-3 mb-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Check-in</label>
                  <div className="relative">
                    <Calendar size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="date"
                      value={checkIn}
                      onChange={e => setCheckIn(e.target.value)}
                      className="input-field pl-8 text-sm"
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Check-out</label>
                  <div className="relative">
                    <Calendar size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="date"
                      value={checkOut}
                      onChange={e => setCheckOut(e.target.value)}
                      className="input-field pl-8 text-sm"
                      min={checkIn || new Date().toISOString().split('T')[0]}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Guests</label>
                  <select
                    value={guests}
                    onChange={e => setGuests(Number(e.target.value))}
                    className="input-field text-sm"
                  >
                    {[...Array(property.max_guests)].map((_, i) => (
                      <option key={i + 1} value={i + 1}>{i + 1} Guest{i > 0 ? 's' : ''}</option>
                    ))}
                  </select>
                </div>
              </div>

              {nights > 0 && (
                <div className="bg-gray-50 rounded-xl p-4 mb-4 space-y-2 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <span>${property.price_per_night.toLocaleString()} × {nights} nights</span>
                    <span>${(property.price_per_night * nights).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Cleaning fee</span>
                    <span>${cleaningFee}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Service fee</span>
                    <span>${serviceFee.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-onyx-900 pt-2 border-t border-gray-200">
                    <span>Total</span>
                    <span>${total.toLocaleString()}</span>
                  </div>
                </div>
              )}

              <button
                onClick={handleReserve}
                disabled={nights <= 0}
                className="btn-gold w-full justify-center py-4 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {nights > 0 ? `Reserve Now — ${nights} night${nights !== 1 ? 's' : ''}` : 'Select dates to reserve'}
              </button>

              <div className="flex items-center justify-center gap-2 mt-4 text-xs text-gray-400">
                <Shield size={12} />
                <span>Free cancellation within 48 hours</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
