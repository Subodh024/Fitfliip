-- FitFlip Sample Data
-- Insert sample data for testing

-- Insert sample brands
INSERT INTO brands (id, name) VALUES 
(1, 'Fashion Forward'),
(2, 'Style Co'),
(3, 'Trendy Wear'),
(4, 'Classic Brands'),
(5, 'Modern Style')
ON CONFLICT (id) DO NOTHING;

-- Insert sample clothing items
INSERT INTO clothing_catalog (brand_id, name, description, asset_url, price, sizes, fabric, stock_quantity, category, color, is_active) VALUES
(1, 'Classic White Shirt', 'Elegant white shirt perfect for any occasion', 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=500', 49.99, '["S", "M", "L", "XL"]', 'Cotton', 50, 'Shirts', 'White', true),
(2, 'Denim Jacket', 'Stylish denim jacket for casual wear', 'https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=500', 79.99, '["S", "M", "L", "XL"]', 'Denim', 30, 'Jackets', 'Blue', true),
(3, 'Black Dress', 'Elegant black dress for evening events', 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=500', 89.99, '["XS", "S", "M", "L"]', 'Polyester', 25, 'Dresses', 'Black', true),
(4, 'Casual T-Shirt', 'Comfortable cotton t-shirt', 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500', 24.99, '["S", "M", "L", "XL"]', 'Cotton', 100, 'T-Shirts', 'Red', true),
(5, 'Formal Blazer', 'Professional blazer for business wear', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500', 129.99, '["S", "M", "L", "XL"]', 'Wool', 20, 'Blazers', 'Navy', true),
(1, 'Summer Dress', 'Light and breezy summer dress', 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=500', 59.99, '["XS", "S", "M", "L"]', 'Cotton', 40, 'Dresses', 'Floral', true),
(2, 'Hoodie', 'Comfortable hoodie for relaxed wear', 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=500', 45.99, '["S", "M", "L", "XL"]', 'Cotton Blend', 60, 'Hoodies', 'Gray', true),
(3, 'Jeans', 'Classic blue jeans', 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=500', 69.99, '["28", "30", "32", "34", "36"]', 'Denim', 75, 'Pants', 'Blue', true),
(4, 'Sweater', 'Warm and cozy sweater', 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=500', 54.99, '["S", "M", "L", "XL"]', 'Wool', 35, 'Sweaters', 'Cream', true),
(5, 'Polo Shirt', 'Classic polo shirt', 'https://images.unsplash.com/photo-1586790170083-2f9ceadc732d?w=500', 39.99, '["S", "M", "L", "XL"]', 'Cotton', 45, 'Shirts', 'Green', true)
ON CONFLICT DO NOTHING;

-- Insert a demo user (password is 'demo123' hashed)
INSERT INTO user_profile (id, email, name, password, is_active) VALUES 
(1, 'demo@fitflip.com', 'Demo User', '$2a$10$demo.hash.for.demo.user', true)
ON CONFLICT (id) DO NOTHING;











