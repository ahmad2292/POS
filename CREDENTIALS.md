# Default Credentials

## Super Admin

**There are no default super admin credentials.** You need to create the first super admin using one of these methods:

### Method 1: Using Setup Script (Recommended)
```bash
cd backend
node setup-super-admin.js
```

This will create a super admin with:
- **Email**: `admin@saaspos.com`
- **Password**: `SuperAdmin123!`

### Method 2: Using API Endpoint
Make a POST request to create a super admin:

```bash
curl -X POST http://localhost:3000/api/v1/auth/create-super-admin \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "YourSecurePassword123!",
    "firstName": "Super",
    "lastName": "Admin",
    "adminSecret": "super-secret-admin-key-change-in-production"
  }'
```

**Note**: The `adminSecret` must match the `ADMIN_SECRET_KEY` in your `.env` file.

## Organization Owner

Organization owners are created during the signup process at `/signup`. No default credentials exist.

## Organization Staff

Organization staff are created by organization owners through the admin panel. No default credentials exist.

## Login Instructions

1. **Super Admin Login**:
   - Go to: http://localhost:5173/login
   - Select "Super Admin" as login type
   - Use the credentials created above

2. **Organization Owner Login**:
   - Go to: http://localhost:5173/login
   - Select "Organization Owner" as login type
   - Use credentials from signup process

3. **Organization Staff Login**:
   - Go to: http://localhost:5173/login
   - Select "Organization Staff" as login type
   - Enter organization ID (provided by organization owner)
   - Use credentials provided by organization owner

## Security Notes

- Change the `ADMIN_SECRET_KEY` in production
- Use strong passwords for all accounts
- Super admin has access to all organizations
- Organization data is completely isolated between tenants