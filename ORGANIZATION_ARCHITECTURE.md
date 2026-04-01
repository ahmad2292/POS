# Organization Architecture

## Overview

The SaaS POS system uses a **hybrid multi-tenant architecture** combining shared infrastructure with isolated data storage. Each organization (tenant) gets its own dedicated SQLite database while sharing the same application codebase and main registry.

## Architecture Components

### 1. Main Registry Database
- **Purpose**: Central registry for all organizations and super admin management
- **Technology**: SQLite (`main_registry.db`)
- **Contains**:
  - Organizations table
  - Organization owners
  - Super admins
  - Subscription plans
  - Billing information

### 2. Organization Databases
- **Purpose**: Isolated data storage for each tenant
- **Technology**: SQLite (one per organization)
- **Naming**: `org_{organization_id}.db`
- **Contains**:
  - Users and roles
  - Stores and terminals
  - Products and inventory
  - Sales and transactions
  - Reports and analytics

## Data Isolation Strategy

### Database-Level Isolation
```
Main Registry (main_registry.db)
├── organizations
├── organization_owners  
├── super_admins
└── subscription_plans

Organization A (org_uuid-a.db)
├── users
├── stores
├── products
└── sales

Organization B (org_uuid-b.db)
├── users
├── stores  
├── products
└── sales
```

### Benefits
- **Complete Data Isolation**: No risk of cross-tenant data leakage
- **Scalability**: Each organization can scale independently
- **Backup & Recovery**: Individual organization backups
- **Compliance**: Easier to meet data residency requirements
- **Performance**: No tenant-based filtering overhead

## User Types & Access Levels

### 1. Super Admin
- **Access**: Main registry database only
- **Permissions**: 
  - Manage all organizations
  - View billing and usage
  - Suspend/activate organizations
  - System-wide analytics

### 2. Organization Owner
- **Access**: Main registry + own organization database
- **Permissions**:
  - Full access to organization data
  - Manage subscription and billing
  - Create/manage stores and staff
  - View all reports

### 3. Organization Staff
- **Access**: Own organization database only
- **Permissions**: Role-based within organization
  - Store Manager: Manage assigned store
  - Cashier: POS operations only
  - Admin: Organization-wide access (except billing)

## Authentication Flow

### JWT Token Structure
```json
{
  "userId": "uuid",
  "userType": "super_admin|organization_owner|organization_staff",
  "organizationId": "uuid", // null for super_admin
  "roleId": "uuid", // for staff only
  "storeId": "uuid", // for staff only
  "email": "user@example.com",
  "exp": 1234567890
}
```

### Login Endpoints
- `POST /api/auth/super-admin/login` - Super admin login
- `POST /api/auth/organization-owner/login` - Organization owner login  
- `POST /api/auth/organization-staff/login` - Staff login (requires organizationId)

## Database Connection Management

### Connection Strategy
```javascript
// Main registry connection (always available)
const mainDb = new Database('main_registry.db');

// Organization database connections (created on-demand)
const orgConnections = new Map();

function getOrgDatabase(organizationId) {
  if (!orgConnections.has(organizationId)) {
    const dbPath = `org_${organizationId}.db`;
    orgConnections.set(organizationId, new Database(dbPath));
  }
  return orgConnections.get(organizationId);
}
```

### Middleware Integration
```javascript
// Tenant isolation middleware
app.use('/api', (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  
  req.user = decoded;
  req.mainDb = mainDb;
  
  if (decoded.organizationId) {
    req.orgDb = getOrgDatabase(decoded.organizationId);
  }
  
  next();
});
```

## Organization Lifecycle

### 1. Organization Creation
```javascript
// 1. Create organization record in main registry
const orgId = await createOrganization(orgData);

// 2. Create dedicated database
await createOrganizationDatabase(orgId);

// 3. Initialize schema and default data
await initializeOrgSchema(orgId);

// 4. Create organization owner
await createOrganizationOwner(orgId, ownerData);
```

### 2. Organization Suspension
```javascript
// 1. Update status in main registry
await updateOrganizationStatus(orgId, 'suspended');

// 2. Revoke all active sessions
await revokeOrganizationTokens(orgId);

// 3. Close database connections
closeOrganizationConnections(orgId);
```

### 3. Organization Deletion
```javascript
// 1. Export data (if required)
await exportOrganizationData(orgId);

// 2. Delete database file
await deleteOrganizationDatabase(orgId);

// 3. Remove from main registry
await deleteOrganizationRecord(orgId);
```

## Security Considerations

### Data Isolation
- ✅ Physical database separation prevents data leakage
- ✅ No shared tables between organizations
- ✅ Database-level access control

### Access Control
- ✅ JWT tokens include organization context
- ✅ Middleware validates organization access
- ✅ Role-based permissions within organizations

### Backup & Recovery
- ✅ Individual organization backups
- ✅ Point-in-time recovery per organization
- ✅ Selective data restoration

## Performance Considerations

### Connection Pooling
- Main registry: Single persistent connection
- Organization databases: Connection per active organization
- Automatic connection cleanup for inactive organizations

### Scaling Strategy
- **Vertical**: Increase server resources
- **Horizontal**: Distribute organizations across multiple servers
- **Database sharding**: Group organizations by region/size

## Monitoring & Analytics

### Organization Metrics
- Database size per organization
- Active connections per organization
- Query performance per organization
- Storage usage trends

### System Metrics
- Total organizations count
- Active vs suspended organizations
- Resource utilization per organization
- Backup success rates

## Migration Strategy

### Adding New Organizations
1. Create organization record in main registry
2. Generate new organization database
3. Apply latest schema version
4. Initialize default data

### Schema Updates
1. Update main registry schema
2. Update organization database template
3. Apply migrations to existing organization databases
4. Verify data integrity

### Data Migration
1. Export data from source organization
2. Transform data format if needed
3. Import to target organization database
4. Validate migration success

## Best Practices

### Development
- Always test with multiple organization databases
- Use organization-specific test data
- Validate cross-tenant isolation
- Test organization lifecycle operations

### Deployment
- Backup all databases before deployment
- Apply schema migrations in correct order
- Verify organization database integrity
- Monitor post-deployment metrics

### Operations
- Regular backup of all organization databases
- Monitor database growth and performance
- Clean up inactive organization connections
- Audit cross-tenant access attempts