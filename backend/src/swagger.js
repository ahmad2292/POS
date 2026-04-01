const swaggerJSDoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'SaaS POS API',
      version: '1.0.0',
      description: 'Multi-tenant Point of Sale System API',
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            error: {
              type: 'string',
            },
          },
        },
        Organization: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            name: { type: 'string' },
            email: { type: 'string', format: 'email' },
            phone: { type: 'string' },
            address: { type: 'string' },
            status: { type: 'string', enum: ['active', 'suspended'] },
            created_at: { type: 'string', format: 'date-time' },
            updated_at: { type: 'string', format: 'date-time' },
          },
        },
        CreateOrganization: {
          type: 'object',
          required: ['name', 'email', 'ownerFirstName', 'ownerLastName', 'ownerEmail', 'ownerPassword'],
          properties: {
            name: { type: 'string' },
            email: { type: 'string', format: 'email' },
            phone: { type: 'string' },
            address: { type: 'string' },
            ownerFirstName: { type: 'string' },
            ownerLastName: { type: 'string' },
            ownerEmail: { type: 'string', format: 'email' },
            ownerPassword: { type: 'string', minLength: 6 },
          },
        },
        UpdateOrganization: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            email: { type: 'string', format: 'email' },
            phone: { type: 'string' },
            address: { type: 'string' },
            ownerFirstName: { type: 'string' },
            ownerLastName: { type: 'string' },
            ownerEmail: { type: 'string', format: 'email' },
            ownerPassword: { type: 'string', minLength: 6 },
          },
        },
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email' },
            password: { type: 'string' },
            organizationId: { type: 'string', format: 'uuid' },
          },
        },
        AuthResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' },
            token: { type: 'string' },
            user: {
              type: 'object',
              properties: {
                id: { type: 'string', format: 'uuid' },
                email: { type: 'string', format: 'email' },
                firstName: { type: 'string' },
                lastName: { type: 'string' },
                userType: { type: 'string' },
                organizationId: { type: 'string', format: 'uuid' },
                organizationName: { type: 'string' },
              },
            },
          },
        },
        DashboardStats: {
          type: 'object',
          properties: {
            today: {
              type: 'object',
              properties: {
                sales: { type: 'integer' },
                revenue: { type: 'number' },
              },
            },
            month: {
              type: 'object',
              properties: {
                sales: { type: 'integer' },
                revenue: { type: 'number' },
              },
            },
            total: {
              type: 'object',
              properties: {
                revenue: { type: 'number' },
              },
            },
            activeTerminals: { type: 'integer' },
          },
        },
        Sale: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            store_id: { type: 'string', format: 'uuid' },
            user_id: { type: 'string', format: 'uuid' },
            terminal_id: { type: 'string' },
            total_amount: { type: 'number', format: 'decimal' },
            tax_amount: { type: 'number', format: 'decimal' },
            discount_amount: { type: 'number', format: 'decimal' },
            payment_method: { type: 'string', enum: ['cash', 'card'] },
            status: { type: 'string', enum: ['completed', 'refunded', 'voided'] },
            created_at: { type: 'string', format: 'date-time' },
            cashier_name: { type: 'string' },
            store_name: { type: 'string' },
            items: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string', format: 'uuid' },
                  sale_id: { type: 'string', format: 'uuid' },
                  product_id: { type: 'string', format: 'uuid' },
                  quantity: { type: 'integer' },
                  unit_price: { type: 'number', format: 'decimal' },
                  total_price: { type: 'number', format: 'decimal' },
                },
              },
            },
            item_count: { type: 'integer' },
          },
        },
        Product: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            name: { type: 'string' },
            sku: { type: 'string' },
            price: { type: 'number', format: 'decimal' },
            cost: { type: 'number', format: 'decimal' },
            category: { type: 'string' },
            barcode: { type: 'string' },
            stock_quantity: { type: 'integer' },
            min_stock_level: { type: 'integer' },
            tax_rate: { type: 'number', format: 'decimal' },
            discount_rate: { type: 'number', format: 'decimal' },
            total_sold: { type: 'integer' },
            remaining_stock: { type: 'integer' },
            is_low_stock: { type: 'boolean' },
            status: { type: 'string', enum: ['active', 'inactive'] },
            track_inventory: { type: 'boolean' },
            created_at: { type: 'string', format: 'date-time' },
            updated_at: { type: 'string', format: 'date-time' },
          },
        },
        Store: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            name: { type: 'string' },
            address: { type: 'string' },
            phone: { type: 'string' },
            email: { type: 'string', format: 'email' },
            status: { type: 'string', enum: ['active', 'inactive'] },
            created_at: { type: 'string', format: 'date-time' },
            updated_at: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: ['./src/routes/*.js'],
};

const specs = swaggerJSDoc(options);
module.exports = specs;