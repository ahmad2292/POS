const express = require('express');
const { v4: uuidv4 } = require('uuid');
const orgDb = require('../models/organizationDatabase');

const router = express.Router();

// Get stores
router.get('/', async (req, res) => {
  try {
    const result = await orgDb.queryOrg(
      req.organizationId,
      'SELECT * FROM stores ORDER BY created_at DESC'
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Stores fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch stores' });
  }
});

// Get store by ID
router.get('/:id', async (req, res) => {
  try {
    const result = await orgDb.queryOrg(
      req.organizationId,
      'SELECT * FROM stores WHERE id = ?',
      [req.params.id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Store not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Store fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch store' });
  }
});

// Create store
router.post('/', async (req, res) => {
  try {
    const { name, address, phone, email } = req.body;
    
    // Check plan limits
    const storeCount = await orgDb.queryOrg(
      req.organizationId,
      'SELECT COUNT(*) as count FROM stores'
    );
    
    const org = await orgDb.queryMain(
      'SELECT subscription_plan FROM organizations WHERE id = ?',
      [req.organizationId]
    );
    
    const limits = { trial: 1, basic: 1, standard: 3, premium: 999 };
    const currentPlan = org.rows[0].subscription_plan;
    
    if (parseInt(storeCount.rows[0].count) >= limits[currentPlan]) {
      return res.status(403).json({ error: 'Store limit reached for your plan' });
    }

    const storeId = uuidv4();
    await orgDb.queryOrg(req.organizationId, `
      INSERT INTO stores (id, name, address, phone, email, created_at)
      VALUES (?, ?, ?, ?, ?, datetime('now'))
    `, [storeId, name, address, phone, email]);

    const result = await orgDb.queryOrg(req.organizationId, 'SELECT * FROM stores WHERE id = ?', [storeId]);
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Store creation error:', error);
    res.status(500).json({ error: 'Failed to create store' });
  }
});

// Update store
router.put('/:id', async (req, res) => {
  try {
    const { name, address, phone, email } = req.body;
    
    await orgDb.queryOrg(req.organizationId, `
      UPDATE stores 
      SET name = ?, address = ?, phone = ?, email = ?, updated_at = datetime('now')
      WHERE id = ?
    `, [name, address, phone, email, req.params.id]);

    const result = await orgDb.queryOrg(req.organizationId, 'SELECT * FROM stores WHERE id = ?', [req.params.id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Store not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Store update error:', error);
    res.status(500).json({ error: 'Failed to update store' });
  }
});

// Delete store
router.delete('/:id', async (req, res) => {
  try {
    // Check if store has sales
    const salesCount = await orgDb.queryOrg(
      req.organizationId,
      'SELECT COUNT(*) as count FROM sales WHERE store_id = ?',
      [req.params.id]
    );
    
    if (parseInt(salesCount.rows[0].count) > 0) {
      return res.status(400).json({ error: 'Cannot delete store with existing sales' });
    }
    
    await orgDb.queryOrg(
      req.organizationId,
      'DELETE FROM stores WHERE id = ?',
      [req.params.id]
    );
    
    res.json({ message: 'Store deleted successfully' });
  } catch (error) {
    console.error('Store deletion error:', error);
    res.status(500).json({ error: 'Failed to delete store' });
  }
});

module.exports = router;