const express = require('express');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const orgDb = require('../models/organizationDatabase');

const router = express.Router();

// Get users
router.get('/', async (req, res) => {
  try {
    const result = await orgDb.queryOrg(req.organizationId, `
      SELECT u.id, u.email, u.first_name || ' ' || u.last_name as full_name, u.role_id as role, u.store_id, u.status as active, u.created_at,
             s.name as store_name
      FROM users u 
      LEFT JOIN stores s ON u.store_id = s.id 
      ORDER BY u.created_at DESC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error('Users fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Get user by ID
router.get('/:id', async (req, res) => {
  try {
    const result = await orgDb.queryOrg(req.organizationId, `
      SELECT u.id, u.email, u.first_name || ' ' || u.last_name as full_name, u.role_id as role, u.store_id, u.status as active, u.created_at,
             s.name as store_name
      FROM users u 
      LEFT JOIN stores s ON u.store_id = s.id 
      WHERE u.id = ?
    `, [req.params.id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('User fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// Create user
router.post('/', async (req, res) => {
  try {
    const { email, full_name, role, store_id, password } = req.body;
    
    // Check if email already exists in organization
    const existingUser = await orgDb.queryOrg(
      req.organizationId,
      'SELECT id FROM users WHERE email = ?',
      [email]
    );
    
    if (existingUser.rows.length > 0) {
      return res.status(400).json({ error: 'Email already exists' });
    }
    
    // Check plan limits
    const userCount = await orgDb.queryOrg(
      req.organizationId,
      'SELECT COUNT(*) as count FROM users'
    );
    
    const org = await orgDb.queryMain(
      'SELECT subscription_plan FROM organizations WHERE id = ?',
      [req.organizationId]
    );
    
    const limits = { trial: 2, basic: 2, standard: 10, premium: 999 };
    const currentPlan = org.rows[0].subscription_plan;
    
    if (parseInt(userCount.rows[0].count) >= limits[currentPlan]) {
      return res.status(403).json({ error: 'User limit reached for your plan' });
    }
    
    const userId = uuidv4();
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Split full_name into first_name and last_name
    const nameParts = full_name.split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';
    
    await orgDb.queryOrg(req.organizationId, `
      INSERT INTO users (id, email, first_name, last_name, role_id, store_id, password_hash, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'active', datetime('now'))
    `, [userId, email, firstName, lastName, role, store_id, hashedPassword]);

    const result = await orgDb.queryOrg(req.organizationId, `
      SELECT u.id, u.email, u.first_name || ' ' || u.last_name as full_name, u.role_id as role, u.store_id, u.status as active, u.created_at,
             s.name as store_name
      FROM users u 
      LEFT JOIN stores s ON u.store_id = s.id 
      WHERE u.id = ?
    `, [userId]);

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('User creation error:', error);
    res.status(500).json({ error: 'Failed to create user' });
  }
});

// Update user
router.put('/:id', async (req, res) => {
  try {
    const { email, full_name, role, store_id, active } = req.body;
    
    // Check if email already exists for another user
    const existingUser = await orgDb.queryOrg(
      req.organizationId,
      'SELECT id FROM users WHERE email = ? AND id != ?',
      [email, req.params.id]
    );
    
    if (existingUser.rows.length > 0) {
      return res.status(400).json({ error: 'Email already exists' });
    }
    
    // Split full_name into first_name and last_name
    const nameParts = full_name.split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';
    
    await orgDb.queryOrg(req.organizationId, `
      UPDATE users 
      SET email = ?, first_name = ?, last_name = ?, role_id = ?, store_id = ?, status = ?, updated_at = datetime('now')
      WHERE id = ?
    `, [email, firstName, lastName, role, store_id, active ? 'active' : 'inactive', req.params.id]);

    const result = await orgDb.queryOrg(req.organizationId, `
      SELECT u.id, u.email, u.first_name || ' ' || u.last_name as full_name, u.role_id as role, u.store_id, u.status as active, u.created_at,
             s.name as store_name
      FROM users u 
      LEFT JOIN stores s ON u.store_id = s.id 
      WHERE u.id = ?
    `, [req.params.id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('User update error:', error);
    res.status(500).json({ error: 'Failed to update user' });
  }
});

// Delete user
router.delete('/:id', async (req, res) => {
  try {
    // Prevent deleting owner
    const user = await orgDb.queryOrg(
      req.organizationId,
      'SELECT role_id FROM users WHERE id = ?',
      [req.params.id]
    );
    
    if (user.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    if (user.rows[0].role_id === 'owner') {
      return res.status(400).json({ error: 'Cannot delete owner user' });
    }
    
    await orgDb.queryOrg(
      req.organizationId,
      'DELETE FROM users WHERE id = ?',
      [req.params.id]
    );
    
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('User deletion error:', error);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

// Change password
router.post('/:id/change-password', async (req, res) => {
  try {
    const { new_password } = req.body;
    
    const hashedPassword = await bcrypt.hash(new_password, 10);
    
    await orgDb.queryOrg(
      req.organizationId,
      'UPDATE users SET password_hash = ? WHERE id = ?',
      [hashedPassword, req.params.id]
    );
    
    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    console.error('Password change error:', error);
    res.status(500).json({ error: 'Failed to change password' });
  }
});

module.exports = router;