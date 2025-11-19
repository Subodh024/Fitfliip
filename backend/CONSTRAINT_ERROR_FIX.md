# Constraint Error Fix - Spring Boot PostgreSQL

## Problem Identified
The Spring Boot application was failing to start with this error:

```
ERROR: constraint "fk_clothing_catalog_brand" for relation "clothing_catalog" already exists
```

This happens because:
1. The `schema.sql` file was trying to create foreign key constraints that already existed in the database
2. PostgreSQL doesn't support `ADD CONSTRAINT IF NOT EXISTS` syntax
3. Running the application multiple times caused constraint conflicts

## Root Cause
When you run `mvn spring-boot:run` multiple times, Spring Boot tries to execute the `schema.sql` file each time, but the constraints already exist from previous runs, causing the error.

## Solution Applied

### 1. **Made Schema Idempotent**
Updated `schema.sql` to use PostgreSQL `DO` blocks with existence checks:

```sql
-- Before (causing errors)
ALTER TABLE clothing_catalog 
ADD CONSTRAINT fk_clothing_catalog_brand 
FOREIGN KEY (brand_id) REFERENCES user_profile(id) ON DELETE CASCADE;

-- After (idempotent)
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

### 2. **Fixed All Constraint Types**
Applied the same fix to:
- **Foreign Key Constraints** (8 constraints)
- **Check Constraints** (5 constraints)
- **Indexes** (already had `IF NOT EXISTS`)

### 3. **Benefits of This Approach**
- ✅ **Idempotent**: Can run multiple times without errors
- ✅ **Safe**: Only creates constraints that don't exist
- ✅ **PostgreSQL Compatible**: Uses proper PostgreSQL syntax
- ✅ **Maintainable**: Clear and readable code

## Steps to Fix Your Issue

### Option 1: Clear Database and Restart (Recommended)
```bash
# 1. Connect to PostgreSQL
psql -U postgres

# 2. Drop and recreate the database
DROP DATABASE fitflip;
CREATE DATABASE fitflip;

# 3. Exit psql
\q

# 4. Run your Spring Boot application
cd backend
mvn spring-boot:run
```

### Option 2: Drop Existing Constraints (Alternative)
```bash
# 1. Connect to PostgreSQL
psql -U postgres -d fitflip

# 2. Drop all existing constraints
DROP CONSTRAINT IF EXISTS fk_clothing_catalog_brand;
DROP CONSTRAINT IF EXISTS fk_swipe_history_user;
DROP CONSTRAINT IF EXISTS fk_swipe_history_clothing;
DROP CONSTRAINT IF EXISTS fk_cart_user;
DROP CONSTRAINT IF EXISTS fk_cart_clothing;
DROP CONSTRAINT IF EXISTS fk_purchase_order_user;
DROP CONSTRAINT IF EXISTS fk_purchase_order_clothing;
DROP CONSTRAINT IF EXISTS fk_notification_log_user;

# 3. Exit psql
\q

# 4. Run your Spring Boot application
cd backend
mvn spring-boot:run
```

### Option 3: Use Spring Boot Configuration (Advanced)
Add this to your `application.yml` to disable schema initialization:

```yaml
spring:
  sql:
    init:
      mode: never  # Disable schema.sql execution
  jpa:
    hibernate:
      ddl-auto: create-drop  # Let Hibernate handle schema
```

## Verification Steps

### 1. **Check Application Startup**
```bash
cd backend
mvn spring-boot:run
```

You should see:
```
Started FitFlipApplicationKt in X.XXX seconds
```

### 2. **Verify Database Schema**
```bash
psql -U postgres -d fitflip

# Check if tables exist
\dt

# Check if constraints exist
SELECT constraint_name, table_name 
FROM information_schema.table_constraints 
WHERE constraint_type = 'FOREIGN KEY';

# Check if data exists
SELECT COUNT(*) FROM user_profile;
SELECT COUNT(*) FROM clothing_catalog;
```

### 3. **Test API Endpoints**
```bash
# Test health endpoint
curl http://localhost:8080/actuator/health

# Test if application is running
curl http://localhost:8080/
```

## Files Modified
- `backend/src/main/resources/schema.sql` - Made idempotent with existence checks
- `backend/CONSTRAINT_ERROR_FIX.md` - This documentation

## Expected Results
- ✅ **No constraint errors** on application startup
- ✅ **Application starts successfully** every time
- ✅ **Database schema** properly created with all constraints
- ✅ **Sample data** loaded correctly
- ✅ **API endpoints** accessible

## Prevention for Future
1. **Always use idempotent SQL** in schema files
2. **Test application startup** multiple times during development
3. **Use proper PostgreSQL syntax** for constraint creation
4. **Consider using Flyway or Liquibase** for more advanced schema management

The application should now start successfully without any constraint errors! 🎉
