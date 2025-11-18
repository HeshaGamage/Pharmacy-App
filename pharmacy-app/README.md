# Pharmacy Management System

Full-stack web app (Spring Boot + React + MySQL) with JWT auth and RBAC.

## Recent Updates

### Project Cleanup
- Removed unused component files and old admin panel
- Eliminated redundant documentation files
- Improved project maintainability and reduced clutter

### Simplified Admin Panel
- Replaced the pastel-themed admin panel with a clean, business-style interface
- Maintained all functionality while improving usability and professional appearance
- Streamlined navigation and data management
- Added back the medicine expiry tracking functionality
- Added validation to prevent negative values in sales amount filters

### Report Generation
- Modified sales reports to automatically generate one-month summaries
- Removed custom date range options to simplify reporting
- Maintained both sales summary and low stock reports

### Medicine Management
- Implemented permanent deletion of medicines from the database
- Resolved foreign key constraint issues during deletion
- Improved error handling and user feedback

## Quick Start (Local)

### 1) Database
Create a MySQL DB and update backend `src/main/resources/application.properties`:
```
spring.datasource.url=jdbc:mysql://localhost:3306/pharmacy?createDatabaseIfNotExist=true
spring.datasource.username=root
spring.datasource.password=your_mysql_password
```

Optionally run `schema.sql` and `data.sql` manually, but JPA `ddl-auto=update` will create tables.

### 2) Backend
```
cd backend
mvn spring-boot:run
```
Backend API: http://localhost:8083
Swagger UI: http://localhost:8083/swagger-ui/index.html

### 3) Frontend
```
cd frontend
npm install
npm run dev
```
App: http://localhost:5175 (or next available port)

### Default Accounts (sample)
- admin / password (see `data.sql` uses a BCrypt hash of *password*)
- alice / password

> If login fails, create users via POST `/api/users` as ADMIN.

## Notes
- JWT secret is demo-only; replace in `JwtUtil`.
- Enable HTTPS and tighten CORS in production.
- Cart checkout currently expects a `userId` in payload; in production derive from JWT.
- Admin-only endpoints guarded by `@PreAuthorize("hasRole('ADMIN')")`.

## API Highlights
- `/api/auth/login`, `/api/auth/register`
- `/api/users` CRUD (ADMIN)
- `/api/medicines` CRUD (ADMIN), GET for customers with `availableOnly=true`
- `/api/sales` create (customer), list/update/delete (ADMIN)
- `/api/deliveries` create/update/list (ADMIN)
- `/api/reports` create/list/delete (ADMIN)
- `/api/medicine-expiry` expiry tracking (ADMIN)