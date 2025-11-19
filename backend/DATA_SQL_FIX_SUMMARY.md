# Data.sql Foreign Key Fix Summary

## Problem Identified
The original `data.sql` file was trying to insert into `clothing_catalog` table with `brand_id` values (1, 2, 3) that didn't exist in the `user_profile` table, causing foreign key constraint violations:

```
ERROR: insert or update on table "clothing_catalog" violates foreign key constraint "fk_clothing_catalog_brand"
Detail: Key (brand_id)=(1) is not present in table "user_profile".
```

## Root Cause
The foreign key constraint `fk_clothing_catalog_brand` requires that `clothing_catalog.brand_id` references existing `user_profile.id` values, but the data was being inserted in the wrong order.

## Solution Applied

### 1. **Corrected Insertion Order**
Following the foreign key dependency chain:

```
1. user_profile (parent table - no dependencies)
   ↓
2. clothing_catalog (depends on user_profile.id)
   ↓
3. swipe_history (depends on user_profile.id + clothing_catalog.id)
4. cart (depends on user_profile.id + clothing_catalog.id)
5. purchase_order (depends on user_profile.id + clothing_catalog.id)
6. notification_log (depends on user_profile.id)
```

### 2. **Added Missing Parent Records**
Created brand user records with IDs 1, 2, 3 that the clothing catalog references:

```sql
-- Brand users that clothing_catalog.brand_id references
INSERT INTO user_profile (id, email, name, ...) VALUES
(1, 'brand1@fitflip.com', 'Fashion Brand One', ...);
(2, 'brand2@fitflip.com', 'Elegant Fashion Co', ...);
(3, 'brand3@fitflip.com', 'Casual Wear Brand', ...);
```

### 3. **PostgreSQL Syntax Fixes**
- ✅ Used `NOW()` instead of `CURRENT_TIMESTAMP` for PostgreSQL compatibility
- ✅ Used `true` instead of `TRUE` for boolean values
- ✅ Proper JSON string formatting for arrays and objects
- ✅ Explicit column lists in INSERT statements

### 4. **Added Sample Data for All Tables**
- **user_profile**: 5 users (3 brands + 2 regular users)
- **clothing_catalog**: 8 clothing items (referencing brand users 1, 2, 3)
- **swipe_history**: 4 swipe actions
- **cart**: 3 cart items
- **purchase_order**: 2 purchase orders
- **notification_log**: 3 notifications

## Foreign Key Relationships Resolved

| Child Table | Foreign Key | References | Status |
|-------------|-------------|------------|---------|
| `clothing_catalog` | `brand_id` | `user_profile.id` | ✅ Fixed |
| `swipe_history` | `user_id` | `user_profile.id` | ✅ Fixed |
| `swipe_history` | `clothing_id` | `clothing_catalog.id` | ✅ Fixed |
| `cart` | `user_id` | `user_profile.id` | ✅ Fixed |
| `cart` | `clothing_id` | `clothing_catalog.id` | ✅ Fixed |
| `purchase_order` | `user_id` | `user_profile.id` | ✅ Fixed |
| `purchase_order` | `clothing_id` | `clothing_catalog.id` | ✅ Fixed |
| `notification_log` | `user_id` | `user_profile.id` | ✅ Fixed |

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

### 3. **Run Data**
```bash
psql -U postgres -d fitflip -f src/main/resources/data.sql
```

### 4. **Verify Data**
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
JOIN user_profile up ON cc.brand_id = up.id;
```

## Expected Results
- ✅ No foreign key constraint errors
- ✅ All 6 tables populated with sample data
- ✅ Proper referential integrity maintained
- ✅ PostgreSQL-compatible syntax throughout

## Files Modified
- `backend/src/main/resources/data.sql` - Completely rewritten with correct order and syntax
- `backend/DATA_SQL_FIX_SUMMARY.md` - This documentation file

The data.sql file is now ready to run in PostgreSQL without any foreign key constraint errors!
