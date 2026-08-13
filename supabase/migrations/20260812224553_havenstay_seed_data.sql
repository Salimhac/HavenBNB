/*
# HavenStay Seed Data

1. Demo Properties
   - 6 featured properties of various types (apartment, villa, studio, cabin, cottage, penthouse)
   - Each has realistic pricing, location, rating, and cover images from Pexels

2. Demo Reviews
   - 3-4 reviews per property with realistic guest names and comments

3. Notes
   - All properties have host_id = NULL (demo mode, no real host account)
   - is_featured = true for all 6 so they appear on homepage
*/

INSERT INTO properties (name, location, city, country, description, property_type, price_per_night, max_guests, bedrooms, bathrooms, rating, review_count, is_featured, cover_image, latitude, longitude)
VALUES
(
  'Modern City Apartment',
  'Downtown Manhattan, New York',
  'New York',
  'USA',
  'A stunning contemporary apartment in the heart of Manhattan with floor-to-ceiling windows offering breathtaking city views. Features a fully equipped kitchen, high-speed WiFi, and access to a rooftop terrace. Perfect for business travelers and couples seeking a premium urban experience.',
  'apartment',
  285.00, 4, 2, 2, 4.92, 128,
  true,
  'https://images.pexels.com/photos/6585598/pexels-photo-6585598.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  40.712776, -74.005974
),
(
  'Luxury Beach Villa',
  'Maldives Water Villas, South Malé Atoll',
  'South Malé Atoll',
  'Maldives',
  'An exclusive overwater villa surrounded by turquoise lagoon waters. Enjoy a private infinity pool, direct ocean access from your deck, and panoramic sunset views. Full concierge service, daily housekeeping, and a private chef on request make this the ultimate luxury escape.',
  'villa',
  1250.00, 6, 3, 3, 4.98, 87,
  true,
  'https://images.pexels.com/photos/12720677/pexels-photo-12720677.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  3.202778, 73.220556
),
(
  'Executive Studio',
  'Mayfair, London',
  'London',
  'UK',
  'A sophisticated studio in the prestigious Mayfair district, steps from world-class dining and shopping. The space features designer furniture, a luxury marble bathroom, smart home automation, and a dedicated workspace. Ideal for the discerning solo traveler or couple.',
  'studio',
  195.00, 2, 1, 1, 4.85, 214,
  true,
  'https://images.pexels.com/photos/7045996/pexels-photo-7045996.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  51.510052, -0.143218
),
(
  'Mountain Retreat Cabin',
  'Swiss Alps, Zermatt',
  'Zermatt',
  'Switzerland',
  'A cozy yet luxurious alpine cabin with panoramic Matterhorn views. Featuring a wood-burning fireplace, hot tub on the deck, ski storage, and rustic-chic interiors. Wake up to mountain silence and fall asleep under a canopy of stars. Perfect for ski holidays and nature lovers.',
  'cabin',
  420.00, 8, 4, 3, 4.89, 63,
  true,
  'https://images.pexels.com/photos/29277637/pexels-photo-29277637.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  46.016882, 7.748020
),
(
  'Countryside Family Cottage',
  'Cotswolds, Gloucestershire',
  'Gloucestershire',
  'UK',
  'A beautifully restored 17th-century stone cottage nestled in the rolling English countryside. With a private garden, stone fireplace, exposed beams, and modern kitchen, it blends historic charm with contemporary comfort. Ideal for families and groups seeking a tranquil retreat.',
  'cottage',
  310.00, 10, 5, 3, 4.76, 142,
  true,
  'https://images.pexels.com/photos/1131573/pexels-photo-1131573.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  51.830311, -1.721783
),
(
  'Penthouse Suite',
  'Burj Khalifa District, Dubai',
  'Dubai',
  'UAE',
  'An ultra-luxurious penthouse on the 52nd floor with sweeping views of the Burj Khalifa, Dubai Fountain, and the city skyline. Features a private rooftop terrace, chef''s kitchen, cinema room, two jacuzzis, and round-the-clock concierge. The pinnacle of metropolitan luxury.',
  'penthouse',
  2200.00, 8, 4, 4, 5.00, 39,
  true,
  'https://images.pexels.com/photos/7377669/pexels-photo-7377669.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  25.197197, 55.274376
)
ON CONFLICT DO NOTHING;

