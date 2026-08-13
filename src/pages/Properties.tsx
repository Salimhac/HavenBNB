import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, Search, X, ChevronDown } from 'lucide-react';
import { supabase, Property } from '@/lib/supabase';
import PropertyCard from '@/components/PropertyCard';

const PROPERTY_TYPES = ['All', 'Apartment', 'Villa', 'Studio', 'Cabin', 'Cottage', 'Penthouse'];
const SORT_OPTIONS = [
  { label: 'Most Popular', value: 'popular' },
  { label: 'Newest', value: 'newest' },
  { label: 'Price: Low to High', value: 'price_asc' },
  { label: 'Price: High to Low', value: 'price_desc' },
];

export default function Properties() {
  const [searchParams] = useSearchParams();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [search, setSearch] = useState(searchParams.get('location') || '');
  const [selectedType, setSelectedType] = useState('All');
  const [maxPrice, setMaxPrice] = useState(3000);
  const [minGuests, setMinGuests] = useState(1);
  const [sort, setSort] = useState('popular');

  const fetchProperties = useCallback(async () => {
    setLoading(true);
    let q = supabase.from('properties').select('*').lte('price_per_night', maxPrice).gte('max_guests', minGuests);

    if (selectedType !== 'All') q = q.eq('property_type', selectedType.toLowerCase());
    if (search) q = q.or(`name.ilike.%${search}%,location.ilike.%${search}%,city.ilike.%${search}%,country.ilike.%${search}%`);

    if (sort === 'newest') q = q.order('created_at', { ascending: false });
    else if (sort === 'price_asc') q = q.order('price_per_night', { ascending: true });
    else if (sort === 'price_desc') q = q.order('price_per_night', { ascending: false });
    else q = q.order('review_count', { ascending: false });

    const { data } = await q;
    setProperties(data || []);
    setLoading(false);
  }, [search, selectedType, maxPrice, minGuests, sort]);

  useEffect(() => {
    const timer = setTimeout(fetchProperties, 300);
    return () => clearTimeout(timer);
  }, [fetchProperties]);

  const clearFilters = () => {
    setSearch('');
    setSelectedType('All');
    setMaxPrice(3000);
    setMinGuests(1);
    setSort('popular');
  };

  const activeFiltersCount = [
    selectedType !== 'All',
    maxPrice < 3000,
    minGuests > 1,
  ].filter(Boolean).length;

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      {/* Header */}
      <div className="bg-onyx-900 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-serif text-4xl font-semibold text-white mb-2">All Properties</h1>
          <p className="text-onyx-300">Discover handpicked luxury stays around the world</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search + Sort bar */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by location, city, or property name..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="input-field pl-9 bg-white"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                <X size={14} />
              </button>
            )}
          </div>

          <div className="relative">
            <select
              value={sort}
              onChange={e => setSort(e.target.value)}
              className="input-field bg-white pr-8 appearance-none min-w-[200px]"
            >
              {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>

          <button
            onClick={() => setFiltersOpen(!filtersOpen)}
            className={`flex items-center gap-2 px-5 py-3 rounded-lg border font-medium text-sm transition-all duration-200 ${
              activeFiltersCount > 0
                ? 'bg-onyx-900 text-white border-onyx-900'
                : 'bg-white text-onyx-800 border-gray-200 hover:border-gold-400'
            }`}
          >
            <SlidersHorizontal size={16} />
            Filters
            {activeFiltersCount > 0 && (
              <span className="bg-gold-400 text-onyx-900 text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                {activeFiltersCount}
              </span>
            )}
          </button>
        </div>

        {/* Filter Panel */}
        {filtersOpen && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6 animate-slide-up">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-semibold text-onyx-900">Filter Properties</h3>
              {activeFiltersCount > 0 && (
                <button onClick={clearFilters} className="text-sm text-gold-500 hover:text-gold-600 font-medium">
                  Clear all
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">Property Type</label>
                <div className="flex flex-wrap gap-2">
                  {PROPERTY_TYPES.map(type => (
                    <button
                      key={type}
                      onClick={() => setSelectedType(type)}
                      className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
                        selectedType === type
                          ? 'bg-onyx-900 text-white'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Max Price: <span className="text-gold-500 font-semibold">${maxPrice.toLocaleString()}/night</span>
                </label>
                <input
                  type="range"
                  min={50}
                  max={3000}
                  step={50}
                  value={maxPrice}
                  onChange={e => setMaxPrice(Number(e.target.value))}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-gray-400 mt-1">
                  <span>$50</span>
                  <span>$3,000</span>
                </div>
              </div>

              {/* Guests */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Min Guests: <span className="text-gold-500 font-semibold">{minGuests}+</span>
                </label>
                <div className="flex gap-2 flex-wrap">
                  {[1, 2, 4, 6, 8, 10].map(n => (
                    <button
                      key={n}
                      onClick={() => setMinGuests(n)}
                      className={`w-10 h-10 rounded-lg text-sm font-medium transition-all duration-200 ${
                        minGuests === n
                          ? 'bg-onyx-900 text-white'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {n}+
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Type Pills (quick filter) */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {PROPERTY_TYPES.map(type => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                selectedType === type
                  ? 'bg-onyx-900 text-white'
                  : 'bg-white text-gray-600 border border-gray-200 hover:border-gold-400'
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        {/* Results Header */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-gray-600 text-sm">
            {loading ? 'Searching...' : `${properties.length} propert${properties.length !== 1 ? 'ies' : 'y'} found`}
          </p>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => <div key={i} className="bg-white rounded-2xl h-80 animate-pulse" />)}
          </div>
        ) : properties.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search size={24} className="text-gray-400" />
            </div>
            <h3 className="font-semibold text-onyx-900 mb-2">No properties found</h3>
            <p className="text-gray-500 text-sm mb-4">Try adjusting your search or filters</p>
            <button onClick={clearFilters} className="btn-gold text-sm">Clear Filters</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map(p => <PropertyCard key={p.id} property={p} />)}
          </div>
        )}
      </div>
    </div>
  );
}
