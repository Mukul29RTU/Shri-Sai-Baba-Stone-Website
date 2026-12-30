-- Main categories, shared/carving subcategories, and product foreign keys

CREATE TABLE IF NOT EXISTS main_categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'stone' CHECK (kind IN ('stone', 'carving')),
  intro TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  image_public_id TEXT,
  specs_json TEXT NOT NULL DEFAULT '[]',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS subcategories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  scope TEXT NOT NULL DEFAULT 'stone' CHECK (scope IN ('stone', 'carving')),
  main_category_id INTEGER,
  intro TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  image_public_id TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (main_category_id) REFERENCES main_categories(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_subcategories_scope ON subcategories(scope);
CREATE INDEX IF NOT EXISTS idx_subcategories_main_category ON subcategories(main_category_id);

ALTER TABLE products ADD COLUMN main_category_id INTEGER REFERENCES main_categories(id) ON DELETE SET NULL;
ALTER TABLE products ADD COLUMN subcategory_id INTEGER REFERENCES subcategories(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_products_main_category ON products(main_category_id);
CREATE INDEX IF NOT EXISTS idx_products_subcategory ON products(subcategory_id);

-- Seed the 4 primary Main Categories
INSERT OR IGNORE INTO main_categories (slug, name, kind, intro, image_url, specs_json, sort_order) VALUES
(
  'agra-red',
  'Agra Red',
  'stone',
  'Rich terracotta-red sandstone quarried from the Agra-Dholpur belt, prized for heritage monuments, facades, and heavy-duty paving.',
  '/images/agra-red-sandstone.jpg',
  '[{"label":"Colour","value":"Deep Red / Terracotta"},{"label":"Availability","value":"Slabs, Tiles, Blocks & Custom Sizes"},{"label":"Edges","value":"Hand Cut & Machine Cut"},{"label":"Tile Size (cms)","value":"30x30, 40x40, 60x30, 60x60, 60x90"},{"label":"Thickness","value":"15-50 mm (calibrated & uncalibrated)"},{"label":"Slab Size (cms)","value":"120x60 up to 240x120"},{"label":"Density","value":"2.45 - 2.65 g/cm³"},{"label":"Water Absorption","value":"< 1.8% by weight"},{"label":"Compressive Strength","value":"90 - 115 MPa"}]',
  1
),
(
  'white-beige-sandstone',
  'White Beige Sandstone',
  'stone',
  'Warm ivory and soft beige Dholpur sandstone with fine uniform grain, ideal for contemporary facades, courtyards, and carved details.',
  '/images/dholpur-beige-sandstone.jpg',
  '[{"label":"Colour","value":"Warm White / Soft Beige"},{"label":"Availability","value":"Slabs, Tiles, Blocks & Wall Cladding"},{"label":"Edges","value":"Hand Cut & Machine Cut"},{"label":"Tile Size (cms)","value":"30x30, 40x40, 60x30, 60x60, 60x90"},{"label":"Thickness","value":"15-50 mm (calibrated & uncalibrated)"},{"label":"Slab Size (cms)","value":"120x60 up to 240x120"},{"label":"Density","value":"2.38 - 2.55 g/cm³"},{"label":"Water Absorption","value":"< 2.0% by weight"},{"label":"Compressive Strength","value":"85 - 105 MPa"}]',
  2
),
(
  'pink-sandstone',
  'Pink Sandstone',
  'stone',
  'Subtle rose-pink Bansi Paharpur sandstone renowned for temple architecture, heritage restoration, and intricate stone carving.',
  '/images/bansi-pink-sandstone.jpg',
  '[{"label":"Colour","value":"Soft Rose Pink / Blush"},{"label":"Availability","value":"Slabs, Tiles, Blocks & Carving Blocks"},{"label":"Edges","value":"Hand Cut & Machine Cut"},{"label":"Tile Size (cms)","value":"30x30, 40x40, 60x30, 60x60, 60x90"},{"label":"Thickness","value":"15-50 mm (calibrated & uncalibrated)"},{"label":"Slab Size (cms)","value":"120x60 up to 240x120"},{"label":"Density","value":"2.40 - 2.58 g/cm³"},{"label":"Water Absorption","value":"< 1.9% by weight"},{"label":"Compressive Strength","value":"88 - 110 MPa"}]',
  3
),
(
  'carving-work',
  'Carving Work',
  'carving',
  'Handcrafted and CNC-assisted architectural stonework shaped by master artisans in Dholpur for temples, residences, and landscapes.',
  '/images/stone-details-collage.jpg',
  '[]',
  4
);

-- Seed Common Stone Subcategories (shared across Agra Red, White Beige Sandstone, Pink Sandstone)
INSERT OR IGNORE INTO subcategories (slug, name, scope, main_category_id, intro, image_url, sort_order) VALUES
('natural-finish', 'Natural Finish', 'stone', NULL, 'Split natural cleft surface highlighting authentic stone texture and slip resistance.', '/images/agra-red-sandstone.jpg', 1),
('honed-finish', 'Honed Finish', 'stone', NULL, 'Smooth matte-ground surface with refined tone for interiors and architectural cladding.', '/images/dholpur-beige-sandstone.jpg', 2),
('shot-blast-finish', 'Shot Blast Finish', 'stone', NULL, 'Textured anti-skid finish ideal for outdoor walkways, driveways, and pool decks.', '/images/bansi-pink-sandstone.jpg', 3),
('slabs', 'Slabs', 'stone', NULL, 'Large-format sawn and calibrated sandstone slabs ready for custom fabrication.', '/images/sandstone-blocks.jpg', 4);

-- Seed Carving Work Subcategories
INSERT OR IGNORE INTO subcategories (slug, name, scope, main_category_id, intro, image_url, sort_order) VALUES
('stone-temple', 'Stone Temple', 'carving', (SELECT id FROM main_categories WHERE slug = 'carving-work'), 'Custom-carved sandstone home temples, mandirs, shikhars, and garbhagriha structures.', '/images/carved-sandstone-courtyard.jpg', 1),
('stone-carving', 'Stone Carving', 'carving', (SELECT id FROM main_categories WHERE slug = 'carving-work'), 'Bespoke floral, geometric, and heritage relief panels carved in natural Dholpur stone.', '/images/stone-details-collage.jpg', 2),
('statue', 'Statue', 'carving', (SELECT id FROM main_categories WHERE slug = 'carving-work'), 'Hand-sculpted stone statues, deities, and figurative garden sculptures.', '/images/stone-details-collage.jpg', 3),
('fountain', 'Fountain', 'carving', (SELECT id FROM main_categories WHERE slug = 'carving-work'), 'Tiered courtyard fountains and carved water features for landscapes and villas.', '/images/carved-sandstone-courtyard.jpg', 4),
('stone-jali', 'Stone Jali', 'carving', (SELECT id FROM main_categories WHERE slug = 'carving-work'), 'Precision-cut and hand-finished stone lattice screens for ventilation, shade, and privacy.', '/images/stone-jalis.jpg', 5),
('jharokha', 'Jharokha', 'carving', (SELECT id FROM main_categories WHERE slug = 'carving-work'), 'Traditional overhanging carved stone balconies and window frames.', '/images/carved-sandstone-courtyard.jpg', 6),
('gazebo-hut', 'Gazebo / Hut', 'carving', (SELECT id FROM main_categories WHERE slug = 'carving-work'), 'Carved sandstone garden pavilions, chhatris, and outdoor seating gazebos.', '/images/carved-sandstone-courtyard.jpg', 7),
('lamps', 'Lamps', 'carving', (SELECT id FROM main_categories WHERE slug = 'carving-work'), 'Carved stone garden lanterns, pillar lamps, and courtyard lighting posts.', '/images/stone-details-collage.jpg', 8),
('benches', 'Benches', 'carving', (SELECT id FROM main_categories WHERE slug = 'carving-work'), 'Durable hand-carved sandstone benches for gardens, temples, and public plazas.', '/images/stone-details-collage.jpg', 9),
('cladding', 'Cladding', 'carving', (SELECT id FROM main_categories WHERE slug = 'carving-work'), 'Carved 3D wall cladding tiles and architectural facade panels.', '/images/stone-wall-cladding.jpg', 10),
('stone-gates', 'Stone Gates', 'carving', (SELECT id FROM main_categories WHERE slug = 'carving-work'), 'Grand carved entrance arches, pillars, and boundary gate structures.', '/images/carved-sandstone-courtyard.jpg', 11);
