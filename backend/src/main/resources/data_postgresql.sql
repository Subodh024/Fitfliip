-- PostgreSQL Sample data for development and testing
-- Note: PostgreSQL uses different syntax for some functions

-- Sample clothing catalog items
INSERT INTO clothing_catalog (brand_id, name, description, asset_url, price, sizes, fabric, stock_quantity, category, color, created_at, is_active) VALUES
(1, 'Modern Denim Jacket', 'Stylish and comfortable denim jacket perfect for casual wear', 'https://cdn.pixabay.com/photo/2017/08/01/11/48/blue-2564660_960_720.jpg', 79.99, '["S", "M", "L", "XL"]', 'Denim', 50, 'Jackets', 'Blue', NOW(), true);

INSERT INTO clothing_catalog (brand_id, name, description, asset_url, price, sizes, fabric, stock_quantity, category, color, created_at, is_active) VALUES
(1, 'Classic White Shirt', 'Elegant white shirt for formal and casual occasions', 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NjkwMjR8MHwxfHNlYXJjaHwyfHxDbG90aGluZ3xlbnwwfHx8fDE3NTgyOTg2MTd8MA&ixlib=rb-4.1.0&q=80&w=1080', 49.99, '["S", "M", "L", "XL"]', 'Cotton', 75, 'Shirts', 'White', NOW(), true);

INSERT INTO clothing_catalog (brand_id, name, description, asset_url, price, sizes, fabric, stock_quantity, category, color, created_at, is_active) VALUES
(2, 'Black Formal Dress', 'Sophisticated black dress perfect for evening events', 'https://cdn.pixabay.com/photo/2016/03/27/19/31/fashion-1283863_960_720.jpg', 89.99, '["XS", "S", "M", "L"]', 'Polyester', 30, 'Dresses', 'Black', NOW(), true);

INSERT INTO clothing_catalog (brand_id, name, description, asset_url, price, sizes, fabric, stock_quantity, category, color, created_at, is_active) VALUES
(2, 'Slim Fit Trousers', 'Professional trousers ideal for office wear', 'https://cdn.pixabay.com/photo/2017/06/20/22/14/man-2425121_960_720.jpg', 59.99, '["30", "32", "34", "36", "38"]', 'Wool Blend', 40, 'Trousers', 'Navy', NOW(), true);

INSERT INTO clothing_catalog (brand_id, name, description, asset_url, price, sizes, fabric, stock_quantity, category, color, created_at, is_active) VALUES
(3, 'Casual Hoodie', 'Comfortable hoodie for relaxed weekend wear', 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NjkwMjR8MHwxfHNlYXJjaHwxfHxIb29kaWV8ZW58MHx8fHwxNzU4Mjk4NjE3fDA&ixlib=rb-4.1.0&q=80&w=1080', 45.99, '["S", "M", "L", "XL"]', 'Cotton Blend', 60, 'Hoodies', 'Gray', NOW(), true);

INSERT INTO clothing_catalog (brand_id, name, description, asset_url, price, sizes, fabric, stock_quantity, category, color, created_at, is_active) VALUES
(3, 'Summer T-Shirt', 'Lightweight t-shirt perfect for warm weather', 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NjkwMjR8MHwxfHNlYXJjaHwxfHxULXNoaXJ0fGVufDB8fHx8MTc1ODI5ODYxN3ww&ixlib=rb-4.1.0&q=80&w=1080', 24.99, '["S", "M", "L", "XL"]', 'Cotton', 100, 'T-Shirts', 'Red', NOW(), true);

INSERT INTO clothing_catalog (brand_id, name, description, asset_url, price, sizes, fabric, stock_quantity, category, color, created_at, is_active) VALUES
(1, 'Leather Boots', 'Durable leather boots for all seasons', 'https://images.unsplash.com/photo-1549298916-b41d501d3772?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NjkwMjR8MHwxfHNlYXJjaHwxfHxCb290c3xlbnwwfHx8fDE3NTgyOTg2MTd8MA&ixlib=rb-4.1.0&q=80&w=1080', 129.99, '["7", "8", "9", "10", "11"]', 'Leather', 25, 'Shoes', 'Brown', NOW(), true);

INSERT INTO clothing_catalog (brand_id, name, description, asset_url, price, sizes, fabric, stock_quantity, category, color, created_at, is_active) VALUES
(2, 'Winter Coat', 'Warm winter coat with modern design', 'https://images.unsplash.com/photo-1544022613-e87ca75a784a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NjkwMjR8MHwxfHNlYXJjaHwxfHxXaW50ZXIlMjBDb2F0fGVufDB8fHx8MTc1ODI5ODYxN3ww&ixlib=rb-4.1.0&q=80&w=1080', 149.99, '["S", "M", "L", "XL"]', 'Wool', 20, 'Coats', 'Black', NOW(), true);
