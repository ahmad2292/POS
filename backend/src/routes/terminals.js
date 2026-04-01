const express = require('express');
const { v4: uuidv4 } = require('uuid');
const orgDb = require('../models/organizationDatabase');

const router = express.Router();

// Get terminals
router.get('/', async (req, res) => {
  try {
    const { store_id } = req.query;
    
    let queryText = `
      SELECT t.*, s.name as store_name 
      FROM terminals t 
      LEFT JOIN stores s ON t.store_id = s.id 
      WHERE 1=1
    `;
    let params = [];
    
    if (store_id) {
      queryText += ' AND t.store_id = ?';
      params.push(store_id);
    }
    
    queryText += ' ORDER BY t.created_at DESC';
    
    const result = await orgDb.queryOrg(req.organizationId, queryText, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Terminals fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch terminals' });
  }
});

// Get terminal by ID
router.get('/:id', async (req, res) => {
  try {
    const result = await query(`
      SELECT t.*, s.name as store_name 
      FROM terminals t 
      LEFT JOIN stores s ON t.store_id = s.id 
      WHERE t.id = ? AND t.tenant_id = ?
    `, [req.params.id, req.tenantId]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Terminal not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Terminal fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch terminal' });
  }
});

// Register terminal
router.post('/register', async (req, res) => {
  try {
    const { store_id, device_name } = req.body;
    
    // Check plan limits
    const terminalCount = await orgDb.queryOrg(
      req.organizationId,
      'SELECT COUNT(*) as count FROM terminals'
    );
    
    const org = await orgDb.queryMain(
      'SELECT subscription_plan FROM organizations WHERE id = ?',
      [req.organizationId]
    );
    
    const limits = { trial: 1, basic: 1, standard: 5, premium: 999 };
    const currentPlan = org.rows[0].subscription_plan;
    
    if (parseInt(terminalCount.rows[0].count) >= limits[currentPlan]) {
      return res.status(403).json({ error: 'Terminal limit reached for your plan' });
    }
    
    const terminalId = uuidv4();
    await orgDb.queryOrg(req.organizationId, `
      INSERT INTO terminals (id, store_id, name, last_heartbeat, status, created_at)
      VALUES (?, ?, ?, datetime('now'), 'active', datetime('now'))
    `, [terminalId, store_id, device_name]);

    const result = await orgDb.queryOrg(req.organizationId, `
      SELECT t.*, s.name as store_name 
      FROM terminals t 
      LEFT JOIN stores s ON t.store_id = s.id 
      WHERE t.id = ?
    `, [terminalId]);

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Terminal registration error:', error);
    res.status(500).json({ error: 'Failed to register terminal' });
  }
});

// Update terminal
router.put('/:id', async (req, res) => {
  try {
    const { device_name, store_id } = req.body;
    
    await query(`
      UPDATE terminals 
      SET device_name = ?, store_id = ?
      WHERE id = ? AND tenant_id = ?
    `, [device_name, store_id, req.params.id, req.tenantId]);

    const result = await query(`
      SELECT t.*, s.name as store_name 
      FROM terminals t 
      LEFT JOIN stores s ON t.store_id = s.id 
      WHERE t.id = ? AND t.tenant_id = ?
    `, [req.params.id, req.tenantId]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Terminal not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Terminal update error:', error);
    res.status(500).json({ error: 'Failed to update terminal' });
  }
});

// Delete terminal
router.delete('/:id', async (req, res) => {
  try {
    await query(
      'DELETE FROM terminals WHERE id = ? AND tenant_id = ?',
      [req.params.id, req.tenantId]
    );
    
    res.json({ message: 'Terminal deleted successfully' });
  } catch (error) {
    console.error('Terminal deletion error:', error);
    res.status(500).json({ error: 'Failed to delete terminal' });
  }
});

// Heartbeat
router.post('/:id/heartbeat', async (req, res) => {
  try {
    await query(
      'UPDATE terminals SET last_seen = datetime(\'now\'), status = ? WHERE id = ? AND tenant_id = ?',
      ['online', req.params.id, req.tenantId]
    );
    res.json({ success: true });
  } catch (error) {
    console.error('Heartbeat error:', error);
    res.status(500).json({ error: 'Failed to update heartbeat' });
  }
});

// Set terminal offline
router.post('/:id/offline', async (req, res) => {
  try {
    await query(
      'UPDATE terminals SET status = ? WHERE id = ? AND tenant_id = ?',
      ['offline', req.params.id, req.tenantId]
    );
    res.json({ success: true });
  } catch (error) {
    console.error('Terminal offline error:', error);
    res.status(500).json({ error: 'Failed to set terminal offline' });
  }
});

module.exports = router;