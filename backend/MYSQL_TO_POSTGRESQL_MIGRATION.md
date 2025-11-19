# MySQL to PostgreSQL Migration Guide

## Overview
This guide documents the conversion of FitFlip backend from MySQL to PostgreSQL 16. The original MySQL schema has been converted to use PostgreSQL-specific syntax and features.

## Key Changes Made

### 1. Auto-Increment Conversion
**MySQL:**
```sql
id BIGINT AUTO_INCREMENT PRIMARY KEY
```

**PostgreSQL:**
```sql
id BIGSERIAL PRIMARY KEY
```

### 2. Data Type Conversions
| MySQL Type | PostgreSQL Type | Notes |
|------------|-----------------|-------|
| `INT` | `INTEGER` | Explicit integer type |
| `BIGINT AUTO_INCREMENT` | `BIGSERIAL` | Auto-incrementing big integer |
| `TIMESTAMP` | `TIMESTAMP` | Same, but PostgreSQL uses `NOW()` instead of `CURRENT_TIMESTAMP` |
| `VARCHAR(n)` | `VARCHAR(n)` | Same |
| `TEXT` | `TEXT` | Same |
| `DECIMAL(p,s)` | `DECIMAL(p,s)` | Same |
| `BOOLEAN` | `BOOLEAN` | Same |

### 3. Removed MySQL-Specific Syntax
- ❌ `ENGINE=InnoDB`
- ❌ `DEFAULT CHARSET=utf8mb4`
- ❌ `COLLATE utf8mb4_unicode_ci`
- ❌ Backticks around identifiers (`` `table_name` ``)

### 4. Added PostgreSQL Features
- ✅ Foreign key constraints with proper cascade rules
- ✅ Performance indexes on frequently queried columns
- ✅ Check constraints for data validation
- ✅ Table and column comments for documentation
- ✅ Proper constraint naming conventions

### 5. Function Changes
**MySQL:**
```sql
CURRENT_TIMESTAMP
```

**PostgreSQL:**
```sql
NOW()
```

## Schema Files

### Original Files (MySQL)
- `src/main/resources/schema.sql` - Original MySQL schema
- `src/main/resources/data.sql` - Original MySQL data

### New Files (PostgreSQL)
- `src/main/resources/schema_postgresql.sql` - PostgreSQL-compatible schema
- `src/main/resources/data_postgresql.sql` - PostgreSQL-compatible data

## Database Setup

### 1. Create PostgreSQL Database
```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE fitflip;

# Create user (optional)
CREATE USER fitflip_user WITH PASSWORD 'fitflip123';
GRANT ALL PRIVILEGES ON DATABASE fitflip TO fitflip_user;

# Connect to fitflip database
\c fitflip;

# Grant schema privileges
GRANT ALL ON SCHEMA public TO fitflip_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO fitflip_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO fitflip_user;
```

### 2. Run Schema
```bash
# Using psql
psql -U postgres -d fitflip -f src/main/resources/schema_postgresql.sql

# Or using the application (Spring Boot will auto-create tables)
mvn spring-boot:run
```

### 3. Load Sample Data (Optional)
```bash
psql -U postgres -d fitflip -f src/main/resources/data_postgresql.sql
```

## Application Configuration

The `application.yml` is already configured for PostgreSQL:

```yaml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/fitflip?sslmode=disable
    username: postgres
    password: Manintheblack321
    driver-class-name: org.postgresql.Driver
  
  jpa:
    hibernate:
      ddl-auto: update
    show-sql: true
    properties:
      hibernate:
        format_sql: true
    database-platform: org.hibernate.dialect.PostgreSQLDialect
```

## Performance Optimizations

### Indexes Added
- User email lookup
- Clothing category filtering
- Swipe history by user and timestamp
- Cart and purchase order lookups
- Notification status filtering

### Constraints Added
- Check constraints for enum-like values
- Foreign key constraints with cascade deletes
- Unique constraints where appropriate

## Migration Checklist

- [x] Convert `AUTO_INCREMENT` to `SERIAL`/`BIGSERIAL`
- [x] Remove MySQL-specific syntax (ENGINE, CHARSET, backticks)
- [x] Convert data types to PostgreSQL equivalents
- [x] Add foreign key constraints
- [x] Add performance indexes
- [x] Add check constraints for data validation
- [x] Add table and column comments
- [x] Update sample data to use PostgreSQL functions
- [x] Test schema creation
- [x] Verify application connectivity

## Testing

### 1. Schema Validation
```sql
-- Check if all tables exist
\dt

-- Check foreign key constraints
SELECT conname, conrelid::regclass, confrelid::regclass 
FROM pg_constraint 
WHERE contype = 'f';

-- Check indexes
\di
```

### 2. Application Testing
```bash
# Start the application
mvn spring-boot:run

# Check logs for any connection errors
# Verify tables are created automatically
# Test API endpoints
```

## Rollback Plan

If you need to rollback to MySQL:

1. Restore original `schema.sql` and `data.sql`
2. Update `application.yml` to use MySQL configuration
3. Add MySQL driver dependency to `pom.xml`
4. Remove PostgreSQL driver dependency

## Notes

- PostgreSQL sequences are automatically created with `SERIAL`/`BIGSERIAL`
- Foreign key constraints ensure referential integrity
- Indexes improve query performance
- Check constraints prevent invalid data entry
- Comments provide documentation for future developers
