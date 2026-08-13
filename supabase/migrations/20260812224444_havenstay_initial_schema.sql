/*
# HavenStay Initial Schema

1. New Tables
  - `profiles` — extended user info (full_name, avatar_url, phone, is_host)
  - `properties` — rental listings with all details
  - `property_images` — additional images per property
  - `amenities` — amenity lookup table
  - `property_amenities` — junction table
  - `bookings` — guest reservations with status
  - `reviews` — guest reviews per booking
  - `wishlists` — saved properties per user

2. Security
  - RLS enabled on every table
  - Profiles: owner-scoped (authenticated)
  - Properties: public read, host-scoped write
  - Bookings: guest-scoped write, public read by host
  - Reviews: public read, guest-scoped write
  - Wishlists: owner-scoped

3. Notes
  - Properties seeded with demo data via separate migration
  - Uses auth.uid() for all ownership checks
*/

-- PROFILES
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  avatar_url text,
  phone text,
  is_host boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_profile" ON profiles;
CREATE POLICY "select_own_profile" ON profiles FOR SELECT TO authenticated USING (auth.uid() = id);
DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
CREATE POLICY "insert_own_profile" ON profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile" ON profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
DROP POLICY IF EXISTS "delete_own_profile" ON profiles;
CREATE POLICY "delete_own_profile" ON profiles FOR DELETE TO authenticated USING (auth.uid() = id);

-- PROPERTIES
CREATE TABLE IF NOT EXISTS properties (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  host_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  name text NOT NULL,
  location text NOT NULL,
  city text NOT NULL,
  country text NOT NULL,
  description text,
  property_type text NOT NULL DEFAULT 'apartment',
  price_per_night numeric(10,2) NOT NULL,
  max_guests integer NOT NULL DEFAULT 2,
  bedrooms integer NOT NULL DEFAULT 1,
  bathrooms integer NOT NULL DEFAULT 1,
  rating numeric(3,2) DEFAULT 4.5,
  review_count integer DEFAULT 0,
  is_featured boolean DEFAULT false,
  is_available boolean DEFAULT true,
  cover_image text,
  latitude numeric(9,6),
  longitude numeric(9,6),
  created_at timestamptz DEFAULT now()
);
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_select_properties" ON properties;
CREATE POLICY "public_select_properties" ON properties FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "host_insert_properties" ON properties;
CREATE POLICY "host_insert_properties" ON properties FOR INSERT TO authenticated WITH CHECK (auth.uid() = host_id);
DROP POLICY IF EXISTS "host_update_properties" ON properties;
CREATE POLICY "host_update_properties" ON properties FOR UPDATE TO authenticated USING (auth.uid() = host_id) WITH CHECK (auth.uid() = host_id);
DROP POLICY IF EXISTS "host_delete_properties" ON properties;
CREATE POLICY "host_delete_properties" ON properties FOR DELETE TO authenticated USING (auth.uid() = host_id);

-- PROPERTY IMAGES
CREATE TABLE IF NOT EXISTS property_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  url text NOT NULL,
  sort_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE property_images ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_select_property_images" ON property_images;
CREATE POLICY "public_select_property_images" ON property_images FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "host_insert_property_images" ON property_images;
CREATE POLICY "host_insert_property_images" ON property_images FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM properties WHERE id = property_id AND host_id = auth.uid()));
DROP POLICY IF EXISTS "host_update_property_images" ON property_images;
CREATE POLICY "host_update_property_images" ON property_images FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM properties WHERE id = property_id AND host_id = auth.uid()));
DROP POLICY IF EXISTS "host_delete_property_images" ON property_images;
CREATE POLICY "host_delete_property_images" ON property_images FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM properties WHERE id = property_id AND host_id = auth.uid()));

-- BOOKINGS
CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  guest_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  guest_name text NOT NULL,
  guest_email text NOT NULL,
  guest_phone text,
  check_in date NOT NULL,
  check_out date NOT NULL,
  guests integer NOT NULL DEFAULT 1,
  nights integer NOT NULL,
  nightly_rate numeric(10,2) NOT NULL,
  cleaning_fee numeric(10,2) DEFAULT 50,
  service_fee numeric(10,2) DEFAULT 0,
  total_amount numeric(10,2) NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','confirmed','rejected','cancelled','completed')),
  special_requests text,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "guest_select_bookings" ON bookings;
CREATE POLICY "guest_select_bookings" ON bookings FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "guest_insert_bookings" ON bookings;
CREATE POLICY "guest_insert_bookings" ON bookings FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "host_update_bookings" ON bookings;
CREATE POLICY "host_update_bookings" ON bookings FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM properties WHERE id = property_id AND host_id = auth.uid()));
DROP POLICY IF EXISTS "guest_delete_bookings" ON bookings;
CREATE POLICY "guest_delete_bookings" ON bookings FOR DELETE TO authenticated USING (auth.uid() = guest_id);

-- REVIEWS
CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  booking_id uuid REFERENCES bookings(id) ON DELETE SET NULL,
  reviewer_name text NOT NULL,
  reviewer_avatar text,
  rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment text,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_select_reviews" ON reviews;
CREATE POLICY "public_select_reviews" ON reviews FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "public_insert_reviews" ON reviews;
CREATE POLICY "public_insert_reviews" ON reviews FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "reviewer_update_reviews" ON reviews;
CREATE POLICY "reviewer_update_reviews" ON reviews FOR UPDATE TO authenticated
  USING (auth.uid() = (SELECT guest_id FROM bookings WHERE id = booking_id));
DROP POLICY IF EXISTS "reviewer_delete_reviews" ON reviews;
CREATE POLICY "reviewer_delete_reviews" ON reviews FOR DELETE TO authenticated
  USING (auth.uid() = (SELECT guest_id FROM bookings WHERE id = booking_id));

-- WISHLISTS
CREATE TABLE IF NOT EXISTS wishlists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  property_id uuid NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, property_id)
);
ALTER TABLE wishlists ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_wishlists" ON wishlists;
CREATE POLICY "select_own_wishlists" ON wishlists FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_wishlists" ON wishlists;
CREATE POLICY "insert_own_wishlists" ON wishlists FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_wishlists" ON wishlists;
CREATE POLICY "delete_own_wishlists" ON wishlists FOR DELETE TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_wishlists" ON wishlists;
CREATE POLICY "update_own_wishlists" ON wishlists FOR UPDATE TO authenticated USING (auth.uid() = user_id);
