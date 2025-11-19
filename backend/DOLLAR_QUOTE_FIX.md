# PostgreSQL Dollar Quote Fix

## Problem Identified
The Spring Boot application was failing with this error:

```
org.postgresql.util.PSQLException: Unterminated dollar quote started at position 3 in SQL DO $$ BEGIN IF NOT EXISTS...
```

## Root Cause
Spring Boot's SQL script parser doesn't handle multi-line PostgreSQL `DO $$` blocks properly. The parser was having trouble with the complex `DO` blocks that contained multiple `IF NOT EXISTS` statements.

## Solution Applied

### **Replaced Complex DO Blocks with Simple DROP/ADD Pattern**

**Before (causing dollar quote errors):**
```sql
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'fk_clothing_catalog_brand' 
        AND table_name = 'clothing_catalog'
    ) THEN
        ALTER TABLE clothing_catalog 
        ADD CONSTRAINT fk_clothing_catalog_brand 
        FOREIGN KEY (brand_id) REFERENCES user_profile(id) ON DELETE CASCADE;
    END IF;
END $$;
```

**After (Spring Boot compatible):**
```sql
ALTER TABLE clothing_catalog DROP CONSTRAINT IF EXISTS fk_clothing_catalog_brand;
ALTER TABLE clothing_catalog ADD CONSTRAINT fk_clothing_catalog_brand FOREIGN KEY (brand_id) REFERENCES user_profile(id) ON DELETE CASCADE;
```

### **Benefits of This Approach**
- ✅ **Spring Boot Compatible**: No complex multi-line blocks
- ✅ **Idempotent**: Can run multiple times without errors
- ✅ **Simple**: Easy to read and understand
- ✅ **Reliable**: Uses standard PostgreSQL syntax

## Changes Made

### **1. Foreign Key Constraints (8 constraints)**
- `fk_clothing_catalog_brand`
- `fk_swipe_history_user`
- `fk_swipe_history_clothing`
- `fk_cart_user`
- `fk_cart_clothing`
- `fk_purchase_order_user`
- `fk_purchase_order_clothing`
- `fk_notification_log_user`

### **2. Check Constraints (5 constraints)**
- `chk_swipe_action`
- `chk_payment_status`
- `chk_shipping_status`
- `chk_notification_channel`
- `chk_notification_status`

## How It Works

1. **DROP CONSTRAINT IF EXISTS**: Safely removes the constraint if it exists (no error if it doesn't)
2. **ADD CONSTRAINT**: Creates the constraint fresh every time
3. **Result**: Idempotent behavior - can run multiple times safely

## Testing the Fix

### **1. Run the Application**
```bash
cd backend
mvn spring-boot:run
```

### **2. Expected Output**
You should see:
```
Started FitFlipApplicationKt in X.XXX seconds
```

### **3. Verify Database**
```bash
psql -U postgres -d fitflip

# Check tables exist
\dt

# Check constraints exist
SELECT constraint_name, table_name 
FROM information_schema.table_constraints 
WHERE constraint_type = 'FOREIGN KEY';

# Check data loaded
SELECT COUNT(*) FROM user_profile;
SELECT COUNT(*) FROM clothing_catalog;
```

## Files Modified
- `backend/src/main/resources/schema.sql` - Replaced DO blocks with DROP/ADD pattern
- `backend/DOLLAR_QUOTE_FIX.md` - This documentation

## Why This Approach Works

1. **Spring Boot Compatibility**: Simple SQL statements that Spring Boot can parse easily
2. **PostgreSQL Standard**: Uses standard `DROP CONSTRAINT IF EXISTS` syntax
3. **Idempotent**: Safe to run multiple times
4. **Clear**: Easy to understand and maintain

The application should now start successfully without any dollar quote or constraint errors! 🎉

