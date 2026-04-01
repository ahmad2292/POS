const express = require('express');
const orgDb = require('../models/organizationDatabase');

const router = express.Router();

// Get tenant profile
router.get('/profile', async (req, res) => {
  try {
    const result = await orgDb.queryMain(
      'SELECT id, name as business_name, email, phone, subscription_plan as plan, status, trial_ends_at as trial_end, created_at FROM organizations WHERE id = ?',
      [req.organizationId]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Organization not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Tenant profile fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// Update tenant profile
router.put('/profile', async (req, res) => {
  try {
    const { business_name, phone } = req.body;
    
    await orgDb.queryMain(`
      UPDATE organizations 
      SET name = ?, phone = ?, updated_at = datetime('now')
      WHERE id = ?
    `, [business_name, phone, req.organizationId]);

    const result = await orgDb.queryMain(
      'SELECT id, name as business_name, email, phone, subscription_plan as plan, status, trial_ends_at as trial_end, created_at FROM organizations WHERE id = ?',
      [req.organizationId]
    );
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Tenant profile update error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Get tenant usage stats
router.get('/usage', async (req, res) => {
  try {
    const [storesResult, usersResult, terminalsResult, productsResult, salesResult] = await Promise.all([
      orgDb.queryOrg(req.organizationId, 'SELECT COUNT(*) as count FROM stores'),
      orgDb.queryOrg(req.organizationId, 'SELECT COUNT(*) as count FROM users'),
      orgDb.queryOrg(req.organizationId, 'SELECT COUNT(*) as count FROM terminals'),
      orgDb.queryOrg(req.organizationId, 'SELECT COUNT(*) as count FROM products'),
      orgDb.queryOrg(req.organizationId, 'SELECT COUNT(*) as count, SUM(total_amount) as revenue FROM sales WHERE status = "completed"')
    ]);
    
    const org = await orgDb.queryMain('SELECT subscription_plan FROM organizations WHERE id = ?', [req.organizationId]);
    const currentPlan = org.rows[0].subscription_plan;
    
    const limits = {
      trial: { stores: 1, users: 2, terminals: 1 },
      basic: { stores: 1, users: 2, terminals: 1 },
      standard: { stores: 3, users: 10, terminals: 5 },
      premium: { stores: 999, users: 999, terminals: 999 }
    };
    
    res.json({
      current: {
        stores: parseInt(storesResult.rows[0].count),
        users: parseInt(usersResult.rows[0].count),
        terminals: parseInt(terminalsResult.rows[0].count),
        products: parseInt(productsResult.rows[0].count),
        sales: parseInt(salesResult.rows[0].count),
        revenue: parseFloat(salesResult.rows[0].revenue) || 0
      },
      limits: limits[currentPlan],
      plan: currentPlan
    });
  } catch (error) {
    console.error('Tenant usage fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch usage stats' });
  }
});

// Get tenant dashboard stats
router.get('/dashboard', async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const thisMonth = new Date().toISOString().slice(0, 7);
    
    const [todaySales, monthSales, totalSales, activeTerminals] = await Promise.all([
      orgDb.queryOrg(req.organizationId, `
        SELECT COUNT(*) as count, SUM(total_amount) as revenue 
        FROM sales 
        WHERE date(created_at) = ? AND status = 'completed'
      `, [today]),
      
      orgDb.queryOrg(req.organizationId, `
        SELECT COUNT(*) as count, SUM(total_amount) as revenue 
        FROM sales 
        WHERE strftime('%Y-%m', created_at) = ? AND status = 'completed'
      `, [thisMonth]),
      
      orgDb.queryOrg(req.organizationId, `
        SELECT COUNT(*) as count, SUM(total_amount) as revenue 
        FROM sales 
        WHERE status = 'completed'
      `),
      
      orgDb.queryOrg(req.organizationId, `
        SELECT COUNT(*) as count 
        FROM terminals 
        WHERE status = 'active'
      `)
    ]);
    
    res.json({
      today: {
        sales: parseInt(todaySales.rows[0].count),
        revenue: parseFloat(todaySales.rows[0].revenue) || 0
      },
      month: {
        sales: parseInt(monthSales.rows[0].count),
        revenue: parseFloat(monthSales.rows[0].revenue) || 0
      },
      total: {
        sales: parseInt(totalSales.rows[0].count),
        revenue: parseFloat(totalSales.rows[0].revenue) || 0
      },
      activeTerminals: parseInt(activeTerminals.rows[0].count)
    });
  } catch (error) {
    console.error('Dashboard stats fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
});

module.exports = router;