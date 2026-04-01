require('dotenv').config();
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const orgDb = require('../models/organizationDatabase');

async function createInitialSuperAdmin() {
  try {
    // Initialize main database first
    await orgDb.initializeMainDatabase();
    
    // Check if super admin already exists
    const existing = await orgDb.queryMain('SELECT COUNT(*) as count FROM super_admins');
    
    if (existing.rows[0].count > 0) {
      console.log('Super admin already exists');
      return;
    }

    // Create initial super admin
    const adminId = uuidv4();
    const email = 'admin@saaspos.com';
    const password = 'admin123'; // Change this in production
    const hashedPassword = await bcrypt.hash(password, 10);

    await orgDb.queryMain(
      'INSERT INTO super_admins (id, email, password_hash, first_name, last_name) VALUES (?, ?, ?, ?, ?)',
      [adminId, email, hashedPassword, 'Super', 'Admin']
    );

    console.log('Initial super admin created successfully');
    console.log('Email:', email);
    console.log('Password:', password);
    console.log('Please change the password after first login');
    
  } catch (error) {
    console.error('Failed to create super admin:', error);
  }
}

createInitialSuperAdmin();