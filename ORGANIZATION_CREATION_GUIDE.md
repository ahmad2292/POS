# Organization Creation Guide

This guide explains how Super Admins can create new organizations and how organization owners can log in to manage their businesses.

## 🚀 Quick Start

### 1. Super Admin Access

**Login Credentials:**
- Email: `admin@saaspos.com`
- Password: `SuperAdmin123!`
- Login Type: `Super Admin`

**Access URL:** http://localhost:5173/login

### 2. Manage Organizations

**Create New Organization:**
1. Login as Super Admin
2. Navigate to the Super Admin Dashboard
3. Click the **"Create Organization"** button
4. Fill in the organization and owner details
5. Click **"Create Organization"**

**Update Organization:**
1. In the organizations table, click **"Edit"** for any organization
2. Modify organization details (name, email, phone, address)
3. Click **"Update Organization"**

**Delete Organization:**
1. In the organizations table, click **"Delete"** for any organization
2. Confirm deletion in the popup dialog
3. Organization and all associated data will be permanently removed

**Suspend/Activate Organization:**
1. Click **"Suspend"** to temporarily disable an organization
2. Click **"Activate"** to re-enable a suspended organization

### 3. Organization Owner Login

After creation, the organization owner can login using:
- **Email**: The owner email provided during creation
- **Password**: The owner password provided during creation
- **Login Type**: `Organization Owner`

## 🏗️ Architecture Overview

### Multi-Tenant Database Structure

```
Main Registry Database (main_registry.db)
├── organizations (business info)
├── organization_owners (owner credentials)
└── super_admins (super admin credentials)

Organization-Specific Databases (org_[id].db)
├── stores (business locations)
├── users (staff members)
├── roles (permission roles)
├── products (inventory)
├── sales (transactions)
├── sale_items (transaction details)
└── terminals (POS devices)
```

### User Types & Access Levels

1. **Super Admin**
   - Can create/manage all organizations
   - Can suspend/activate organizations
   - Has system-wide access
   - Cannot access organization-specific data directly

2. **Organization Owner**
   - Full access to their organization's data
   - Can manage stores, staff, products, sales
   - Can create/manage staff roles
   - Cannot access other organizations

3. **Organization Staff**
   - Role-based access within their organization
   - Can perform POS operations
   - Access controlled by permissions

## 🔐 Security Features

### Data Isolation
- Each organization has a separate database
- Complete data isolation between tenants
- No cross-organization data access

### Authentication
- JWT tokens with organization context
- Role-based access control
- Automatic organization status checking

### Authorization Middleware
- `superAdminAuth`: Validates super admin access
- `organizationAuth`: Validates organization access
- Automatic token validation and user verification

## 📊 API Endpoints

### Super Admin Endpoints
```
POST /api/v1/auth/super-admin/login
POST /api/v1/organizations (create organization)
GET /api/v1/organizations (list all organizations)
PUT /api/v1/organizations/:id (update organization)
DELETE /api/v1/organizations/:id (delete organization)
PATCH /api/v1/organizations/:id/status (suspend/activate)
```

### Organization Owner Endpoints
```
POST /api/v1/auth/organization-owner/login
GET /api/v1/organizations/profile
POST /api/v1/organizations/roles
GET /api/v1/organizations/roles
PATCH /api/v1/organizations/roles/:id
```

### Organization Staff Endpoints
```
POST /api/v1/auth/organization-staff/login
[All organization-specific endpoints with role-based access]
```

## 🛠️ Development & Testing

### Running the System

1. **Backend Setup:**
   ```bash
   cd backend
   npm install
   npm start
   ```

2. **Frontend Setup:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

3. **Initialize Super Admin:**
   ```bash
   cd backend
   node setup-super-admin.js
   ```

### Testing Organization Creation

Run the test script to verify functionality:
```bash
cd backend
node test-organization-creation.js
```

## 🎯 Usage Examples

### Example 1: Restaurant Chain
```json
{
  "name": "Pizza Palace Chain",
  "email": "contact@pizzapalace.com",
  "phone": "+1-555-PIZZA",
  "address": "123 Main St, Food City, FC 12345",
  "ownerFirstName": "Mario",
  "ownerLastName": "Rossi",
  "ownerEmail": "mario@pizzapalace.com",
  "ownerPassword": "SecurePass123!"
}
```

### Example 2: Retail Store
```json
{
  "name": "Fashion Forward Boutique",
  "email": "info@fashionforward.com",
  "phone": "+1-555-STYLE",
  "address": "456 Fashion Ave, Style City, SC 67890",
  "ownerFirstName": "Sarah",
  "ownerLastName": "Johnson",
  "ownerEmail": "sarah@fashionforward.com",
  "ownerPassword": "MyStore2024!"
}
```

## 🔄 Workflow

1. **Super Admin** creates organization with owner credentials
2. **Organization database** is automatically created with default schema
3. **Organization Owner** can immediately login and start setup
4. **Owner** can create stores, add staff, configure products
5. **Staff** can login with organization ID and start using POS

## 📝 Next Steps

After creating an organization, the owner should:

1. **Setup First Store**
   - Add store location details
   - Configure timezone and settings

2. **Create Staff Roles**
   - Define permissions for different positions
   - Create manager, cashier, and other roles

3. **Add Staff Members**
   - Invite team members
   - Assign appropriate roles

4. **Configure Products**
   - Add inventory items
   - Set up pricing and categories

5. **Register POS Terminals**
   - Add physical POS devices
   - Configure terminal settings

## 🚨 Important Notes

- **Organization IDs** are UUIDs and are required for staff login
- **Email addresses** must be unique across the entire system
- **Organization status** must be 'active' for login access
- **Database files** are created automatically in the `organizations/` directory
- **Passwords** should follow security best practices in production

## 🔧 Troubleshooting

### Common Issues

1. **"Organization not found"**
   - Verify organization ID is correct
   - Check organization status is 'active'

2. **"Invalid credentials"**
   - Verify email/password combination
   - Check user type selection

3. **"Organization is not active"**
   - Contact Super Admin to activate organization
   - Check organization status in admin panel

### Support

For technical support or questions:
- Check the main README.md for general setup
- Review API documentation in SWAGGER.md
- Contact system administrator for organization-specific issues