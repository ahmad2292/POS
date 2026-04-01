const express = require('express');
const { v4: uuidv4 } = require('uuid');
const orgDb = require('../models/organizationDatabase');

const router = express.Router();

/**
 * @swagger
 * /api/v1/sales:
 *   post:
 *     summary: Create a new sale with automatic tax/discount calculation
 *     tags: [Sales]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - terminal_id
 *               - items
 *               - payment_info
 *             properties:
 *               store_id:
 *                 type: string
 *                 format: uuid
 *                 description: Optional - uses JWT store_id if not provided
 *               terminal_id:
 *                 type: string
 *                 description: Terminal identifier
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     product_id:
 *                       type: string
 *                       format: uuid
 *                     name:
 *                       type: string
 *                     price:
 *                       type: number
 *                       format: decimal
 *                     quantity:
 *                       type: integer
 *                     total:
 *                       type: number
 *                       format: decimal
 *               payment_info:
 *                 type: object
 *                 properties:
 *                   method:
 *                     type: string
 *                     enum: [cash, card]
 *                   amount_paid:
 *                     type: number
 *                     format: decimal
 *                   change:
 *                     type: number
 *                     format: decimal
 *     responses:
 *       201:
 *         description: Sale created successfully with calculated tax/discount
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                   format: uuid
 *                 store_id:
 *                   type: string
 *                   format: uuid
 *                 user_id:
 *                   type: string
 *                   format: uuid
 *                 terminal_id:
 *                   type: string
 *                 total_amount:
 *                   type: number
 *                   format: decimal
 *                   description: Final calculated total
 *                 tax_amount:
 *                   type: number
 *                   format: decimal
 *                   description: Auto-calculated from product tax rates
 *                 discount_amount:
 *                   type: number
 *                   format: decimal
 *                   description: Auto-calculated from product discount rates
 *                 payment_method:
 *                   type: string
 *                 status:
 *                   type: string
 *                   enum: [completed, refunded, voided]
 *                 created_at:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Bad request - Store ID required
 *       500:
 *         description: Server error
 */

