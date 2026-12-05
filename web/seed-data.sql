-- Insert Categories
INSERT INTO categories (name, sort_order) VALUES
('Sıcak İçecekler', 1),
('Soğuk İçecekler', 2),
('Waffle Menüsü', 3)
ON CONFLICT DO NOTHING;

-- Insert Hot Drinks (Sıcak İçecekler)
INSERT INTO products (category_id, name, price, is_active) 
SELECT category_id, name, price, TRUE FROM (VALUES
  ((SELECT id FROM categories WHERE name = 'Sıcak İçecekler' LIMIT 1), 'Çay', 50.00),
  ((SELECT id FROM categories WHERE name = 'Sıcak İçecekler' LIMIT 1), 'Türk Kahvesi', 120.00),
  ((SELECT id FROM categories WHERE name = 'Sıcak İçecekler' LIMIT 1), 'Espresso', 120.00),
  ((SELECT id FROM categories WHERE name = 'Sıcak İçecekler' LIMIT 1), 'Latte', 160.00),
  ((SELECT id FROM categories WHERE name = 'Sıcak İçecekler' LIMIT 1), 'Cappuccino', 160.00),
  ((SELECT id FROM categories WHERE name = 'Sıcak İçecekler' LIMIT 1), 'Flat White', 160.00),
  ((SELECT id FROM categories WHERE name = 'Sıcak İçecekler' LIMIT 1), 'Macchiato', 145.00),
  ((SELECT id FROM categories WHERE name = 'Sıcak İçecekler' LIMIT 1), 'Americano', 120.00),
  ((SELECT id FROM categories WHERE name = 'Sıcak İçecekler' LIMIT 1), 'Moka', 180.00),
  ((SELECT id FROM categories WHERE name = 'Sıcak İçecekler' LIMIT 1), 'Cortado', 130.00),
  ((SELECT id FROM categories WHERE name = 'Sıcak İçecekler' LIMIT 1), 'Con Panna', 140.00),
  ((SELECT id FROM categories WHERE name = 'Sıcak İçecekler' LIMIT 1), 'Double Espresso', 160.00),
  ((SELECT id FROM categories WHERE name = 'Sıcak İçecekler' LIMIT 1), 'Ristretto', 120.00),
  ((SELECT id FROM categories WHERE name = 'Sıcak İçecekler' LIMIT 1), 'Long Black', 135.00),
  ((SELECT id FROM categories WHERE name = 'Sıcak İçecekler' LIMIT 1), 'Lungo', 140.00),
  ((SELECT id FROM categories WHERE name = 'Sıcak İçecekler' LIMIT 1), 'Affogato', 170.00),
  ((SELECT id FROM categories WHERE name = 'Sıcak İçecekler' LIMIT 1), 'Café au Lait', 140.00)
) AS t(category_id, name, price)
WHERE category_id IS NOT NULL
ON CONFLICT DO NOTHING;

-- Insert Cold Drinks (Soğuk İçecekler)
INSERT INTO products (category_id, name, price, is_active)
SELECT category_id, name, price, TRUE FROM (VALUES
  ((SELECT id FROM categories WHERE name = 'Soğuk İçecekler' LIMIT 1), 'Ice Americano', 155.00),
  ((SELECT id FROM categories WHERE name = 'Soğuk İçecekler' LIMIT 1), 'Ice Latte', 160.00),
  ((SELECT id FROM categories WHERE name = 'Soğuk İçecekler' LIMIT 1), 'Ice Cappuccino', 165.00),
  ((SELECT id FROM categories WHERE name = 'Soğuk İçecekler' LIMIT 1), 'Freddo Cappuccino', 170.00),
  ((SELECT id FROM categories WHERE name = 'Soğuk İçecekler' LIMIT 1), 'Frappé', 180.00)
) AS t(category_id, name, price)
WHERE category_id IS NOT NULL
ON CONFLICT DO NOTHING;

