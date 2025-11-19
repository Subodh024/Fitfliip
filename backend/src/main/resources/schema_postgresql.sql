-- PostgreSQL Schema for FitFlip Backend
-- Converted from MySQL to PostgreSQL 16 compatible syntax

-- Enable UUID extension for better ID generation (optional)
-- CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- User Profile Table
CREATE TABLE IF NOT EXISTS user_profile (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    password VARCHAR(255) NOT NULL,
    avatar_url VARCHAR(500),
    photo_url VARCHAR(500),
    preferences TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP,
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);

-- Clothing Catalog Table
CREATE TABLE IF NOT EXISTS clothing_catalog (
    id BIGSERIAL PRIMARY KEY,
    brand_id BIGINT NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    asset_url VARCHAR(500) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    sizes TEXT NOT NULL,
    fabric TEXT,
    stock_quantity INTEGER NOT NULL DEFAULT 0,
    category VARCHAR(100),
    color VARCHAR(50),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP,
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);

-- Swipe History Table
CREATE TABLE IF NOT EXISTS swipe_history (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    clothing_id BIGINT NOT NULL,
    action VARCHAR(20) NOT NULL,
    timestamp TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    try_on_url VARCHAR(500)
);

-- Cart Table
CREATE TABLE IF NOT EXISTS cart (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    clothing_id BIGINT NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1,
    selected_size VARCHAR(20),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP
);

-- Purchase Order Table
CREATE TABLE IF NOT EXISTS purchase_order (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    clothing_id BIGINT NOT NULL,
    quantity INTEGER NOT NULL,
    selected_size VARCHAR(20),
    total_amount DECIMAL(10,2) NOT NULL,
    payment_status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    shipping_status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    payment_id VARCHAR(255),
    shipping_address TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP
);

