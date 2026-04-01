# SaaS POS System

A complete multi-tenant Point of Sale (POS) system built for SaaS deployment. Supports unlimited businesses with subscription billing, multi-store management, and real-time sales processing.

## 🚀 Features

### SaaS Core
- **Multi-tenant architecture** with complete data isolation
- **Subscription billing** with Stripe integration
- **Plan-based feature limits** (Basic, Standard, Premium)
- **14-day free trial** for new signups
- **Automatic billing & suspension** handling

### POS Features
- **Real-time sales processing**
- **Barcode scanning support**
- **Multi-store management**
- **Staff role management** (Owner, Admin, Manager, Cashier)
- **Terminal registration & heartbeat**
- **Inventory tracking**
- **Sales reporting**

### Admin Features
- **Super admin panel** for organization management
- **Organization creation** with automatic database setup
- **Organization owner credential management**
- **Organization suspension/activation**
- **Multi-tenant data isolation**

## 📋 Tech Stack

### Backend
- **Node.js** + Express.js
- **PostgreSQL** with multi-tenant schema
- **JWT** authentication with tenant isolation
- **Stripe** for subscription billing
- **Nodemailer** for email notifications

### Frontend
- **React 18** + Vite
- **Tailwind CSS** for styling
- **React Router** for navigation
- **Axios** for API calls
- **Lucide React** for icons

## 🛠️ Setup Instructions

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- Stripe account (for billing)

### 1. Database Setup
```bash
# Create database
createdb saas_pos

# Run schema
psql saas_pos < database/schema.sql
```

### 2. Backend Setup
```bash
cd backend
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your settings:
# - DATABASE_URL
# - JWT_SECRET
# - STRIPE_SECRET_KEY
# - SMTP settings

# Start development server
npm run dev
```

### 3. Frontend Setup
```bash
cd frontend
npm install

# Start development server
npm run dev
```

### 4. Initialize Super Admin
```bash
cd backend
node setup-super-admin.js
```

### 5. Access the Application
- Frontend: http://localhost:5173
- Backend API: http://localhost:3000

**Super Admin Credentials:**
- Email: admin@saaspos.com
- Password: SuperAdmin123!
- Login Type: Super Admin

## 🏗️ Project Structure

```
saas-pos/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   │   ├── tenantGuard.js    # Multi-tenant isolation
│   │   │   └── errorHandler.js
│   │   ├── models/
│   │   │   └── database.js
│   │   ├── routes/
│   │   │   ├── auth.js           # Login/logout
│   │   │   ├── saas.js           # Signup & billing
│   │   │   ├── stores.js         # Store management
│   │   │   ├── products.js       # Product catalog
│   │   │   ├── sales.js          # POS transactions
│   │   │   ├── users.js          # Staff management
│   │   │   ├── terminals.js      # POS terminals
│   │   │   └── admin.js          # Super admin
│   │   └── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Signup.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   └── POS.jsx
│   │   ├── services/
│   │   │   └── auth.jsx          # Authentication context
│   │   └── App.jsx
│   └── package.json
└── database/
    └── schema.sql                # Multi-tenant DB schema
```

## 🔐 Multi-Tenant Security

Every API request includes tenant isolation:

```javascript
// Middleware automatically filters by tenant_id
const products = await query(
  'SELECT * FROM products WHERE tenant_id = $1',
  [req.tenantId]
);
```

JWT tokens include tenant context:
```json
{
  "user_id": "uuid",
  "tenant_id": "uuid", 
  "role": "owner",
  "store_id": "uuid"
}
```

## 💳 Subscription Plans

| Feature | Basic | Standard | Premium |
|---------|-------|----------|---------|
| Stores | 1 | 3 | Unlimited |
| Terminals | 1 | 5 | Unlimited |
| Users | 2 | 10 | Unlimited |
| Products | Unlimited | Unlimited | Unlimited |
| Reports | Basic | Advanced | Advanced |

## 🚀 Deployment

### Production Environment Variables
```bash
NODE_ENV=production
DATABASE_URL=postgresql://user:pass@host:5432/saas_pos
JWT_SECRET=your-production-secret
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
FRONTEND_URL=https://yourapp.com
ADMIN_SECRET_KEY=super-secret-admin-key
```

### Recommended Hosting
- **Backend**: Railway, Render, or AWS ECS
- **Database**: Supabase, Neon, or AWS RDS
- **Frontend**: Vercel, Netlify, or Cloudflare Pages
- **Storage**: AWS S3 or Cloudflare R2

## 📊 API Endpoints

### Super Admin
- `POST /api/v1/auth/super-admin/login` - Super admin login
- `POST /api/v1/organizations` - Create new organization
- `GET /api/v1/organizations` - List all organizations
- `PUT /api/v1/organizations/:id` - Update organization
- `DELETE /api/v1/organizations/:id` - Delete organization
- `PATCH /api/v1/organizations/:id/status` - Suspend/activate organization

### Organization Management
- `POST /api/v1/auth/organization-owner/login` - Organization owner login
- `POST /api/v1/auth/organization-staff/login` - Organization staff login
- `GET /api/v1/organizations/profile` - Get organization info
- `POST /api/v1/organizations/roles` - Create staff role

### POS Operations  
- `GET /api/v1/products` - List products
- `POST /api/v1/sales` - Create sale
- `GET /api/v1/stores` - List stores
- `POST /api/v1/terminals/register` - Register POS terminal

## 🔄 Next Steps

To extend this system:

1. **Add inventory management** with stock levels
2. **Implement offline POS** with sync capability  
3. **Add advanced reporting** with charts
4. **Build mobile POS app** (React Native)
5. **Add payment integrations** (Square, PayPal)
6. **Implement receipt printing** via thermal printers
7. **Add customer management** and loyalty programs

## 📝 License

MIT License - feel free to use this for your SaaS business!