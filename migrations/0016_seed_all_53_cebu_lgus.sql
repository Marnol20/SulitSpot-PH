-- SulitSpot PH — Official 53 Cebu Local Government Units (PSA 10-digit PSGC)
-- Migration: 0016_seed_all_53_cebu_lgus.sql
-- Source: Philippine Statistics Authority (PSA) PSGC (psgc.cloud / psa.gov.ph)
-- - 3 Highly Urbanized Cities (administratively independent of Cebu Province)
-- - 6 Component Cities
-- - 44 Municipalities

INSERT OR IGNORE INTO locations (psgc_code, slug, name, type, parent_psgc_code, region_code, province_code, is_active) VALUES
  ('0700000000', 'region-vii-central-visayas', 'Region VII (Central Visayas)', 'region', NULL, '0700000000', NULL, 1),
  ('0702200000', 'cebu-province', 'Cebu', 'province', '0700000000', '0700000000', '0702200000', 1),

  -- 3 Highly Urbanized Cities
  ('0730600000', 'cebu-city', 'Cebu City', 'highly_urbanized_city', '0700000000', '0700000000', NULL, 1),
  ('0731100000', 'lapu-lapu-city', 'Lapu-Lapu City', 'highly_urbanized_city', '0700000000', '0700000000', NULL, 1),
  ('0731300000', 'mandaue-city', 'Mandaue City', 'highly_urbanized_city', '0700000000', '0700000000', NULL, 1),

  -- 6 Component Cities
  ('0702211000', 'bogo-city', 'City of Bogo', 'component_city', '0702200000', '0700000000', '0702200000', 1),
  ('0702214000', 'carcar-city', 'City of Carcar', 'component_city', '0702200000', '0700000000', '0702200000', 1),
  ('0702223000', 'danao-city', 'City of Danao', 'component_city', '0702200000', '0700000000', '0702200000', 1),
  ('0702234000', 'naga-city', 'City of Naga', 'component_city', '0702200000', '0700000000', '0702200000', 1),
  ('0702250000', 'talisay-city', 'City of Talisay', 'component_city', '0702200000', '0700000000', '0702200000', 1),
  ('0702251000', 'toledo-city', 'City of Toledo', 'component_city', '0702200000', '0700000000', '0702200000', 1),

  -- 44 Municipalities
  ('0702201000', 'alcantara', 'Alcantara', 'municipality', '0702200000', '0700000000', '0702200000', 1),
  ('0702202000', 'alcoy', 'Alcoy', 'municipality', '0702200000', '0700000000', '0702200000', 1),
  ('0702203000', 'alegria', 'Alegria', 'municipality', '0702200000', '0700000000', '0702200000', 1),
  ('0702204000', 'aloguinsan', 'Aloguinsan', 'municipality', '0702200000', '0700000000', '0702200000', 1),
  ('0702205000', 'argao', 'Argao', 'municipality', '0702200000', '0700000000', '0702200000', 1),
  ('0702206000', 'asturias', 'Asturias', 'municipality', '0702200000', '0700000000', '0702200000', 1),
  ('0702207000', 'badian', 'Badian', 'municipality', '0702200000', '0700000000', '0702200000', 1),
  ('0702208000', 'balamban', 'Balamban', 'municipality', '0702200000', '0700000000', '0702200000', 1),
  ('0702209000', 'bantayan', 'Bantayan', 'municipality', '0702200000', '0700000000', '0702200000', 1),
  ('0702210000', 'barili', 'Barili', 'municipality', '0702200000', '0700000000', '0702200000', 1),
  ('0702212000', 'boljoon', 'Boljoon', 'municipality', '0702200000', '0700000000', '0702200000', 1),
  ('0702213000', 'borbon', 'Borbon', 'municipality', '0702200000', '0700000000', '0702200000', 1),
  ('0702215000', 'carmen', 'Carmen', 'municipality', '0702200000', '0700000000', '0702200000', 1),
  ('0702216000', 'catmon', 'Catmon', 'municipality', '0702200000', '0700000000', '0702200000', 1),
  ('0702218000', 'compostela', 'Compostela', 'municipality', '0702200000', '0700000000', '0702200000', 1),
  ('0702219000', 'consolacion', 'Consolacion', 'municipality', '0702200000', '0700000000', '0702200000', 1),
  ('0702220000', 'cordova', 'Cordova', 'municipality', '0702200000', '0700000000', '0702200000', 1),
  ('0702221000', 'daanbantayan', 'Daanbantayan', 'municipality', '0702200000', '0700000000', '0702200000', 1),
  ('0702222000', 'dalaguete', 'Dalaguete', 'municipality', '0702200000', '0700000000', '0702200000', 1),
  ('0702224000', 'dumanjug', 'Dumanjug', 'municipality', '0702200000', '0700000000', '0702200000', 1),
  ('0702225000', 'ginatilan', 'Ginatilan', 'municipality', '0702200000', '0700000000', '0702200000', 1),
  ('0702227000', 'liloan', 'Liloan', 'municipality', '0702200000', '0700000000', '0702200000', 1),
  ('0702228000', 'madridejos', 'Madridejos', 'municipality', '0702200000', '0700000000', '0702200000', 1),
  ('0702229000', 'malabuyoc', 'Malabuyoc', 'municipality', '0702200000', '0700000000', '0702200000', 1),
  ('0702231000', 'medellin', 'Medellin', 'municipality', '0702200000', '0700000000', '0702200000', 1),
  ('0702232000', 'minglanilla', 'Minglanilla', 'municipality', '0702200000', '0700000000', '0702200000', 1),
  ('0702233000', 'moalboal', 'Moalboal', 'municipality', '0702200000', '0700000000', '0702200000', 1),
  ('0702235000', 'oslob', 'Oslob', 'municipality', '0702200000', '0700000000', '0702200000', 1),
  ('0702236000', 'pilar', 'Pilar', 'municipality', '0702200000', '0700000000', '0702200000', 1),
  ('0702237000', 'pinamungajan', 'Pinamungajan', 'municipality', '0702200000', '0700000000', '0702200000', 1),
  ('0702238000', 'poro', 'Poro', 'municipality', '0702200000', '0700000000', '0702200000', 1),
  ('0702239000', 'ronda', 'Ronda', 'municipality', '0702200000', '0700000000', '0702200000', 1),
  ('0702240000', 'samboan', 'Samboan', 'municipality', '0702200000', '0700000000', '0702200000', 1),
  ('0702241000', 'san-fernando', 'San Fernando', 'municipality', '0702200000', '0700000000', '0702200000', 1),
  ('0702242000', 'san-francisco', 'San Francisco', 'municipality', '0702200000', '0700000000', '0702200000', 1),
  ('0702243000', 'san-remigio', 'San Remigio', 'municipality', '0702200000', '0700000000', '0702200000', 1),
  ('0702244000', 'santa-fe', 'Santa Fe', 'municipality', '0702200000', '0700000000', '0702200000', 1),
  ('0702245000', 'santander', 'Santander', 'municipality', '0702200000', '0700000000', '0702200000', 1),
  ('0702246000', 'sibonga', 'Sibonga', 'municipality', '0702200000', '0700000000', '0702200000', 1),
  ('0702247000', 'sogod', 'Sogod', 'municipality', '0702200000', '0700000000', '0702200000', 1),
  ('0702248000', 'tabogon', 'Tabogon', 'municipality', '0702200000', '0700000000', '0702200000', 1),
  ('0702249000', 'tabuelan', 'Tabuelan', 'municipality', '0702200000', '0700000000', '0702200000', 1),
  ('0702252000', 'tuburan', 'Tuburan', 'municipality', '0702200000', '0700000000', '0702200000', 1),
  ('0702253000', 'tudela', 'Tudela', 'municipality', '0702200000', '0700000000', '0702200000', 1);
