import { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { CheckCircle, Shield, CreditCard, Calendar, Users, MapPin, Loader2, ArrowLeft } from 'lucide-react';
import { supabase, Property } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';

type Step = 'info' | 'payment' | 'confirmed';

export default function Booking() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const checkIn = searchParams.get('checkIn') || '';
  const checkOut = searchParams.get('checkOut') || '';
  const nights = Number(searchParams.get('nights') || 1);
  const guests = Number(searchParams.get('guests') || 1);

  const [property, setProperty] = useState<Property | null>(null);
  const [step, setStep] = useState<Step>('info');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [bookingId, setBookingId] = useState('');
  const [form, setForm] = useState({
    fullName: user?.user_metadata?.full_name || '',
    email: user?.email || '',
    phone: '',
    specialRequests: '',
    cardNumber: '4242 4242 4242 4242',
    cardName: '',
    cardExpiry: '12/28',
    cardCvv: '123',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!id) return;
    supabase.from('properties').select('*').eq('id', id).maybeSingle().then(({ data }) => {
      if (data) setProperty(data);
      setLoading(false);
    });
  }, [id]);

  const cleaningFee = 50;
  const serviceFee = property ? Math.round(property.price_per_night * nights * 0.12) : 0;
  const total = property ? property.price_per_night * nights + cleaningFee + serviceFee : 0;

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.fullName.trim()) e.fullName = 'Full name is required';
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = 'Valid email required';
    if (!form.phone.trim()) e.phone = 'Phone number is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleInfoNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) setStep('payment');
  };

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!property) return;
    setSubmitting(true);

    const { data, error } = await supabase.from('bookings').insert({
      property_id: property.id,
      guest_id: user?.id || null,
      guest_name: form.fullName,
      guest_email: form.email,
      guest_phone: form.phone,
      check_in: checkIn,
      check_out: checkOut,
      guests,
      nights,
      nightly_rate: property.price_per_night,
      cleaning_fee: cleaningFee,
      service_fee: serviceFee,
      total_amount: total,
      status: 'confirmed',
      special_requests: form.specialRequests || null,
    }).select('id').maybeSingle();

    setSubmitting(false);
    if (!error && data) {
      setBookingId(data.id);
      setStep('confirmed');
    }
  };

  if (loading) return (
    <div className="min-h-screen pt-20 flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-gold-400 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!property) return (
    <div className="min-h-screen pt-20 flex items-center justify-center">
      <div className="text-center">
        <h2 className="font-serif text-2xl mb-3">Property not found</h2>
        <button onClick={() => navigate('/properties')} className="btn-gold">Browse Properties</button>
      </div>
    </div>
  );

  if (step === 'confirmed') return (
    <div className="min-h-screen pt-20 bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-10 max-w-lg w-full text-center animate-scale-in">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle size={40} className="text-green-500" />
        </div>
        <h1 className="font-serif text-3xl font-semibold text-onyx-900 mb-3">Booking Confirmed!</h1>
        <p className="text-gray-500 mb-6">
          Your reservation at <strong className="text-onyx-900">{property.name}</strong> is confirmed.
          A confirmation has been sent to <strong>{form.email}</strong>.
        </p>

        <div className="bg-gray-50 rounded-xl p-5 text-left space-y-3 mb-6">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Booking ID</span>
            <span className="font-mono font-semibold text-onyx-800 text-xs">{bookingId.slice(0, 8).toUpperCase()}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Check-in</span>
            <span className="font-semibold text-onyx-800">{new Date(checkIn).toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric' })}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Check-out</span>
            <span className="font-semibold text-onyx-800">{new Date(checkOut).toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric' })}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Guests</span>
            <span className="font-semibold text-onyx-800">{guests}</span>
          </div>
          <div className="flex justify-between text-sm pt-2 border-t border-gray-200">
            <span className="font-semibold text-onyx-800">Total Paid</span>
            <span className="font-bold text-onyx-900 text-base">${total.toLocaleString()}</span>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <button onClick={() => navigate('/')} className="btn-gold w-full justify-center py-3.5">
            Return to Home
          </button>
          <button onClick={() => navigate('/properties')} className="btn-outline w-full justify-center py-3.5">
            Browse More Properties
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen pt-20 bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <button onClick={() => navigate(`/properties/${id}`)} className="flex items-center gap-2 text-gray-500 hover:text-onyx-900 transition-colors mb-6 text-sm font-medium">
          <ArrowLeft size={16} /> Back to property
        </button>

        {/* Step indicator */}
        <div className="flex items-center gap-3 mb-10">
          {['Guest Info', 'Payment'].map((label, i) => {
            const stepKeys: Step[] = ['info', 'payment'];
            const isActive = step === stepKeys[i];
            const isPast = (step === 'payment' && i === 0);
            return (
              <div key={label} className="flex items-center gap-3">
                <div className={`flex items-center gap-2 ${isActive ? 'text-onyx-900' : isPast ? 'text-green-600' : 'text-gray-400'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold border-2 transition-all duration-200 ${
                    isActive ? 'border-gold-400 bg-gold-400 text-onyx-900'
                    : isPast ? 'border-green-500 bg-green-500 text-white'
                    : 'border-gray-300 text-gray-400'
                  }`}>
                    {isPast ? <CheckCircle size={14} /> : i + 1}
                  </div>
                  <span className="text-sm font-medium hidden sm:block">{label}</span>
                </div>
                {i < 1 && <div className={`h-0.5 w-12 rounded ${isPast ? 'bg-green-400' : 'bg-gray-200'}`} />}
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form */}
          <div className="lg:col-span-2">
            {step === 'info' && (
              <form onSubmit={handleInfoNext} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 space-y-6">
                <h2 className="font-serif text-2xl font-semibold text-onyx-900">Guest Information</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-onyx-700 mb-1.5">Full Name *</label>
                    <input
                      type="text"
                      value={form.fullName}
                      onChange={e => setForm({ ...form, fullName: e.target.value })}
                      placeholder="Your full name"
                      className={`input-field ${errors.fullName ? 'border-red-400' : ''}`}
                    />
                    {errors.fullName && <p className="text-red-500 text-xs mt-1">{errors.fullName}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-onyx-700 mb-1.5">Email Address *</label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={e => setForm({ ...form, email: e.target.value })}
                      placeholder="you@email.com"
                      className={`input-field ${errors.email ? 'border-red-400' : ''}`}
                    />
                    {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-onyx-700 mb-1.5">Phone Number *</label>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={e => setForm({ ...form, phone: e.target.value })}
                      placeholder="+1 (555) 000-0000"
                      className={`input-field ${errors.phone ? 'border-red-400' : ''}`}
                    />
                    {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-onyx-700 mb-1.5">Special Requests <span className="text-gray-400 font-normal">(optional)</span></label>
                    <textarea
                      value={form.specialRequests}
                      onChange={e => setForm({ ...form, specialRequests: e.target.value })}
                      rows={3}
                      placeholder="Any special requirements, late check-in, dietary needs, etc."
                      className="input-field resize-none"
                    />
                  </div>
                </div>
                <button type="submit" className="btn-gold w-full justify-center py-4">
                  Continue to Payment
                </button>
              </form>
            )}

            {step === 'payment' && (
              <form onSubmit={handleConfirm} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 space-y-6">
                <h2 className="font-serif text-2xl font-semibold text-onyx-900">Payment Details</h2>

                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-700">
                  This is a demo booking platform. No real payment will be charged.
                  The card fields are pre-filled with test data.
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-onyx-700 mb-1.5">Card Number</label>
                    <div className="relative">
                      <CreditCard size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        value={form.cardNumber}
                        onChange={e => setForm({ ...form, cardNumber: e.target.value })}
                        className="input-field pl-9"
                        placeholder="4242 4242 4242 4242"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-onyx-700 mb-1.5">Cardholder Name</label>
                    <input
                      type="text"
                      value={form.cardName}
                      onChange={e => setForm({ ...form, cardName: e.target.value })}
                      placeholder={form.fullName || 'Name on card'}
                      className="input-field"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-onyx-700 mb-1.5">Expiry Date</label>
                      <input type="text" value={form.cardExpiry} onChange={e => setForm({ ...form, cardExpiry: e.target.value })} className="input-field" placeholder="MM/YY" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-onyx-700 mb-1.5">CVV</label>
                      <input type="text" value={form.cardCvv} onChange={e => setForm({ ...form, cardCvv: e.target.value })} className="input-field" placeholder="123" />
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-gray-400 bg-gray-50 rounded-lg p-3">
                  <Shield size={14} className="text-green-500 shrink-0" />
                  <span>Your payment information is encrypted and secured with 256-bit SSL</span>
                </div>

                <div className="flex gap-3">
                  <button type="button" onClick={() => setStep('info')} className="btn-outline flex-1 justify-center py-4">
                    Back
                  </button>
                  <button type="submit" disabled={submitting} className="btn-gold flex-1 justify-center py-4 disabled:opacity-60">
                    {submitting ? <><Loader2 size={16} className="animate-spin" /> Processing...</> : `Confirm — $${total.toLocaleString()}`}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Booking Summary */}
          <div>
            <div className="sticky top-24 bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h3 className="font-semibold text-onyx-900 mb-4">Booking Summary</h3>
              <img
                src={property.cover_image || ''}
                alt={property.name}
                className="w-full h-40 object-cover rounded-xl mb-4"
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
              />
              <h4 className="font-semibold text-onyx-900 mb-1">{property.name}</h4>
              <div className="flex items-center gap-1 text-sm text-gray-500 mb-4">
                <MapPin size={13} />
                <span>{property.location}</span>
              </div>

              <div className="space-y-2.5 text-sm border-t border-gray-100 pt-4">
                <div className="flex items-center gap-2 text-gray-600">
                  <Calendar size={13} />
                  <span>{checkIn} → {checkOut}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Users size={13} />
                  <span>{guests} guest{guests !== 1 ? 's' : ''} · {nights} night{nights !== 1 ? 's' : ''}</span>
                </div>
              </div>

              <div className="space-y-2 text-sm mt-4 pt-4 border-t border-gray-100">
                <div className="flex justify-between text-gray-600">
                  <span>${property.price_per_night.toLocaleString()} × {nights}n</span>
                  <span>${(property.price_per_night * nights).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Cleaning fee</span>
                  <span>${cleaningFee}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Service fee (12%)</span>
                  <span>${serviceFee.toLocaleString()}</span>
                </div>
                <div className="flex justify-between font-bold text-onyx-900 text-base pt-2 border-t border-gray-200">
                  <span>Total</span>
                  <span>${total.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
