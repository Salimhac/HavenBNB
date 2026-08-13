import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  TrendingUp, Home, Calendar, DollarSign, Users, Eye, CheckCircle,
  XCircle, Clock, Plus, Pencil, Trash2, Star, BarChart3, ArrowUpRight, AlertCircle
} from 'lucide-react';
import { supabase, Property, Booking } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';

type ActiveTab = 'overview' | 'properties' | 'bookings';

const DEMO_STATS = {
  totalBookings: 248,
  totalRevenue: 128400,
  occupancyRate: 78,
  pendingRequests: 12,
  thisMonthRevenue: 18250,
  avgNightlyRate: 485,
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [tab, setTab] = useState<ActiveTab>('overview');
  const [properties, setProperties] = useState<Property[]>([]);
  const [bookings, setBookings] = useState<(Booking & { properties?: Property })[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [bookingFilter, setBookingFilter] = useState<string>('all');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const [propRes, bookRes] = await Promise.all([
      supabase.from('properties').select('*').order('created_at', { ascending: false }).limit(20),
      supabase.from('bookings').select('*, properties(*)').order('created_at', { ascending: false }).limit(50),
    ]);
    if (propRes.data) setProperties(propRes.data);
    if (bookRes.data) setBookings(bookRes.data as any);
    setLoading(false);
  };

  const updateBookingStatus = async (id: string, status: string) => {
    await supabase.from('bookings').update({ status }).eq('id', id);
    setBookings(prev => prev.map(b => b.id === id ? { ...b, status: status as any } : b));
  };

  const handleDeleteProperty = async (id: string) => {
    await supabase.from('properties').delete().eq('id', id);
    setProperties(prev => prev.filter(p => p.id !== id));
    setDeleteId(null);
  };

  const statusBadge = (status: string) => {
    const styles: Record<string, string> = {
      pending: 'bg-amber-100 text-amber-700',
      confirmed: 'bg-green-100 text-green-700',
      rejected: 'bg-red-100 text-red-700',
      cancelled: 'bg-gray-100 text-gray-600',
      completed: 'bg-blue-100 text-blue-700',
    };
    const icons: Record<string, React.ElementType> = {
      pending: Clock, confirmed: CheckCircle, rejected: XCircle,
      cancelled: XCircle, completed: CheckCircle,
    };
    const Icon = icons[status] || Clock;
    return (
      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${styles[status] || 'bg-gray-100 text-gray-600'}`}>
        <Icon size={10} />
        {status}
      </span>
    );
  };

  const filteredBookings = bookingFilter === 'all'
    ? bookings
    : bookings.filter(b => b.status === bookingFilter);

  const totalRevenue = bookings.filter(b => b.status === 'confirmed' || b.status === 'completed')
    .reduce((sum, b) => sum + b.total_amount, 0);

  if (loading) return (
    <div className="min-h-screen pt-20 flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-gold-400 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen pt-20 bg-gray-50">
      {/* Header */}
      <div className="bg-onyx-900 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-serif text-3xl font-semibold text-white mb-1">Host Dashboard</h1>
              <p className="text-onyx-400 text-sm">Welcome back{user ? `, ${user.email?.split('@')[0]}` : ''}! Here's what's happening with your properties.</p>
            </div>
            <button className="btn-gold text-sm" onClick={() => {}}>
              <Plus size={16} /> Add Property
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 mt-8 bg-onyx-800 rounded-xl p-1 w-fit">
            {[
              { key: 'overview', label: 'Overview', icon: BarChart3 },
              { key: 'properties', label: 'Properties', icon: Home },
              { key: 'bookings', label: 'Bookings', icon: Calendar },
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setTab(key as ActiveTab)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  tab === key
                    ? 'bg-gold-400 text-onyx-900'
                    : 'text-onyx-300 hover:text-white'
                }`}
              >
                <Icon size={15} /> {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {tab === 'overview' && (
          <div className="space-y-8 animate-fade-in">
            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Total Bookings', value: DEMO_STATS.totalBookings, icon: Calendar, color: 'bg-blue-500', suffix: '' },
                { label: 'Total Revenue', value: `$${DEMO_STATS.totalRevenue.toLocaleString()}`, icon: DollarSign, color: 'bg-green-500', suffix: '' },
                { label: 'Occupancy Rate', value: DEMO_STATS.occupancyRate, icon: TrendingUp, color: 'bg-purple-500', suffix: '%' },
                { label: 'Pending Requests', value: DEMO_STATS.pendingRequests, icon: Clock, color: 'bg-amber-500', suffix: '' },
              ].map(({ label, value, icon: Icon, color, suffix }) => (
                <div key={label} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                  <div className={`w-10 h-10 ${color} rounded-xl flex items-center justify-center mb-4`}>
                    <Icon size={18} className="text-white" />
                  </div>
                  <div className="font-serif text-2xl font-bold text-onyx-900">{value}{suffix}</div>
                  <div className="text-gray-500 text-sm mt-1">{label}</div>
                  <div className="flex items-center gap-1 text-green-500 text-xs mt-2 font-medium">
                    <ArrowUpRight size={12} /> +12% from last month
                  </div>
                </div>
              ))}
            </div>

            {/* Revenue from actual bookings */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="font-semibold text-onyx-900 mb-1">Live Booking Revenue</h3>
                <p className="text-sm text-gray-400 mb-4">From confirmed and completed bookings in the database</p>
                <div className="font-serif text-3xl font-bold text-onyx-900">${totalRevenue.toLocaleString()}</div>
                <div className="flex items-center gap-2 mt-2 text-sm text-gray-500">
                  <CheckCircle size={14} className="text-green-500" />
                  {bookings.filter(b => b.status === 'confirmed').length} confirmed bookings
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="font-semibold text-onyx-900 mb-4">Quick Actions</h3>
                <div className="space-y-3">
                  <button onClick={() => setTab('properties')} className="flex items-center gap-3 w-full p-3 bg-gray-50 hover:bg-gray-100 rounded-xl text-sm font-medium transition-colors text-onyx-800">
                    <Home size={16} className="text-gold-500" /> Manage Properties
                  </button>
                  <button onClick={() => setTab('bookings')} className="flex items-center gap-3 w-full p-3 bg-gray-50 hover:bg-gray-100 rounded-xl text-sm font-medium transition-colors text-onyx-800">
                    <Calendar size={16} className="text-gold-500" /> Review Bookings
                  </button>
                  <button onClick={() => navigate('/properties')} className="flex items-center gap-3 w-full p-3 bg-gray-50 hover:bg-gray-100 rounded-xl text-sm font-medium transition-colors text-onyx-800">
                    <Eye size={16} className="text-gold-500" /> View Live Listings
                  </button>
                </div>
              </div>
            </div>

            {/* Recent bookings preview */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-onyx-900">Recent Bookings</h3>
                <button onClick={() => setTab('bookings')} className="text-sm text-gold-500 font-medium hover:text-gold-600">View all</button>
              </div>
              {bookings.length === 0 ? (
                <div className="text-center py-8 text-gray-400">
                  <Calendar size={32} className="mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No bookings yet. They'll appear here as guests book properties.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-gray-400 text-xs uppercase tracking-wide border-b border-gray-100">
                        <th className="pb-3 text-left font-medium">Guest</th>
                        <th className="pb-3 text-left font-medium">Property</th>
                        <th className="pb-3 text-left font-medium">Dates</th>
                        <th className="pb-3 text-left font-medium">Amount</th>
                        <th className="pb-3 text-left font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {bookings.slice(0, 5).map(b => (
                        <tr key={b.id}>
                          <td className="py-3 font-medium text-onyx-800">{b.guest_name}</td>
                          <td className="py-3 text-gray-500 truncate max-w-[140px]">{(b as any).properties?.name || '—'}</td>
                          <td className="py-3 text-gray-500">{b.check_in} → {b.check_out}</td>
                          <td className="py-3 font-semibold text-onyx-900">${b.total_amount.toLocaleString()}</td>
                          <td className="py-3">{statusBadge(b.status)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'properties' && (
          <div className="space-y-4 animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="font-semibold text-onyx-900">{properties.length} Properties</h2>
                <p className="text-sm text-gray-500 mt-0.5">Manage your rental listings</p>
              </div>
              <button className="btn-gold text-sm"><Plus size={15} /> Add New Property</button>
            </div>

            {properties.map(p => (
              <div key={p.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-5">
                <img
                  src={p.cover_image || ''}
                  alt={p.name}
                  className="w-24 h-20 rounded-xl object-cover shrink-0"
                  onError={(e) => { (e.target as HTMLImageElement).src = 'https://images.pexels.com/photos/6585598/pexels-photo-6585598.jpeg?auto=compress&cs=tinysrgb&h=200&w=300'; }}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-onyx-900 truncate">{p.name}</h3>
                      <p className="text-sm text-gray-500 truncate">{p.location}</p>
                    </div>
                    <div className={`shrink-0 text-xs font-semibold px-2.5 py-1 rounded-full ${p.is_available ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {p.is_available ? 'Available' : 'Unavailable'}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-500">
                    <span className="flex items-center gap-1"><DollarSign size={13} />${p.price_per_night}/night</span>
                    <span className="flex items-center gap-1"><Users size={13} />Up to {p.max_guests} guests</span>
                    <span className="flex items-center gap-1"><Star size={13} className="text-gold-400 fill-gold-400" />{p.rating} ({p.review_count})</span>
                    <span className="capitalize text-xs bg-gray-100 px-2 py-0.5 rounded-full">{p.property_type}</span>
                  </div>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => navigate(`/properties/${p.id}`)}
                    className="p-2 border border-gray-200 rounded-lg hover:border-gold-400 hover:text-gold-500 transition-all"
                    title="View"
                  >
                    <Eye size={15} />
                  </button>
                  <button
                    className="p-2 border border-gray-200 rounded-lg hover:border-blue-400 hover:text-blue-500 transition-all"
                    title="Edit"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    onClick={() => setDeleteId(p.id)}
                    className="p-2 border border-gray-200 rounded-lg hover:border-red-400 hover:text-red-500 transition-all"
                    title="Delete"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'bookings' && (
          <div className="animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6">
              <div>
                <h2 className="font-semibold text-onyx-900">Booking Management</h2>
                <p className="text-sm text-gray-500 mt-0.5">{filteredBookings.length} booking{filteredBookings.length !== 1 ? 's' : ''}</p>
              </div>
              <div className="sm:ml-auto flex gap-2 flex-wrap">
                {['all', 'pending', 'confirmed', 'completed', 'rejected'].map(s => (
                  <button
                    key={s}
                    onClick={() => setBookingFilter(s)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize transition-all ${
                      bookingFilter === s ? 'bg-onyx-900 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-gray-300'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {filteredBookings.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
                <Calendar size={40} className="text-gray-300 mx-auto mb-3" />
                <h3 className="font-medium text-onyx-700 mb-1">No bookings yet</h3>
                <p className="text-sm text-gray-400">Bookings will appear here once guests make reservations.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredBookings.map(b => (
                  <div key={b.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-9 h-9 bg-gold-100 rounded-full flex items-center justify-center text-gold-600 font-semibold text-sm">
                            {b.guest_name[0]}
                          </div>
                          <div>
                            <div className="font-semibold text-onyx-900 text-sm">{b.guest_name}</div>
                            <div className="text-xs text-gray-400">{b.guest_email}</div>
                          </div>
                          <div className="ml-auto sm:hidden">{statusBadge(b.status)}</div>
                        </div>
                        <div className="flex flex-wrap gap-4 text-sm text-gray-500 ml-12">
                          <span className="flex items-center gap-1"><Home size={13} />{(b as any).properties?.name || 'Property'}</span>
                          <span className="flex items-center gap-1"><Calendar size={13} />{b.check_in} → {b.check_out}</span>
                          <span className="flex items-center gap-1"><Users size={13} />{b.guests} guest{b.guests !== 1 ? 's' : ''}</span>
                          <span className="font-semibold text-onyx-800">${b.total_amount.toLocaleString()}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 sm:ml-auto">
                        <div className="hidden sm:block">{statusBadge(b.status)}</div>
                        {b.status === 'pending' && (
                          <>
                            <button
                              onClick={() => updateBookingStatus(b.id, 'confirmed')}
                              className="flex items-center gap-1 px-3 py-1.5 bg-green-50 text-green-700 border border-green-200 rounded-lg text-xs font-medium hover:bg-green-100 transition-colors"
                            >
                              <CheckCircle size={12} /> Approve
                            </button>
                            <button
                              onClick={() => updateBookingStatus(b.id, 'rejected')}
                              className="flex items-center gap-1 px-3 py-1.5 bg-red-50 text-red-600 border border-red-200 rounded-lg text-xs font-medium hover:bg-red-100 transition-colors"
                            >
                              <XCircle size={12} /> Reject
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setDeleteId(null)} />
          <div className="relative bg-white rounded-2xl shadow-xl p-8 max-w-sm w-full animate-scale-in text-center">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle size={24} className="text-red-500" />
            </div>
            <h3 className="font-semibold text-onyx-900 mb-2">Delete Property?</h3>
            <p className="text-sm text-gray-500 mb-6">This action cannot be undone. All associated bookings and reviews will be affected.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="btn-outline flex-1 justify-center py-2.5 text-sm">Cancel</button>
              <button
                onClick={() => handleDeleteProperty(deleteId)}
                className="flex-1 bg-red-500 text-white font-semibold py-2.5 px-4 rounded-lg hover:bg-red-600 transition-colors text-sm"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
