-- Seed data matching the existing frontend content

INSERT OR IGNORE INTO site_settings (setting_key, value_json) VALUES
(
  'contact',
  '{"contactEmail":"info.saibabastone@gmail.com","primaryPhone":"+91 93090 46886","secondaryPhone":"+91 89058 02640","locations":[{"type":"HEAD OFFICE","name":"Shri Sai Baba Stone Industries","address":"Nadanpur Mod, Baseri, Dholpur, Rajasthan - 328022, India","mapUrl":"https://www.google.com/maps/place/Shri+Sai+Baba+Stone+Industries/@26.7209298,77.5475214,17z/"},{"type":"MANUFACTURING UNIT","name":"Ambika Stone Industries","address":"Rundh ka pura, Sarmathura Road, Bari, Dholpur, Rajasthan - 328021, India","mapUrl":"https://www.google.com/maps/search/?api=1&query=Ambika+Stone+Industries+Rundh+ka+pura+Bari+Dholpur+Rajasthan+328021"}]}'
),
(
  'content',
  '{"headline":"Grounded in heritage. Made to endure.","intro":"Dholpur stone and architectural details, shaped with care for spaces that feel like they have always belonged."}'
),
(
  'notifications',
  '{"inquiry":true,"product":false,"weekly":true}'
);

INSERT OR IGNORE INTO products (
  slug, name, category, collection_type, enquiry_category, tag, detail,
  image_url, image_alt, colour, availability, edges, tile_size, thickness, slab_size,
  finishes_json, status, inquiry_count, sort_order
) VALUES
(
  'agra-red-sandstone',
  'Agra Red Sandstone',
  'Natural stone',
  'Stone',
  'Agra Red Sandstone',
  'Natural red tones',
  'Shades of warm Agra red, suited to timeless architectural spaces.',
  '/images/heritage-facade-evening.jpg',
  'Agra Red Sandstone photograph',
  'Shades of Agra red',
  'Tiles, Slabs, Blocks, Cobbles',
  'Both hand chiseled and machine cut (sawn)',
  '27×27, 56×42, 56×27.5, 56×56, 56×84, 29×29, 29×60, 60×60, 60×45, 60×90; cut-to-size tiles',
  '15–22 mm (natural); 18, 20, 22 mm (calibrated)',
  'Cut-to-size slabs up to 200 cm length and 60 cm width',
  '["Natural","Honed","Shot Blast","Slabs","Cut Sizes"]',
  'Published',
  18,
  1
),
(
  'dholpur-beige-sandstone',
  'Dholpur Beige Sandstone',
  'Natural stone',
  'Stone',
  'Dholpur Beige Sandstone',
  'Warm beige tones',
  'Soft beige hues that bring a calm, understated warmth.',
  '/images/sandstone-palace.jpg',
  'Dholpur Beige Sandstone photograph',
  'Warm beige and soft earthy tones',
  'Tiles, Slabs, Blocks, Cobbles',
  'Hand chiseled and machine cut (sawn)',
  'Standard and custom sizes available',
  'Natural and calibrated thickness options',
  'Cut-to-size slabs available on request',
  '["Natural","Honed","Shot Blast","Slabs","Cut Sizes"]',
  'Published',
  24,
  2
),
(
  'bansi-pink-sandstone',
  'Bansi Pink Sandstone',
  'Natural stone',
  'Stone',
  'Bansi Pink Sandstone',
  'Soft pink tones',
  'Gentle pink shades with a distinctive natural character.',
  '/images/carved-sandstone-courtyard.jpg',
  'Bansi Pink Sandstone photograph',
  'Soft, warm shades of pink',
  'Tiles, Slabs, Blocks, Cobbles',
  'Hand chiseled and machine cut (sawn)',
  'Standard and custom sizes available',
  'Natural and calibrated thickness options',
  'Cut-to-size slabs available on request',
  '["Natural","Honed","Shot Blast","Slabs","Cut Sizes"]',
  'Published',
  0,
  3
),
(
  'dholpur-pink-sandstone',
  'Dholpur Pink Sandstone',
  'Natural stone',
  'Stone',
  'Dholpur Pink Sandstone',
  'Dholpur pink',
  'A classic Dholpur pink palette for expressive indoor and outdoor spaces.',
  '/images/red-stone-waterfront.jpg',
  'Dholpur Pink Sandstone photograph',
  'Natural shades of Dholpur pink',
  'Tiles, Slabs, Blocks, Cobbles',
  'Hand chiseled and machine cut (sawn)',
  'Standard and custom sizes available',
  'Natural and calibrated thickness options',
  'Cut-to-size slabs available on request',
  '["Natural","Honed","Shot Blast","Slabs","Cut Sizes"]',
  'Published',
  0,
  4
),
(
  'stone-jali',
  'Stone Jali',
  'Architectural details',
  'Jali',
  'Stone jali',
  'Light & shadow',
  'Carved screens that bring light, pattern and privacy together.',
  '/images/jali-screen-pavilion.jpg',
  'Carved stone jali screen in a sandstone pavilion',
  NULL, NULL, NULL, NULL, NULL, NULL,
  '[]',
  'Published',
  12,
  5
),
(
  'door-mehrabs',
  'Door Mehrabs',
  'Architectural details',
  'Mehrab',
  'Door mehrabs',
  'Made to welcome',
  'An expressive entrance, shaped by timeless arches.',
  '/images/carved-archway.jpg',
  'Carved stone archway framed by ornate columns',
  NULL, NULL, NULL, NULL, NULL, NULL,
  '[]',
  'Published',
  7,
  6
),
(
  'artisan-creations',
  'Artisan Creations',
  'Architectural details',
  'Details',
  'Decorative stonework',
  'The finer details',
  'Finishing touches, panels and accents with a handcrafted feel.',
  '/images/carved-stone-ceiling.jpg',
  'Intricately carved sandstone ceiling and pillar',
  NULL, NULL, NULL, NULL, NULL, NULL,
  '[]',
  'Published',
  0,
  7
),
(
  'embossed-wall-tile',
  'Embossed Wall Tile',
  'CNC products',
  'CNC Products',
  'CNC Products - Embossed Wall Tile',
  'CNC carved detail',
  'CNC-carved embossed sandstone tiles with raised patterns and dimensional detail for feature walls.',
  '/images/stone-details-collage.jpg',
  'Embossed decorative wall tile photograph',
  NULL, NULL, NULL, NULL, NULL, NULL,
  '[]',
  'Draft',
  0,
  8
);

INSERT OR IGNORE INTO team_members (name, designation, image_url, sort_order) VALUES
('Murari Lal Garg', 'Managing Director', 'https://www.magnific.com/free-photos-vectors/user-profile', 1),

