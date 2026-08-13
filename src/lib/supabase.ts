import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Property = {
  id: string;
  host_id: string | null;
  name: string;
  location: string;
  city: string;
  country: string;
  description: string | null;
  property_type: string;
  price_per_night: number;
  max_guests: number;
  bedrooms: number;
  bathrooms: number;
  rating: number;
  review_count: number;
  is_featured: boolean;
  is_available: boolean;
  cover_image: string | null;
  latitude: number | null;
  longitude: number | null;
  created_at: string;
};

export type Booking = {
  id: string;
  property_id: string;
  guest_id: string | null;
  guest_name: string;
  guest_email: string;
  guest_phone: string | null;
  check_in: string;
  check_out: string;
  guests: number;
  nights: number;
  nightly_rate: number;
  cleaning_fee: number;
  service_fee: number;
  total_amount: number;
  status: 'pending' | 'confirmed' | 'rejected' | 'cancelled' | 'completed';
  special_requests: string | null;
  created_at: string;
  properties?: Property;
};

export type Review = {
  id: string;
  property_id: string;
  booking_id: string | null;
  reviewer_name: string;
  reviewer_avatar: string | null;
  rating: number;
  comment: string | null;
  created_at: string;
};

export type Profile = {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  phone: string | null;
  is_host: boolean;
  created_at: string;
};
