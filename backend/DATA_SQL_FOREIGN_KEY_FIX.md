# Data.sql Foreign Key Constraint Fix

## Problem Identified
The original `data.sql` file was causing foreign key constraint errors because:

1. **Auto-incrementing ID mismatch**: The `clothing_catalog` table uses `BIGSERIAL` (auto-incrementing), but child tables were referencing specific ID numbers that didn't match the actual generated IDs.

2. **Missing explicit ID specification**: When using `BIGSERIAL`, PostgreSQL generates IDs automatically, but the child tables expected specific ID values.

## Root Cause Analysis

### Foreign Key Dependencies
```
user_profile (id: 1,2,3,4,5)
    ↓
clothing_catalog (brand_id → user_profile.id)
    ↓
swipe_history (user_id → user_profile.id, clothing_id → clothing_catalog.id)
cart (user_id → user_profile.id, clothing_id → clothing_catalog.id)
purchase_order (user_id → user_profile.id, clothing_id → clothing_catalog.id)
notification_log (user_id → user_profile.id)
```

### The Issue
- `clothing_catalog` uses `BIGSERIAL` but no explicit IDs were set
- Child tables referenced `clothing_id` values (1, 2, 3, 4) that didn't exist
- PostgreSQL auto-generated IDs didn't match the expected sequential numbers

## Solution Applied

### 1. **Explicit ID Specification**
Added explicit `id` column to `clothing_catalog` inserts to ensure predictable IDs:

```sql
-- Before (causing FK errors)
INSERT INTO clothing_catalog (brand_id, name, ...) VALUES
(1, 'Modern Denim Jacket', ...);

-- After (explicit ID)
INSERT INTO clothing_catalog (id, brand_id, name, ...) VALUES
(1, 1, 'Modern Denim Jacket', ...);
```

### 2. **Corrected Insertion Order**
Maintained proper parent-child insertion order:

1. **user_profile** (parent table - no dependencies)
2. **clothing_catalog** (depends on user_profile.id)
3. **swipe_history** (depends on both user_profile.id + clothing_catalog.id)
4. **cart** (depends on both user_profile.id + clothing_catalog.id)
5. **purchase_order** (depends on both user_profile.id + clothing_catalog.id)
6. **notification_log** (depends on user_profile.id)

### 3. **PostgreSQL Syntax Compliance**
- ✅ Used `NOW()` for timestamps
- ✅ Used `true`/`false` for boolean values
- ✅ Proper JSON string formatting
- ✅ Explicit column lists in all INSERT statements

### 4. **Sequence Reset**
Added sequence reset commands to ensure future auto-generated IDs start from the correct number:

```sql
SELECT setval('user_profile_id_seq', (SELECT MAX(id) FROM user_profile));
SELECT setval('clothing_catalog_id_seq', (SELECT MAX(id) FROM clothing_catalog));
-- ... for all tables
```

## Data Structure

### User Profiles (5 records)
| ID | Email | Name | Type |
|----|-------|------|------|
| 1 | brand1@fitflip.com | Fashion Brand One | Brand |
| 2 | brand2@fitflip.com | Elegant Fashion Co | Brand |
| 3 | brand3@fitflip.com | Casual Wear Brand | Brand |
| 4 | john.doe@example.com | John Doe | User |
| 5 | jane.smith@example.com | Jane Smith | User |

### Clothing Catalog (8 records)
| ID | Brand ID | Name | Category |
|----|----------|------|----------|
| 1 | 1 | Modern Denim Jacket | Jackets |
| 2 | 1 | Classic White Shirt | Shirts |
| 3 | 2 | Black Formal Dress | Dresses |
| 4 | 2 | Slim Fit Trousers | Trousers |
| 5 | 3 | Casual Hoodie | Hoodies |
| 6 | 3 | Summer T-Shirt | T-Shirts |
| 7 | 1 | Leather Boots | Shoes |
| 8 | 2 | Winter Coat | Coats |

### Sample Data Added
- **swipe_history**: 6 swipe actions
- **cart**: 4 cart items
- **purchase_order**: 3 purchase orders
- **notification_log**: 4 notifications

## Testing the Fix

### 1. **Clear Database (if needed)**
```sql
-- Connect to PostgreSQL
psql -U postgres -d fitflip

-- Drop and recreate tables
DROP SCHEMA public CASCADE;
CREATE SCHEMA public;
```

### 2. **Run Schema First**
```bash
psql -U postgres -d fitflip -f src/main/resources/schema.sql
```

### 3. **Run Data (No More FK Errors!)**
```bash
psql -U postgres -d fitflip -f src/main/resources/data.sql
```

### 4. **Verify Data Integrity**
```sql
-- Check all tables have data
SELECT 'user_profile' as table_name, COUNT(*) as count FROM user_profile
UNION ALL
SELECT 'clothing_catalog', COUNT(*) FROM clothing_catalog
UNION ALL
SELECT 'swipe_history', COUNT(*) FROM swipe_history
UNION ALL
SELECT 'cart', COUNT(*) FROM cart
UNION ALL
SELECT 'purchase_order', COUNT(*) FROM purchase_order
UNION ALL
SELECT 'notification_log', COUNT(*) FROM notification_log;

-- Verify foreign key relationships
SELECT 
    cc.id as clothing_id,
    cc.name as clothing_name,
    up.name as brand_name
FROM clothing_catalog cc
JOIN user_profile up ON cc.brand_id = up.id
ORDER BY cc.id;

-- Check swipe history references
SELECT 
    sh.id,
    up.name as user_name,
    cc.name as clothing_name,
    sh.action
FROM swipe_history sh
JOIN user_profile up ON sh.user_id = up.id
JOIN clothing_catalog cc ON sh.clothing_id = cc.id
ORDER BY sh.id;
```

## Expected Results
- ✅ **No foreign key constraint errors**
- ✅ **All 6 tables populated with sample data**
- ✅ **Proper referential integrity maintained**
- ✅ **PostgreSQL-compatible syntax throughout**
- ✅ **Sequences properly reset for future inserts**

## Key Improvements

1. **Predictable IDs**: Explicit ID specification ensures foreign key references work correctly
2. **Complete Dataset**: Added more sample data across all tables
3. **Sequence Management**: Proper sequence reset for future auto-generated IDs
4. **Clear Documentation**: Comments explain the insertion order and dependencies
5. **PostgreSQL Compliance**: All syntax is fully compatible with PostgreSQL 16

The `data.sql` file is now ready to run without any foreign key constraint errors! 🎉