-- Additional non-featured properties for the listings page
INSERT INTO properties (name, location, city, country, description, property_type, price_per_night, max_guests, bedrooms, bathrooms, rating, review_count, is_featured, cover_image, latitude, longitude)
VALUES
(
  'Tropical Garden Bungalow',
  'Ubud, Bali',
  'Bali',
  'Indonesia',
  'A serene jungle bungalow surrounded by rice terraces and tropical gardens. Features an outdoor bathtub, private plunge pool, and daily yoga classes on site.',
  'villa',
  175.00, 4, 2, 2, 4.88, 95,
  false,
  'https://images.pexels.com/photos/2476632/pexels-photo-2476632.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  -8.506540, 115.263771
),
(
  'Harbour View Loft',
  'The Rocks, Sydney',
  'Sydney',
  'Australia',
  'A dramatic loft apartment with direct harbour bridge views, just moments from the Opera House. Polished concrete floors, exposed brick, and a gourmet kitchen.',
  'apartment',
  340.00, 4, 2, 2, 4.91, 77,
  false,
  'https://images.pexels.com/photos/8135492/pexels-photo-8135492.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  -33.859972, 151.209320
),
(
  'Riad Palace',
  'Medina, Marrakech',
  'Marrakech',
  'Morocco',
  'A fully restored 12-room riad in the ancient medina, with a central fountain courtyard, rooftop terrace, hammam, and traditional Moroccan décor throughout.',
  'villa',
  890.00, 12, 6, 5, 4.94, 51,
  false,
  'https://images.pexels.com/photos/7546314/pexels-photo-7546314.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  31.628676, -7.992047
),
(
  'Lakeside Retreat',
  'Lake Como, Bellagio',
  'Bellagio',
  'Italy',
  'A romantic villa with private lakefront access, boat dock, and sweeping views across Lake Como to the Alps. Classic Italian architecture meets modern comfort.',
  'villa',
  680.00, 6, 3, 3, 4.97, 44,
  false,
  'https://images.pexels.com/photos/1268871/pexels-photo-1268871.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  45.988300, 9.261400
),
(
  'Santorini Clifftop Suite',
  'Oia, Santorini',
  'Santorini',
  'Greece',
  'A whitewashed cave suite carved into the caldera cliff, with a heated private pool and iconic Santorini sunset views. Breakfast delivered to your terrace daily.',
  'studio',
  520.00, 2, 1, 1, 4.99, 112,
  false,
  'https://images.pexels.com/photos/27164969/pexels-photo-27164969.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  36.461780, 25.376450
),
(
  'Ski Chalet Deluxe',
  'Chamonix, Mont-Blanc',
  'Chamonix',
  'France',
  'A 6-bedroom ski-in/ski-out chalet at the foot of Mont Blanc, featuring a heated outdoor pool, cinema, wine cellar, and dedicated ski valet.',
  'cabin',
  1150.00, 12, 6, 5, 4.87, 29,
  false,
  'https://images.pexels.com/photos/36206824/pexels-photo-36206824.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  45.924950, 6.869450
)
ON CONFLICT DO NOTHING;

-- Seed reviews for the 6 featured properties
WITH prop_ids AS (
  SELECT id, name FROM properties WHERE is_featured = true
)
INSERT INTO reviews (property_id, reviewer_name, reviewer_avatar, rating, comment)
SELECT
  p.id,
  r.reviewer_name,
  r.reviewer_avatar,
  r.rating,
  r.comment
FROM prop_ids p
CROSS JOIN LATERAL (
  VALUES
    ('James Hartwell', 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&h=100&w=100', 5, 'Absolutely world-class. Every detail was perfect and the host was incredibly responsive. Will definitely return.'),
    ('Sophia Laurent', 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&h=100&w=100', 5, 'I have stayed in many luxury properties but this exceeded all expectations. Stunning views and impeccable cleanliness.'),
    ('Marcus Chen', 'https://images.pexels.com/photos/1212984/pexels-photo-1212984.jpeg?auto=compress&cs=tinysrgb&h=100&w=100', 4, 'Beautiful space with thoughtful amenities. The location is unbeatable and check-in was seamless.'),
    ('Amelia Okonkwo', 'https://images.pexels.com/photos/1130626/pexels-photo-1130626.jpeg?auto=compress&cs=tinysrgb&h=100&w=100', 5, 'A dream stay. The photos do not do it justice — everything was even more impressive in person.')
) AS r(reviewer_name, reviewer_avatar, rating, comment)
ON CONFLICT DO NOTHING;
