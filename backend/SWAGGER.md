# API Documentation with Swagger

## Access Swagger UI

Once the server is running, you can access the interactive API documentation at:

**http://localhost:3000/api-docs**

## Authentication

Most endpoints require JWT authentication. To test authenticated endpoints:

1. First, login using the `/api/v1/auth/login` endpoint
2. Copy the JWT token from the response
3. Click the "Authorize" button in Swagger UI
4. Enter: `Bearer YOUR_JWT_TOKEN`
5. Now you can test protected endpoints

## Key Endpoints

### Authentication
- `POST /api/v1/auth/login` - User login (no auth required)

### Products
- `GET /api/v1/products` - List all products
- `POST /api/v1/products` - Create new product
- `GET /api/v1/products/barcode/{barcode}` - Search by barcode

### Sales
- `POST /api/v1/sales` - Create new sale
- `GET /api/v1/sales` - List sales with filters

### Other Routes
Additional routes are available for stores, users, terminals, and admin functions. Documentation will be added as needed.

## Testing Tips

1. Use the login endpoint first to get a valid JWT token
2. All tenant-specific data is automatically filtered by your tenant_id
3. Store IDs and Terminal IDs must exist in your tenant before creating sales
4. Use the barcode search to quickly find products during POS operations