require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const swaggerUi = require('swagger-ui-express');
const swaggerSpecs = require('./swagger');

const authRoutes = require('./routes/auth');
const saasRoutes = require('./routes/saas');
const tenantRoutes = require('./routes/tenant');
const organizationRoutes = require('./routes/organizations');
const dashboardRoutes = require('./routes/dashboard');
const storeRoutes = require('./routes/stores');
const productRoutes = require('./routes/products');
const salesRoutes = require('./routes/sales');
const userRoutes = require('./routes/users');
const terminalRoutes = require('./routes/terminals');
const adminRoutes = require('./routes/admin');

const { errorHandler } = require('./middleware/errorHandler');
const { tenantGuard } = require('./middleware/tenantGuard');
const orgDb = require('./models/organizationDatabase');

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Swagger documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpecs));

// Health check route
app.get('/', (req, res) => {
  res.json({ message: 'SaaS POS API is running', version: '1.0.0' });
});

// Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/saas', saasRoutes);
app.use('/api/v1/organizations', organizationRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);
app.use('/api/v1/tenant', tenantGuard, tenantRoutes);
app.use('/api/v1/stores', tenantGuard, storeRoutes);
app.use('/api/v1/products', tenantGuard, productRoutes);
app.use('/api/v1/sales', tenantGuard, salesRoutes);
app.use('/api/v1/users', tenantGuard, userRoutes);
app.use('/api/v1/terminals', tenantGuard, terminalRoutes);
app.use('/api/v1/admin', adminRoutes);

// Error handling
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

// Initialize databases
orgDb.initializeMainDatabase().then(() => {
  console.log('Main registry database initialized');
  
  app.listen(PORT, () => {
    console.log(`SaaS POS Server running on port ${PORT}`);
    console.log('Multi-tenant organization system ready');
  });
}).catch(error => {
  console.error('Failed to initialize database:', error);
  process.exit(1);
});