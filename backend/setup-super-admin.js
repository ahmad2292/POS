const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const orgDb = require('./src/models/organizationDatabase');

async function createSuperAdmin() {
  try {
    // Default super admin credentials
    const adminData = {
      email: 'admin@saaspos.com',
      password: 'SuperAdmin123!',
      firstName: 'Super',
      lastName: 'Admin'
    };

    console.log('Creating super admin...');
    
    // Check if super admin already exists
    const existing = await orgDb.queryMain(
      'SELECT * FROM super_admins WHERE email = ?',
      [adminData.email]
    );

    if (existing.rows.length > 0) {
      console.log('Super admin already exists!');
      console.log('Email:', adminData.email);
      console.log('Password: SuperAdmin123!');
      return;
    }

    // Create super admin
    const adminId = uuidv4();
    const hashedPassword = await bcrypt.hash(adminData.password, 10);

    await orgDb.queryMain(
      'INSERT INTO super_admins (id, email, password_hash, first_name, last_name) VALUES (?, ?, ?, ?, ?)',
      [adminId, adminData.email, hashedPassword, adminData.firstName, adminData.lastName]
    );

    console.log('✅ Super admin created successfully!');
    console.log('');
    console.log('=== SUPER ADMIN CREDENTIALS ===');
    console.log('Email:', adminData.email);
    console.log('Password:', adminData.password);
    console.log('===============================');
    console.log('');
    console.log('You can now login at: http://localhost:5173/login');
    console.log('Select "Super Admin" as login type');

  } catch (error) {
    console.error('❌ Failed to create super admin:', error.message);
  }
}

// Run the setup
createSuperAdmin();