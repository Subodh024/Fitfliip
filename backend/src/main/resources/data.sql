-- PostgreSQL Sample data for development and testing
-- Insert parent tables first to avoid foreign key constraint errors
-- All IDs are explicitly set to ensure predictable foreign key references

-- ==============================================
-- 1. Insert parent table first: user_profile
-- ==============================================
-- Insert brand users (brand_id 1, 2, 3) that clothing_catalog references
-- Using ON CONFLICT to handle existing records
INSERT INTO user_profile (id, email, name, password, avatar_url, photo_url, preferences, created_at, is_active) VALUES
(1, 'brand1@fitflip.com', 'Fashion Brand One', '$2a$10$example.hash.for.brand1', 'https://example.com/avatar1.jpg', 'https://example.com/photo1.jpg', '{"style": "casual", "preferences": "modern"}', NOW(), true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO user_profile (id, email, name, password, avatar_url, photo_url, preferences, created_at, is_active) VALUES
(2, 'brand2@fitflip.com', 'Elegant Fashion Co', '$2a$10$example.hash.for.brand2', 'https://example.com/avatar2.jpg', 'https://example.com/photo2.jpg', '{"style": "formal", "preferences": "classic"}', NOW(), true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO user_profile (id, email, name, password, avatar_url, photo_url, preferences, created_at, is_active) VALUES
(3, 'brand3@fitflip.com', 'Casual Wear Brand', '$2a$10$example.hash.for.brand3', 'https://example.com/avatar3.jpg', 'https://example.com/photo3.jpg', '{"style": "casual", "preferences": "comfortable"}', NOW(), true)
ON CONFLICT (id) DO NOTHING;

-- Insert regular users for testing
INSERT INTO user_profile (id, email, name, password, avatar_url, photo_url, preferences, created_at, is_active) VALUES
(4, 'john.doe@example.com', 'John Doe', '$2a$10$example.hash.for.john', 'https://example.com/avatar4.jpg', 'https://example.com/photo4.jpg', '{"style": "mixed", "preferences": "affordable"}', NOW(), true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO user_profile (id, email, name, password, avatar_url, photo_url, preferences, created_at, is_active) VALUES
(5, 'jane.smith@example.com', 'Jane Smith', '$2a$10$example.hash.for.jane', 'https://example.com/avatar5.jpg', 'https://example.com/photo5.jpg', '{"style": "elegant", "preferences": "quality"}', NOW(), true)
ON CONFLICT (id) DO NOTHING;

-- ==============================================
-- 2. Insert child table: clothing_catalog
-- ==============================================
-- Now safe to insert clothing items since brand users exist
-- Using explicit IDs to ensure predictable foreign key references
INSERT INTO clothing_catalog (id, brand_id, name, description, asset_url, price, sizes, fabric, stock_quantity, category, color, created_at, is_active) VALUES
(1, 1, 'Modern Denim Jacket', 'Stylish and comfortable denim jacket perfect for casual wear', 'https://cdn.pixabay.com/photo/2017/08/01/11/48/blue-2564660_960_720.jpg', 79.99, '["S", "M", "L", "XL"]', 'Denim', 50, 'Jackets', 'Blue', NOW(), true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO clothing_catalog (id, brand_id, name, description, asset_url, price, sizes, fabric, stock_quantity, category, color, created_at, is_active) VALUES
(2, 1, 'Classic White Shirt', 'Elegant white shirt for formal and casual occasions', 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NjkwMjR8MHwxfHNlYXJjaHwyfHxDbG90aGluZ3xlbnwwfHx8fDE3NTgyOTg2MTd8MA&ixlib=rb-4.1.0&q=80&w=1080', 49.99, '["S", "M", "L", "XL"]', 'Cotton', 75, 'Shirts', 'White', NOW(), true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO clothing_catalog (id, brand_id, name, description, asset_url, price, sizes, fabric, stock_quantity, category, color, created_at, is_active) VALUES
(3, 2, 'Black Formal Dress', 'Sophisticated black dress perfect for evening events', 'https://cdn.pixabay.com/photo/2016/03/27/19/31/fashion-1283863_960_720.jpg', 89.99, '["XS", "S", "M", "L"]', 'Polyester', 30, 'Dresses', 'Black', NOW(), true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO clothing_catalog (id, brand_id, name, description, asset_url, price, sizes, fabric, stock_quantity, category, color, created_at, is_active) VALUES
(4, 2, 'Slim Fit Trousers', 'Professional trousers ideal for office wear', 'https://cdn.pixabay.com/photo/2017/06/20/22/14/man-2425121_960_720.jpg', 59.99, '["30", "32", "34", "36", "38"]', 'Wool Blend', 40, 'Trousers', 'Navy', NOW(), true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO clothing_catalog (id, brand_id, name, description, asset_url, price, sizes, fabric, stock_quantity, category, color, created_at, is_active) VALUES
(5, 3, 'Casual Hoodie', 'Comfortable hoodie for relaxed weekend wear', 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NjkwMjR8MHwxfHNlYXJjaHwxfHxIb29kaWV8ZW58MHx8fHwxNzU4Mjk4NjE3fDA&ixlib=rb-4.1.0&q=80&w=1080', 45.99, '["S", "M", "L", "XL"]', 'Cotton Blend', 60, 'Hoodies', 'Gray', NOW(), true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO clothing_catalog (id, brand_id, name, description, asset_url, price, sizes, fabric, stock_quantity, category, color, created_at, is_active) VALUES
(6, 3, 'Summer T-Shirt', 'Lightweight t-shirt perfect for warm weather', 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NjkwMjR8MHwxfHNlYXJjaHwxfHxULXNoaXJ0fGVufDB8fHx8MTc1ODI5ODYxN3ww&ixlib=rb-4.1.0&q=80&w=1080', 24.99, '["S", "M", "L", "XL"]', 'Cotton', 100, 'T-Shirts', 'Red', NOW(), true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO clothing_catalog (id, brand_id, name, description, asset_url, price, sizes, fabric, stock_quantity, category, color, created_at, is_active) VALUES
(7, 1, 'Leather Boots', 'Durable leather boots for all seasons', 'https://images.unsplash.com/photo-1549298916-b41d501d3772?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NjkwMjR8MHwxfHNlYXJjaHwxfHxCb290c3xlbnwwfHx8fDE3NTgyOTg2MTd8MA&ixlib=rb-4.1.0&q=80&w=1080', 129.99, '["7", "8", "9", "10", "11"]', 'Leather', 25, 'Shoes', 'Brown', NOW(), true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO clothing_catalog (id, brand_id, name, description, asset_url, price, sizes, fabric, stock_quantity, category, color, created_at, is_active) VALUES
(8, 2, 'Winter Coat', 'Warm winter coat with modern design', 'https://images.unsplash.com/photo-1544022613-e87ca75a784a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NjkwMjR8MHwxfHNlYXJjaHwxfHxXaW50ZXIlMjBDb2F0fGVufDB8fHx8MTc1ODI5ODYxN3ww&ixlib=rb-4.1.0&q=80&w=1080', 149.99, '["S", "M", "L", "XL"]', 'Wool', 20, 'Coats', 'Black', NOW(), true)
ON CONFLICT (id) DO NOTHING;

-- ==============================================
-- 3. Insert dependent tables: swipe_history
-- ==============================================
-- Sample swipe history (depends on user_profile and clothing_catalog)
-- Now using correct clothing_id values that exist in clothing_catalog
INSERT INTO swipe_history (user_id, clothing_id, action, timestamp, try_on_url) VALUES
(4, 1, 'LIKE', NOW(), 'https://example.com/tryon1.jpg')
ON CONFLICT DO NOTHING;

INSERT INTO swipe_history (user_id, clothing_id, action, timestamp, try_on_url) VALUES
(4, 2, 'SUPER_LIKE', NOW(), 'https://example.com/tryon2.jpg')
ON CONFLICT DO NOTHING;

INSERT INTO swipe_history (user_id, clothing_id, action, timestamp, try_on_url) VALUES
(5, 3, 'LIKE', NOW(), 'https://example.com/tryon3.jpg')
ON CONFLICT DO NOTHING;

INSERT INTO swipe_history (user_id, clothing_id, action, timestamp, try_on_url) VALUES
(5, 4, 'DISLIKE', NOW(), NULL)
ON CONFLICT DO NOTHING;

INSERT INTO swipe_history (user_id, clothing_id, action, timestamp, try_on_url) VALUES
(4, 5, 'LIKE', NOW(), 'https://example.com/tryon5.jpg')
ON CONFLICT DO NOTHING;

INSERT INTO swipe_history (user_id, clothing_id, action, timestamp, try_on_url) VALUES
(5, 6, 'SUPER_LIKE', NOW(), 'https://example.com/tryon6.jpg')
ON CONFLICT DO NOTHING;

-- ==============================================
-- 4. Insert dependent tables: cart
-- ==============================================
-- Sample cart items (depends on user_profile and clothing_catalog)
-- Using correct clothing_id values that exist in clothing_catalog
INSERT INTO cart (user_id, clothing_id, quantity, selected_size, created_at) VALUES
(4, 1, 1, 'M', NOW())
ON CONFLICT DO NOTHING;

INSERT INTO cart (user_id, clothing_id, quantity, selected_size, created_at) VALUES
(4, 2, 2, 'L', NOW())
ON CONFLICT DO NOTHING;

INSERT INTO cart (user_id, clothing_id, quantity, selected_size, created_at) VALUES
(5, 3, 1, 'S', NOW())
ON CONFLICT DO NOTHING;

INSERT INTO cart (user_id, clothing_id, quantity, selected_size, created_at) VALUES
(5, 5, 1, 'M', NOW())
ON CONFLICT DO NOTHING;

-- ==============================================
-- 5. Insert dependent tables: purchase_order
-- ==============================================
-- Sample purchase orders (depends on user_profile and clothing_catalog)
-- Using correct clothing_id values that exist in clothing_catalog
INSERT INTO purchase_order (user_id, clothing_id, quantity, selected_size, total_amount, payment_status, shipping_status, payment_id, shipping_address, created_at) VALUES
(4, 1, 1, 'M', 79.99, 'COMPLETED', 'DELIVERED', 'pay_123456789', '{"street": "123 Main St", "city": "New York", "zip": "10001"}', NOW())
ON CONFLICT DO NOTHING;

INSERT INTO purchase_order (user_id, clothing_id, quantity, selected_size, total_amount, payment_status, shipping_status, payment_id, shipping_address, created_at) VALUES
(5, 3, 1, 'S', 89.99, 'PENDING', 'PENDING', 'pay_987654321', '{"street": "456 Oak Ave", "city": "Los Angeles", "zip": "90210"}', NOW())
ON CONFLICT DO NOTHING;

INSERT INTO purchase_order (user_id, clothing_id, quantity, selected_size, total_amount, payment_status, shipping_status, payment_id, shipping_address, created_at) VALUES
(4, 7, 1, '9', 129.99, 'COMPLETED', 'SHIPPED', 'pay_555666777', '{"street": "789 Pine St", "city": "Chicago", "zip": "60601"}', NOW())
ON CONFLICT DO NOTHING;

-- ==============================================
-- 6. Insert dependent tables: notification_log
-- ==============================================
-- Sample notifications (depends on user_profile)
INSERT INTO notification_log (user_id, notification_type, title, message, channel, status, external_id, sent_at, created_at) VALUES
(4, 'ORDER_CONFIRMATION', 'Order Confirmed', 'Your order has been confirmed and will be shipped soon.', 'EMAIL', 'SENT', 'notif_001', NOW(), NOW())
ON CONFLICT DO NOTHING;

INSERT INTO notification_log (user_id, notification_type, title, message, channel, status, external_id, sent_at, created_at) VALUES
(5, 'PROMOTION', 'New Arrivals', 'Check out our latest fashion collection!', 'PUSH', 'DELIVERED', 'notif_002', NOW(), NOW())
ON CONFLICT DO NOTHING;

INSERT INTO notification_log (user_id, notification_type, title, message, channel, status, external_id, sent_at, created_at) VALUES
(4, 'SHIPPING_UPDATE', 'Package Shipped', 'Your package has been shipped and is on its way.', 'SMS', 'PENDING', 'notif_003', NULL, NOW())
ON CONFLICT DO NOTHING;

INSERT INTO notification_log (user_id, notification_type, title, message, channel, status, external_id, sent_at, created_at) VALUES
(5, 'PROMOTION', 'Special Offer', 'Get 20% off on your next purchase!', 'EMAIL', 'SENT', 'notif_004', NOW(), NOW())
ON CONFLICT DO NOTHING;

-- ==============================================
-- Reset sequences to continue from the highest ID
-- ==============================================
-- This ensures that future auto-generated IDs start from the correct number
SELECT setval('user_profile_id_seq', (SELECT MAX(id) FROM user_profile));
SELECT setval('clothing_catalog_id_seq', (SELECT MAX(id) FROM clothing_catalog));
SELECT setval('swipe_history_id_seq', (SELECT MAX(id) FROM swipe_history));
SELECT setval('cart_id_seq', (SELECT MAX(id) FROM cart));
SELECT setval('purchase_order_id_seq', (SELECT MAX(id) FROM purchase_order));
SELECT setval('notification_log_id_seq', (SELECT MAX(id) FROM notification_log));