-- Notification Log Table
CREATE TABLE IF NOT EXISTS notification_log (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    notification_type VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    channel VARCHAR(20) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    external_id VARCHAR(255),
    sent_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Add Foreign Key Constraints
ALTER TABLE clothing_catalog 
ADD CONSTRAINT fk_clothing_catalog_brand 
FOREIGN KEY (brand_id) REFERENCES user_profile(id) ON DELETE CASCADE;

ALTER TABLE swipe_history 
ADD CONSTRAINT fk_swipe_history_user 
FOREIGN KEY (user_id) REFERENCES user_profile(id) ON DELETE CASCADE;

ALTER TABLE swipe_history 
ADD CONSTRAINT fk_swipe_history_clothing 
FOREIGN KEY (clothing_id) REFERENCES clothing_catalog(id) ON DELETE CASCADE;

ALTER TABLE cart 
ADD CONSTRAINT fk_cart_user 
FOREIGN KEY (user_id) REFERENCES user_profile(id) ON DELETE CASCADE;

ALTER TABLE cart 
ADD CONSTRAINT fk_cart_clothing 
FOREIGN KEY (clothing_id) REFERENCES clothing_catalog(id) ON DELETE CASCADE;

ALTER TABLE purchase_order 
ADD CONSTRAINT fk_purchase_order_user 
FOREIGN KEY (user_id) REFERENCES user_profile(id) ON DELETE CASCADE;

ALTER TABLE purchase_order 
ADD CONSTRAINT fk_purchase_order_clothing 
FOREIGN KEY (clothing_id) REFERENCES clothing_catalog(id) ON DELETE CASCADE;

ALTER TABLE notification_log 
ADD CONSTRAINT fk_notification_log_user 
FOREIGN KEY (user_id) REFERENCES user_profile(id) ON DELETE CASCADE;

-- Add Indexes for Performance
CREATE INDEX IF NOT EXISTS idx_user_profile_email ON user_profile(email);
CREATE INDEX IF NOT EXISTS idx_user_profile_active ON user_profile(is_active);

CREATE INDEX IF NOT EXISTS idx_clothing_catalog_brand ON clothing_catalog(brand_id);
CREATE INDEX IF NOT EXISTS idx_clothing_catalog_category ON clothing_catalog(category);
CREATE INDEX IF NOT EXISTS idx_clothing_catalog_active ON clothing_catalog(is_active);
CREATE INDEX IF NOT EXISTS idx_clothing_catalog_price ON clothing_catalog(price);

CREATE INDEX IF NOT EXISTS idx_swipe_history_user ON swipe_history(user_id);
CREATE INDEX IF NOT EXISTS idx_swipe_history_clothing ON swipe_history(clothing_id);
CREATE INDEX IF NOT EXISTS idx_swipe_history_timestamp ON swipe_history(timestamp);
CREATE INDEX IF NOT EXISTS idx_swipe_history_action ON swipe_history(action);

CREATE INDEX IF NOT EXISTS idx_cart_user ON cart(user_id);
CREATE INDEX IF NOT EXISTS idx_cart_clothing ON cart(clothing_id);

CREATE INDEX IF NOT EXISTS idx_purchase_order_user ON purchase_order(user_id);
CREATE INDEX IF NOT EXISTS idx_purchase_order_clothing ON purchase_order(clothing_id);
CREATE INDEX IF NOT EXISTS idx_purchase_order_payment_status ON purchase_order(payment_status);
CREATE INDEX IF NOT EXISTS idx_purchase_order_created_at ON purchase_order(created_at);

CREATE INDEX IF NOT EXISTS idx_notification_log_user ON notification_log(user_id);
CREATE INDEX IF NOT EXISTS idx_notification_log_type ON notification_log(notification_type);
CREATE INDEX IF NOT EXISTS idx_notification_log_status ON notification_log(status);
CREATE INDEX IF NOT EXISTS idx_notification_log_created_at ON notification_log(created_at);

-- Add Check Constraints for Data Validation
ALTER TABLE swipe_history 
ADD CONSTRAINT chk_swipe_action 
CHECK (action IN ('LIKE', 'DISLIKE', 'SUPER_LIKE'));

ALTER TABLE purchase_order 
ADD CONSTRAINT chk_payment_status 
CHECK (payment_status IN ('PENDING', 'COMPLETED', 'FAILED', 'REFUNDED'));

ALTER TABLE purchase_order 
ADD CONSTRAINT chk_shipping_status 
CHECK (shipping_status IN ('PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'));

ALTER TABLE notification_log 
ADD CONSTRAINT chk_notification_channel 
CHECK (channel IN ('EMAIL', 'PUSH', 'SMS'));

ALTER TABLE notification_log 
ADD CONSTRAINT chk_notification_status 
CHECK (status IN ('PENDING', 'SENT', 'FAILED', 'DELIVERED'));

-- Add Comments for Documentation
COMMENT ON TABLE user_profile IS 'User account information and preferences';
COMMENT ON TABLE clothing_catalog IS 'Catalog of clothing items available for virtual try-on';
COMMENT ON TABLE swipe_history IS 'History of user swipe actions and try-on results';
COMMENT ON TABLE cart IS 'Shopping cart items for users';
COMMENT ON TABLE purchase_order IS 'Purchase orders and payment information';
COMMENT ON TABLE notification_log IS 'Log of notifications sent to users';

COMMENT ON COLUMN user_profile.avatar_url IS 'URL to user avatar image (Ready Player Me)';
COMMENT ON COLUMN user_profile.photo_url IS 'URL to user photo for virtual try-on';
COMMENT ON COLUMN user_profile.preferences IS 'JSON string of user preferences';
COMMENT ON COLUMN clothing_catalog.sizes IS 'JSON array of available sizes';
COMMENT ON COLUMN swipe_history.try_on_url IS 'URL to generated try-on image';
COMMENT ON COLUMN purchase_order.shipping_address IS 'JSON string of shipping address';
