const express = require('express');
const { v4: uuidv4 } = require('uuid');
const orgDb = require('../models/organizationDatabase');

const router = express.Router();

/**
 * @swagger
 * /api/v1/products:
 *   get:
 *     summary: Get all products with inventory and sales data
 *     tags: [Products]
 *     responses:
 *       200:
 *         description: List of products with enhanced inventory information
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                     format: uuid
 *                   name:
 *                     type: string
 *                   sku:
 *                     type: string
 *                   price:
 *                     type: number
 *                     format: decimal
 *                   cost:
 *                     type: number
 *                     format: decimal
 *                   category:
 *                     type: string
 *                   barcode:
 *                     type: string
 *                   stock_quantity:
 *                     type: integer
 *                   min_stock_level:
 *                     type: integer
 *                   tax_rate:
 *                     type: number
 *                     format: decimal
 *                   discount_rate:
 *                     type: number
 *                     format: decimal
 *                   total_sold:
 *                     type: integer
 *                     description: Total quantity sold across all sales
 *                   remaining_stock:
 *                     type: integer
 *                     description: Current stock remaining (stock_quantity - total_sold)
 *                   is_low_stock:
 *                     type: boolean
 *                     description: True if remaining_stock <= min_stock_level
 *                   status:
 *                     type: string
 *                     enum: [active, inactive]
 *                   track_inventory:
 *                     type: boolean
 *                   created_at:
 *                     type: string
 *                     format: date-time
 *                   updated_at:
 *                     type: string
 *                     format: date-time
 *       500:
 *         description: Server error
 *   post:
 *     summary: Create a new product
 *     tags: [Products]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - price
 *             properties:
 *               name:
 *                 type: string
 *                 description: Product name
 *               sku:
 *                 type: string
 *                 description: Stock Keeping Unit
 *               price:
 *                 type: number
 *                 format: decimal
 *                 description: Selling price
 *               cost:
 *                 type: number
 *                 format: decimal
 *                 description: Cost price
 *               category:
 *                 type: string
 *                 description: Product category
 *               barcode:
 *                 type: string
 *                 description: Product barcode
 *               stock_quantity:
 *                 type: integer
 *                 description: Initial stock quantity
 *               min_stock_level:
 *                 type: integer
 *                 description: Minimum stock level for alerts
 *               tax_rate:
 *                 type: number
 *                 format: decimal
 *                 description: Tax rate percentage (0-100)
 *               discount_rate:
 *                 type: number
 *                 format: decimal
 *                 description: Discount rate percentage (0-100)
 *               track_inventory:
 *                 type: boolean
 *                 description: Whether to track inventory for this product
 *     responses:
 *       201:
 *         description: Product created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Product'
 *       500:
 *         description: Server error
 */

