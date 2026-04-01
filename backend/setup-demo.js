const bcrypt = require('bcryptjs');
const { query } = require('./src/models/database');

async function setupDemo() {
  try {
    // Hash the password "password123"
    const passwordHash = await bcrypt.hash('password123', 10);
    
    // Check if demo tenant exists
    const tenantResult = await query(`
      SELECT id FROM tenants WHERE email = 'demo@example.com'
    `);
    
    let tenantId;
    if (tenantResult.rows.length === 0) {
      // Create demo tenant
      const newTenant = await query(`
        INSERT INTO tenants (id, business_name, owner_name, email, plan, status) 
        VALUES ('550e8400-e29b-41d4-a716-446655440000', 'Demo Store', 'John Doe', 'demo@example.com', 'standard', 'active')
        RETURNING id
      `);
      tenantId = newTenant.rows[0].id;
    } else {
      tenantId = tenantResult.rows[0].id;
    }
    
    // Check if demo store exists
    const storeResult = await query(`
      SELECT id FROM stores WHERE tenant_id = $1
    `, [tenantId]);
    
    let storeId;
    if (storeResult.rows.length === 0) {
      // Create demo store
      const newStore = await query(`
        INSERT INTO stores (id, tenant_id, name, location) 
        VALUES ('550e8400-e29b-41d4-a716-446655440001', $1, 'Main Store', 'Downtown Location')
        RETURNING id
      `, [tenantId]);
      storeId = newStore.rows[0].id;
    } else {
      storeId = storeResult.rows[0].id;
    }
    
    // Create or update demo user
    await query(`
      INSERT INTO users (id, tenant_id, store_id, email, full_name, role, password_hash) 
      VALUES ('550e8400-e29b-41d4-a716-446655440002', $1, $2, 'demo@example.com', 'John Doe', 'owner', $3)
      ON CONFLICT (tenant_id, email) DO UPDATE SET password_hash = $3
    `, [tenantId, storeId, passwordHash]);
    
    console.log('✅ Demo user created successfully!');
    console.log('Email: demo@example.com');
    console.log('Password: password123');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error setting up demo user:', error.message);
    process.exit(1);
  }
}

setupDemo();