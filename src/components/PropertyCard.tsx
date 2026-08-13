import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, MapPin, Heart, Users, BedDouble, Bath } from 'lucide-react';
import { Property, supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';

type Props = {
  property: Property;
  wishlisted?: boolean;
  onWishlistChange?: () => void;
};

export default function PropertyCard({ property, wishlisted = false, onWishlistChange }: Props) {
  const { user } = useAuth();
  const [liked, setLiked] = useState(wishlisted);
  const [imgError, setImgError] = useState(false);

  const toggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!user) return;
    if (liked) {
      await supabase.from('wishlists').delete().eq('property_id', property.id).eq('user_id', user.id);
    } else {
      await supabase.from('wishlists').insert({ property_id: property.id });
    }
    setLiked(!liked);
    onWishlistChange?.();
  };

  const typeColors: Record<string, string> = {
    apartment: 'bg-blue-100 text-blue-700',
    villa: 'bg-emerald-100 text-emerald-700',
    studio: 'bg-purple-100 text-purple-700',
    cabin: 'bg-amber-100 text-amber-700',
    cottage: 'bg-rose-100 text-rose-700',
    penthouse: 'bg-gold-100 text-gold-700',
  };

  return (
    <Link to={`/properties/${property.id}`} className="group block">
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 card-hover h-full flex flex-col">
        {/* Image */}
        <div className="relative overflow-hidden h-56">
          {!imgError && property.cover_image ? (
            <img
              src={property.cover_image}
              alt={property.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-onyx-200 to-onyx-400 flex items-center justify-center">
              <BedDouble size={40} className="text-onyx-500" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />

          {/* Badges */}
          <div className="absolute top-3 left-3">
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${typeColors[property.property_type] || 'bg-gray-100 text-gray-700'}`}>
              {property.property_type}
            </span>
          </div>

          {/* Wishlist */}
          <button
            onClick={toggleWishlist}
            className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 ${
              liked ? 'bg-red-500 text-white' : 'bg-white/90 text-gray-600 hover:bg-white'
            }`}
          >
            <Heart size={14} fill={liked ? 'currentColor' : 'none'} />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 flex flex-col flex-1">
          <div className="flex items-start justify-between gap-2 mb-2">
            <h3 className="font-semibold text-onyx-900 text-base leading-tight group-hover:text-gold-500 transition-colors line-clamp-1">
              {property.name}
            </h3>
            <div className="flex items-center gap-1 shrink-0">
              <Star size={13} className="text-gold-400 fill-gold-400" />
              <span className="text-sm font-semibold text-onyx-800">{property.rating.toFixed(2)}</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-gray-500 text-sm mb-3">
            <MapPin size={13} />
            <span className="truncate">{property.location}</span>
          </div>

          <div className="flex items-center gap-4 text-xs text-gray-500 mb-4">
            <span className="flex items-center gap-1"><Users size={12} /> {property.max_guests} guests</span>
            <span className="flex items-center gap-1"><BedDouble size={12} /> {property.bedrooms} bed{property.bedrooms !== 1 ? 's' : ''}</span>
            <span className="flex items-center gap-1"><Bath size={12} /> {property.bathrooms} bath{property.bathrooms !== 1 ? 's' : ''}</span>
          </div>

          <div className="mt-auto flex items-center justify-between">
            <div>
              <span className="text-xl font-bold text-onyx-900">${property.price_per_night.toLocaleString()}</span>
              <span className="text-gray-400 text-sm"> /night</span>
            </div>
            <span className="text-xs text-gray-400">{property.review_count} reviews</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