// Get products
router.get('/', async (req, res) => {
  try {
    const result = await orgDb.queryOrg(
      req.organizationId,
      'SELECT * FROM products ORDER BY name'
    );
    
    // Calculate sold quantities and remaining stock for each product
    for (let product of result.rows) {
      const soldResult = await orgDb.queryOrg(req.organizationId, `
        SELECT COALESCE(SUM(si.quantity), 0) as total_sold
        FROM sale_items si
        JOIN sales s ON si.sale_id = s.id
        WHERE si.product_id = ? AND s.status = 'completed'
      `, [product.id]);
      
      const totalSold = soldResult.rows[0]?.total_sold || 0;
      const initialStock = product.stock_quantity || 0;
      const remainingStock = Math.max(0, initialStock - totalSold);
      
      product.total_sold = totalSold;
      product.remaining_stock = remainingStock;
      product.is_low_stock = remainingStock <= (product.min_stock_level || 0);
    }
    
    res.json(result.rows);
  } catch (error) {
    console.error('Products fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// Create product
router.post('/', async (req, res) => {
  try {
    const { name, sku, price, cost, barcode, category, stock_quantity, min_stock_level, tax_rate, discount_rate } = req.body;
    
    // Add missing columns if they don't exist
    try {
      await orgDb.queryOrg(req.organizationId, 'ALTER TABLE products ADD COLUMN tax_rate DECIMAL(5,2) DEFAULT 0');
    } catch (e) { /* Column already exists */ }
    
    try {
      await orgDb.queryOrg(req.organizationId, 'ALTER TABLE products ADD COLUMN discount_rate DECIMAL(5,2) DEFAULT 0');
    } catch (e) { /* Column already exists */ }
    
    const productId = uuidv4();
    await orgDb.queryOrg(req.organizationId, `
      INSERT INTO products (id, name, sku, price, cost, barcode, category, stock_quantity, min_stock_level, tax_rate, discount_rate, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
    `, [productId, name, sku, price, cost, barcode, category, stock_quantity || 0, min_stock_level || 0, tax_rate || 0, discount_rate || 0]);

    const product = await orgDb.queryOrg(req.organizationId, 'SELECT * FROM products WHERE id = ?', [productId]);
    res.status(201).json(product.rows[0]);
  } catch (error) {
    console.error('Product creation error:', error);
    res.status(500).json({ error: 'Failed to create product' });
  }
});

/**
 * @swagger
 * /api/v1/products/barcode/{barcode}:
 *   get:
 *     summary: Search product by barcode
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: barcode
 *         required: true
 *         schema:
 *           type: string
 *         description: Product barcode
 *     responses:
 *       200:
 *         description: Product found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Product'
 *       404:
 *         description: Product not found
 *       500:
 *         description: Server error
 */
// Search products by barcode
router.get('/barcode/:barcode', async (req, res) => {
  try {
    const result = await orgDb.queryOrg(
      req.organizationId,
      'SELECT * FROM products WHERE barcode = ?',
      [req.params.barcode]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Barcode search error:', error);
    res.status(500).json({ error: 'Failed to search product' });
  }
});

/**
 * @swagger
 * /api/v1/products/{id}:
 *   put:
 *     summary: Update an existing product
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Product ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               sku:
 *                 type: string
 *               price:
 *                 type: number
 *                 format: decimal
 *               cost:
 *                 type: number
 *                 format: decimal
 *               category:
 *                 type: string
 *               barcode:
 *                 type: string
 *               stock_quantity:
 *                 type: integer
 *               min_stock_level:
 *                 type: integer
 *               tax_rate:
 *                 type: number
 *                 format: decimal
 *               discount_rate:
 *                 type: number
 *                 format: decimal
 *     responses:
 *       200:
 *         description: Product updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Product'
 *       404:
 *         description: Product not found
 *       500:
 *         description: Server error
 */
// Update product
router.put('/:id', async (req, res) => {
  try {
    const { name, sku, price, cost, barcode, category, stock_quantity, min_stock_level, tax_rate, discount_rate } = req.body;
    
    // Add missing columns if they don't exist
    try {
      await orgDb.queryOrg(req.organizationId, 'ALTER TABLE products ADD COLUMN tax_rate DECIMAL(5,2) DEFAULT 0');
    } catch (e) { /* Column already exists */ }
    
    try {
      await orgDb.queryOrg(req.organizationId, 'ALTER TABLE products ADD COLUMN discount_rate DECIMAL(5,2) DEFAULT 0');
    } catch (e) { /* Column already exists */ }
    
    await orgDb.queryOrg(req.organizationId, `
      UPDATE products 
      SET name = ?, sku = ?, price = ?, cost = ?, barcode = ?, category = ?, stock_quantity = ?, min_stock_level = ?, tax_rate = ?, discount_rate = ?, updated_at = datetime('now')
      WHERE id = ?
    `, [name, sku, price, cost, barcode, category, stock_quantity, min_stock_level, tax_rate, discount_rate, req.params.id]);

    const product = await orgDb.queryOrg(req.organizationId, 'SELECT * FROM products WHERE id = ?', [req.params.id]);
    
    if (product.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    res.json(product.rows[0]);
  } catch (error) {
    console.error('Product update error:', error);
    console.error('Error details:', {
      message: error.message,
      stack: error.stack,
      organizationId: req.organizationId,
      productId: req.params.id,
      requestBody: req.body
    });
    res.status(500).json({ error: 'Failed to update product', details: error.message });
  }
});

/**
 * @swagger
 * /api/v1/products/{id}:
 *   delete:
 *     summary: Delete a product
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Product ID to delete
 *     responses:
 *       200:
 *         description: Product deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Product deleted successfully
 *       404:
 *         description: Product not found
 *       500:
 *         description: Server error
 */
// Delete product
router.delete('/:id', async (req, res) => {
  try {
    await orgDb.queryOrg(
      req.organizationId,
      'DELETE FROM products WHERE id = ?',
      [req.params.id]
    );
    
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Product deletion error:', error);
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

// Search products
router.get('/search/:query', async (req, res) => {
  try {
    const searchQuery = `%${req.params.query}%`;
    const result = await orgDb.queryOrg(
      req.organizationId,
      'SELECT * FROM products WHERE (name LIKE ? OR sku LIKE ? OR barcode LIKE ?) ORDER BY name LIMIT 20',
      [searchQuery, searchQuery, searchQuery]
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Product search error:', error);
    res.status(500).json({ error: 'Failed to search products' });
  }
});

module.exports = router;