// Create sale
router.post('/', async (req, res) => {
  try {
    const { store_id, terminal_id, items, subtotal, tax, total, payment_info } = req.body;
    
    // Use store_id from request body or from JWT token
    const storeId = store_id || req.storeId;
    
    if (!storeId) {
      return res.status(400).json({ error: 'Store ID is required' });
    }
    
    // Calculate tax and discount amounts based on product rates
    let totalTaxAmount = 0;
    let totalDiscountAmount = 0;
    let calculatedSubtotal = 0;
    
    for (const item of items) {
      // Get product details to calculate tax and discount
      const productResult = await orgDb.queryOrg(req.organizationId, 
        'SELECT tax_rate, discount_rate FROM products WHERE id = ?', 
        [item.product_id]
      );
      
      const product = productResult.rows[0];
      const itemSubtotal = item.price * item.quantity;
      calculatedSubtotal += itemSubtotal;
      
      if (product) {
        const taxRate = product.tax_rate || 0;
        const discountRate = product.discount_rate || 0;
        
        totalTaxAmount += (itemSubtotal * taxRate) / 100;
        totalDiscountAmount += (itemSubtotal * discountRate) / 100;
      }
    }
    
    const finalTotal = calculatedSubtotal + totalTaxAmount - totalDiscountAmount;
    
    const saleId = uuidv4();
    
    await orgDb.queryOrg(req.organizationId, `
      INSERT INTO sales (id, store_id, user_id, terminal_id, total_amount, tax_amount, discount_amount, payment_method, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'completed', datetime('now'))
    `, [saleId, storeId, req.userId, terminal_id, finalTotal, totalTaxAmount, totalDiscountAmount, payment_info?.method || 'cash']);
    
    // Insert sale items
    for (const item of items) {
      const itemId = uuidv4();
      await orgDb.queryOrg(req.organizationId, `
        INSERT INTO sale_items (id, sale_id, product_id, quantity, unit_price, total_price)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [itemId, saleId, item.product_id, item.quantity, item.price, item.total]);
    }
    
    const result = await orgDb.queryOrg(req.organizationId, 'SELECT * FROM sales WHERE id = ?', [saleId]);

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Sale creation error:', error);
    console.error('Error details:', {
      message: error.message,
      stack: error.stack,
      organizationId: req.organizationId,
      userId: req.userId,
      storeId: storeId,
      requestBody: req.body
    });
    res.status(500).json({ error: 'Failed to create sale', details: error.message });
  }
});

/**
 * @swagger
 * /api/v1/sales:
 *   get:
 *     summary: Get sales list with items and analytics
 *     tags: [Sales]
 *     parameters:
 *       - in: query
 *         name: store_id
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Filter by store ID
 *       - in: query
 *         name: date_from
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter from date (YYYY-MM-DD)
 *       - in: query
 *         name: date_to
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter to date (YYYY-MM-DD)
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 100
 *         description: Maximum number of results
 *     responses:
 *       200:
 *         description: List of sales with items and cashier info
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
 *                   store_id:
 *                     type: string
 *                     format: uuid
 *                   user_id:
 *                     type: string
 *                     format: uuid
 *                   terminal_id:
 *                     type: string
 *                   total_amount:
 *                     type: number
 *                     format: decimal
 *                   tax_amount:
 *                     type: number
 *                     format: decimal
 *                   discount_amount:
 *                     type: number
 *                     format: decimal
 *                   payment_method:
 *                     type: string
 *                   status:
 *                     type: string
 *                   created_at:
 *                     type: string
 *                     format: date-time
 *                   cashier_name:
 *                     type: string
 *                     description: Full name of cashier
 *                   store_name:
 *                     type: string
 *                   items:
 *                     type: array
 *                     items:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: string
 *                           format: uuid
 *                         sale_id:
 *                           type: string
 *                           format: uuid
 *                         product_id:
 *                           type: string
 *                           format: uuid
 *                         quantity:
 *                           type: integer
 *                         unit_price:
 *                           type: number
 *                           format: decimal
 *                         total_price:
 *                           type: number
 *                           format: decimal
 *                   item_count:
 *                     type: integer
 *                     description: Number of different items in sale
 *       500:
 *         description: Server error
 */
// Get sales
router.get('/', async (req, res) => {
  try {
    const { store_id, date_from, date_to, limit = 100 } = req.query;
    
    let queryText = `
      SELECT s.*, u.first_name || ' ' || u.last_name as cashier_name, st.name as store_name 
      FROM sales s 
      LEFT JOIN users u ON s.user_id = u.id 
      LEFT JOIN stores st ON s.store_id = st.id 
      WHERE 1=1
    `;
    let params = [];
    
    if (store_id) {
      queryText += ' AND s.store_id = ?';
      params.push(store_id);
    }
    
    if (date_from) {
      queryText += ' AND date(s.created_at) >= ?';
      params.push(date_from);
    }
    
    if (date_to) {
      queryText += ' AND date(s.created_at) <= ?';
      params.push(date_to);
    }
    
    queryText += ' ORDER BY s.created_at DESC LIMIT ?';
    params.push(parseInt(limit));
    
    const result = await orgDb.queryOrg(req.organizationId, queryText, params);
    
    // Get sale items for each sale
    for (let sale of result.rows) {
      const itemsResult = await orgDb.queryOrg(req.organizationId, 
        'SELECT * FROM sale_items WHERE sale_id = ?', 
        [sale.id]
      );
      sale.items = itemsResult.rows;
      sale.item_count = itemsResult.rows.length;
    }
    
    res.json(result.rows);
  } catch (error) {
    console.error('Sales fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch sales' });
  }
});

// Get sale by ID
router.get('/:id', async (req, res) => {
  try {
    const result = await query(`
      SELECT s.*, u.full_name as cashier_name, st.name as store_name 
      FROM sales s 
      LEFT JOIN users u ON s.cashier_id = u.id 
      LEFT JOIN stores st ON s.store_id = st.id 
      WHERE s.id = ? AND s.tenant_id = ?
    `, [req.params.id, req.tenantId]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Sale not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Sale fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch sale' });
  }
});

/**
 * @swagger
 * /api/v1/sales/{id}/refund:
 *   post:
 *     summary: Refund a completed sale
 *     tags: [Sales]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Sale ID to refund
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               reason:
 *                 type: string
 *                 description: Reason for refund
 *     responses:
 *       200:
 *         description: Sale refunded successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 sale:
 *                   type: object
 *                   description: Updated sale object with refunded status
 *       404:
 *         description: Sale not found
 *       500:
 *         description: Server error
 */
// Refund sale
router.post('/:id/refund', async (req, res) => {
  try {
    const { reason } = req.body;
    
    await orgDb.queryOrg(req.organizationId, `
      UPDATE sales 
      SET status = 'refunded' 
      WHERE id = ?
    `, [req.params.id]);
    
    const result = await orgDb.queryOrg(req.organizationId, 'SELECT * FROM sales WHERE id = ?', [req.params.id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Sale not found' });
    }
    
    res.json({ message: 'Sale refunded successfully', sale: result.rows[0] });
  } catch (error) {
    console.error('Refund error:', error);
    res.status(500).json({ error: 'Failed to refund sale' });
  }
});

/**
 * @swagger
 * /api/v1/sales/reports/summary:
 *   get:
 *     summary: Get sales summary report
 *     tags: [Sales, Reports]
 *     parameters:
 *       - in: query
 *         name: store_id
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Filter by store ID
 *       - in: query
 *         name: date_from
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date for report
 *       - in: query
 *         name: date_to
 *         schema:
 *           type: string
 *           format: date
 *         description: End date for report
 *     responses:
 *       200:
 *         description: Sales summary statistics
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 total_sales:
 *                   type: integer
 *                   description: Number of completed sales
 *                 total_revenue:
 *                   type: number
 *                   format: decimal
 *                   description: Total revenue from sales
 *                 total_tax:
 *                   type: number
 *                   format: decimal
 *                   description: Total tax collected
 *                 average_sale:
 *                   type: number
 *                   format: decimal
 *                   description: Average sale amount
 *       500:
 *         description: Server error
 */
// Get sales reports
router.get('/reports/summary', async (req, res) => {
  try {
    const { store_id, date_from, date_to } = req.query;
    
    let queryText = `
      SELECT 
        COUNT(*) as total_sales,
        SUM(total_amount) as total_revenue,
        SUM(tax_amount) as total_tax,
        AVG(total_amount) as average_sale
      FROM sales 
      WHERE status = 'completed'
    `;
    let params = [];
    
    if (store_id) {
      queryText += ' AND store_id = ?';
      params.push(store_id);
    }
    
    if (date_from) {
      queryText += ' AND date(created_at) >= ?';
      params.push(date_from);
    }
    
    if (date_to) {
      queryText += ' AND date(created_at) <= ?';
      params.push(date_to);
    }
    
    const result = await orgDb.queryOrg(req.organizationId, queryText, params);
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Sales report error:', error);
    res.status(500).json({ error: 'Failed to generate sales report' });
  }
});

/**
 * @swagger
 * /api/v1/sales/reports/daily:
 *   get:
 *     summary: Get daily sales chart data
 *     tags: [Sales, Reports]
 *     parameters:
 *       - in: query
 *         name: store_id
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Filter by store ID
 *       - in: query
 *         name: days
 *         schema:
 *           type: integer
 *           default: 30
 *         description: Number of days to include in report
 *     responses:
 *       200:
 *         description: Daily sales data for charts
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   date:
 *                     type: string
 *                     format: date
 *                     description: Date of sales
 *                   sales_count:
 *                     type: integer
 *                     description: Number of sales on this date
 *                   total_revenue:
 *                     type: number
 *                     format: decimal
 *                     description: Total revenue for this date
 *       500:
 *         description: Server error
 */
// Get daily sales chart data
router.get('/reports/daily', async (req, res) => {
  try {
    const { store_id, days = 30 } = req.query;
    
    let queryText = `
      SELECT 
        date(created_at) as date,
        COUNT(*) as sales_count,
        SUM(total_amount) as total_revenue
      FROM sales 
      WHERE status = 'completed'
        AND date(created_at) >= date('now', '-${parseInt(days)} days')
    `;
    let params = [];
    
    if (store_id) {
      queryText += ' AND store_id = ?';
      params.push(store_id);
    }
    
    queryText += ' GROUP BY date(created_at) ORDER BY date(created_at)';
    
    const result = await orgDb.queryOrg(req.organizationId, queryText, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Daily sales report error:', error);
    res.status(500).json({ error: 'Failed to generate daily sales report' });
  }
});

module.exports = router;