-- Insert Waffle Menu (Waffle Menüsü)
INSERT INTO products (category_id, name, price, is_active)
SELECT category_id, name, price, TRUE FROM (VALUES
  ((SELECT id FROM categories WHERE name = 'Waffle Menüsü' LIMIT 1), 'Kampanyalı Waffle - Çilek ve Çikolata', 220.00),
  ((SELECT id FROM categories WHERE name = 'Waffle Menüsü' LIMIT 1), 'Kampanyalı Waffle - Muzlu ve Çikolata', 220.00),
  ((SELECT id FROM categories WHERE name = 'Waffle Menüsü' LIMIT 1), 'Kampanyalı Waffle - Krem Şantili ve Meyveler', 240.00),
  ((SELECT id FROM categories WHERE name = 'Waffle Menüsü' LIMIT 1), 'Klasik Waffle Sade', 140.00),
  ((SELECT id FROM categories WHERE name = 'Waffle Menüsü' LIMIT 1), 'Klasik Waffle Çikolata', 180.00),
  ((SELECT id FROM categories WHERE name = 'Waffle Menüsü' LIMIT 1), 'Klasik Waffle Çilek', 190.00),
  ((SELECT id FROM categories WHERE name = 'Waffle Menüsü' LIMIT 1), 'Klasik Waffle Muz', 190.00),
  ((SELECT id FROM categories WHERE name = 'Waffle Menüsü' LIMIT 1), 'Klasik Waffle Fındık', 190.00),
  ((SELECT id FROM categories WHERE name = 'Waffle Menüsü' LIMIT 1), 'Cup Waffle Sade', 160.00),
  ((SELECT id FROM categories WHERE name = 'Waffle Menüsü' LIMIT 1), 'Cup Waffle Çikolata', 200.00),
  ((SELECT id FROM categories WHERE name = 'Waffle Menüsü' LIMIT 1), 'Cup Waffle Çilek ve Şantili', 210.00),
  ((SELECT id FROM categories WHERE name = 'Waffle Menüsü' LIMIT 1), 'Cup Waffle Muz ve Çikolata', 210.00),
  ((SELECT id FROM categories WHERE name = 'Waffle Menüsü' LIMIT 1), 'Double Waffle Sade', 240.00),
  ((SELECT id FROM categories WHERE name = 'Waffle Menüsü' LIMIT 1), 'Double Waffle Çikolata', 280.00),
  ((SELECT id FROM categories WHERE name = 'Waffle Menüsü' LIMIT 1), 'Double Waffle Karma', 320.00),
  ((SELECT id FROM categories WHERE name = 'Waffle Menüsü' LIMIT 1), 'Sade Waffle Mini', 85.00),
  ((SELECT id FROM categories WHERE name = 'Waffle Menüsü' LIMIT 1), 'Sade Waffle Standart', 140.00),
  ((SELECT id FROM categories WHERE name = 'Waffle Menüsü' LIMIT 1), 'Sade Waffle Large', 160.00),
  ((SELECT id FROM categories WHERE name = 'Waffle Menüsü' LIMIT 1), 'Sade Waffle Extra Large', 200.00),
  ((SELECT id FROM categories WHERE name = 'Waffle Menüsü' LIMIT 1), 'Lüks Waffle Sade', 180.00)
) AS t(category_id, name, price)
WHERE category_id IS NOT NULL
ON CONFLICT DO NOTHING;

-- Insert sample Salon (Tuvalet)
INSERT INTO salons (name) VALUES
('Tuvalet'),
('Dış Mekan'),
('İç Mekan')
ON CONFLICT DO NOTHING;

-- Insert sample Tables for each Salon
-- Tuvalet salon tables
INSERT INTO tables (name, salon_id, status)
SELECT id, name FROM (VALUES
  ((SELECT id FROM salons WHERE name = 'Tuvalet' LIMIT 1), 'Masa 1', 'empty'),
  ((SELECT id FROM salons WHERE name = 'Tuvalet' LIMIT 1), 'Masa 2', 'empty'),
  ((SELECT id FROM salons WHERE name = 'Tuvalet' LIMIT 1), 'Masa 3', 'empty'),
  ((SELECT id FROM salons WHERE name = 'Tuvalet' LIMIT 1), 'Masa 4', 'empty')
) AS t(salon_id, name, status)
WHERE salon_id IS NOT NULL
ON CONFLICT DO NOTHING;

-- Dış Mekan salon tables
INSERT INTO tables (name, salon_id, status)
SELECT id, name FROM (VALUES
  ((SELECT id FROM salons WHERE name = 'Dış Mekan' LIMIT 1), 'Teras 1', 'empty'),
  ((SELECT id FROM salons WHERE name = 'Dış Mekan' LIMIT 1), 'Teras 2', 'empty'),
  ((SELECT id FROM salons WHERE name = 'Dış Mekan' LIMIT 1), 'Teras 3', 'empty'),
  ((SELECT id FROM salons WHERE name = 'Dış Mekan' LIMIT 1), 'Teras 4', 'empty'),
  ((SELECT id FROM salons WHERE name = 'Dış Mekan' LIMIT 1), 'Teras 5', 'empty')
) AS t(salon_id, name, status)
WHERE salon_id IS NOT NULL
ON CONFLICT DO NOTHING;

-- İç Mekan salon tables
INSERT INTO tables (name, salon_id, status)
SELECT id, name FROM (VALUES
  ((SELECT id FROM salons WHERE name = 'İç Mekan' LIMIT 1), 'Köşe 1', 'empty'),
  ((SELECT id FROM salons WHERE name = 'İç Mekan' LIMIT 1), 'Köşe 2', 'empty'),
  ((SELECT id FROM salons WHERE name = 'İç Mekan' LIMIT 1), 'Bar 1', 'empty'),
  ((SELECT id FROM salons WHERE name = 'İç Mekan' LIMIT 1), 'Bar 2', 'empty'),
  ((SELECT id FROM salons WHERE name = 'İç Mekan' LIMIT 1), 'Bar 3', 'empty')
) AS t(salon_id, name, status)
WHERE salon_id IS NOT NULL
ON CONFLICT DO NOTHING;

-- Verify data was inserted
SELECT 'Categories' as type, COUNT(*) as count FROM categories
UNION ALL
SELECT 'Products', COUNT(*) FROM products
UNION ALL
SELECT 'Salons', COUNT(*) FROM salons
UNION ALL
SELECT 'Tables', COUNT(*) FROM tables;
