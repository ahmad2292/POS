const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const path = require('path');

const dbPath = path.join(__dirname, 'saas_pos.db');
const db = new sqlite3.Database(dbPath);

async function initDatabase() {
  return new Promise((resolve, reject) => {
    db.serialize(async () => {
      // Create tables
      db.run(`CREATE TABLE IF NOT EXISTS tenants (
        id TEXT PRIMARY KEY,
        business_name TEXT NOT NULL,
        owner_name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        phone TEXT,
        plan TEXT NOT NULL DEFAULT 'trial',
        status TEXT NOT NULL DEFAULT 'trialing',
        stripe_customer_id TEXT,
        stripe_subscription_id TEXT,
        trial_end TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP
      )`);

      db.run(`CREATE TABLE IF NOT EXISTS stores (
        id TEXT PRIMARY KEY,
        tenant_id TEXT NOT NULL,
        name TEXT NOT NULL,
        location TEXT,
        timezone TEXT DEFAULT 'UTC',
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (tenant_id) REFERENCES tenants(id)
      )`);

      db.run(`CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        tenant_id TEXT NOT NULL,
        store_id TEXT,
        email TEXT NOT NULL,
        full_name TEXT NOT NULL,
        role TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        active INTEGER DEFAULT 1,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (tenant_id) REFERENCES tenants(id),
        FOREIGN KEY (store_id) REFERENCES stores(id),
        UNIQUE(tenant_id, email)
      )`);

      db.run(`CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY,
        tenant_id TEXT NOT NULL,
        name TEXT NOT NULL,
        sku TEXT,
        price REAL NOT NULL,
        cost REAL DEFAULT 0,
        barcode TEXT,
        track_inventory INTEGER DEFAULT 0,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (tenant_id) REFERENCES tenants(id)
      )`);

      db.run(`CREATE TABLE IF NOT EXISTS sales (
        id TEXT PRIMARY KEY,
        tenant_id TEXT NOT NULL,
        store_id TEXT NOT NULL,
        terminal_id TEXT,
        cashier_id TEXT,
        items TEXT NOT NULL,
        subtotal REAL NOT NULL,
        tax REAL DEFAULT 0,
        total REAL NOT NULL,
        payment_info TEXT,
        status TEXT DEFAULT 'completed',
        receipt_number TEXT NOT NULL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (tenant_id) REFERENCES tenants(id),
        FOREIGN KEY (store_id) REFERENCES stores(id)
      )`);

      // Insert demo data
      const passwordHash = await bcrypt.hash('password123', 10);
      
      db.run(`INSERT OR REPLACE INTO tenants (id, business_name, owner_name, email, plan, status) 
              VALUES ('550e8400-e29b-41d4-a716-446655440000', 'Demo Store', 'John Doe', 'demo@example.com', 'standard', 'active')`);

      db.run(`INSERT OR REPLACE INTO stores (id, tenant_id, name, location) 
              VALUES ('550e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440000', 'Main Store', 'Downtown Location')`);

      db.run(`INSERT OR REPLACE INTO users (id, tenant_id, store_id, email, full_name, role, password_hash) 
              VALUES ('550e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440000', '550e8400-e29b-41d4-a716-446655440001', 'demo@example.com', 'John Doe', 'owner', ?)`, 
              [passwordHash], (err) => {
        if (err) {
          console.error('❌ Error:', err);
          reject(err);
        } else {
          console.log('✅ SQLite database initialized with demo user!');
          console.log('Email: demo@example.com');
          console.log('Password: password123');
          resolve();
        }
      });
    });
  });
}

initDatabase().then(() => {
  db.close();
  process.exit(0);
}).catch(err => {
  console.error(err);
  process.exit(1);
});