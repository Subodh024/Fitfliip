-- FitFlip Database Schema
-- PostgreSQL compatible

-- Create database (run this separately)
-- CREATE DATABASE fitflip;

-- Connect to fitflip database before running the rest

-- User Profile Table
CREATE TABLE IF NOT EXISTS user_profile (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    password VARCHAR(255) NOT NULL,
    photo_url VARCHAR(500),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP,
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);

-- Brands Table
CREATE TABLE IF NOT EXISTS brands (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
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
    category VARCHAR(255),
    color VARCHAR(255),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP,
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);

-- Add Foreign Key Constraints
ALTER TABLE clothing_catalog 
ADD CONSTRAINT fk_clothing_catalog_brand 
FOREIGN KEY (brand_id) REFERENCES brands(id) ON DELETE CASCADE;

-- Add Indexes for Performance
CREATE INDEX IF NOT EXISTS idx_user_profile_email ON user_profile(email);
CREATE INDEX IF NOT EXISTS idx_user_profile_active ON user_profile(is_active);
CREATE INDEX IF NOT EXISTS idx_clothing_catalog_brand ON clothing_catalog(brand_id);
CREATE INDEX IF NOT EXISTS idx_clothing_catalog_category ON clothing_catalog(category);
CREATE INDEX IF NOT EXISTS idx_clothing_catalog_active ON clothing_catalog(is_active);
CREATE INDEX IF NOT EXISTS idx_brands_active ON brands(is_active);

-- Add Comments for Documentation
COMMENT ON TABLE user_profile IS 'User account information and profile photos';
COMMENT ON TABLE brands IS 'Clothing brands for catalog items';
COMMENT ON TABLE clothing_catalog IS 'Catalog of clothing items available for virtual try-on';
COMMENT ON COLUMN user_profile.photo_url IS 'URL to user profile photo for virtual try-on';
COMMENT ON COLUMN clothing_catalog.sizes IS 'JSON array of available sizes';
COMMENT ON COLUMN clothing_catalog.asset_url IS 'URL to clothing item image';











