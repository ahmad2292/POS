const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

class OrganizationDatabase {
  constructor() {
    // Main database for organization registry
    this.mainDbPath = path.join(__dirname, '../../main_registry.db');
    this.mainDb = new sqlite3.Database(this.mainDbPath);
    this.orgDatabases = new Map(); // Cache for organization databases
  }

  // Query main registry database
  queryMain(text, params = []) {
    return new Promise((resolve, reject) => {
      this.mainDb.all(text, params, (err, rows) => {
        if (err) reject(err);
        else resolve({ rows });
      });
    });
  }

  // Get or create organization database connection
  getOrgDatabase(orgId) {
    if (this.orgDatabases.has(orgId)) {
      return this.orgDatabases.get(orgId);
    }

    const orgDbPath = path.join(__dirname, `../../organizations/org_${orgId}.db`);
    const orgDb = new sqlite3.Database(orgDbPath);
    this.orgDatabases.set(orgId, orgDb);
    return orgDb;
  }

  // Query organization-specific database
  queryOrg(orgId, text, params = []) {
    return new Promise((resolve, reject) => {
      const orgDb = this.getOrgDatabase(orgId);
      orgDb.all(text, params, (err, rows) => {
        if (err) reject(err);
        else resolve({ rows });
      });
    });
  }

  // Create new organization database with schema
  async createOrganizationDatabase(orgId) {
    const orgDir = path.join(__dirname, '../../organizations');
    if (!fs.existsSync(orgDir)) {
      fs.mkdirSync(orgDir, { recursive: true });
    }

    const orgDb = this.getOrgDatabase(orgId);
    
    // Create organization-specific schema
    const schema = `
      -- Stores table
      CREATE TABLE IF NOT EXISTS stores (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        address TEXT,
        phone TEXT,
        email TEXT,
        status TEXT DEFAULT 'active',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      -- Users table (organization staff)
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        role_id TEXT NOT NULL,
        store_id TEXT,
        status TEXT DEFAULT 'active',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (store_id) REFERENCES stores(id),
        FOREIGN KEY (role_id) REFERENCES roles(id)
      );

      -- Roles table
      CREATE TABLE IF NOT EXISTS roles (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        permissions TEXT, -- JSON string of permissions
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      -- Products table
      CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        sku TEXT UNIQUE,
        barcode TEXT,
        price DECIMAL(10,2) NOT NULL,
        cost DECIMAL(10,2),
        category TEXT,
        stock_quantity INTEGER DEFAULT 0,
        min_stock_level INTEGER DEFAULT 0,
        tax_rate DECIMAL(5,2) DEFAULT 0,
        discount_rate DECIMAL(5,2) DEFAULT 0,
        status TEXT DEFAULT 'active',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      -- Sales table
      CREATE TABLE IF NOT EXISTS sales (
        id TEXT PRIMARY KEY,
        store_id TEXT NOT NULL,
        user_id TEXT NOT NULL,
        terminal_id TEXT,
        total_amount DECIMAL(10,2) NOT NULL,
        tax_amount DECIMAL(10,2) DEFAULT 0,
        discount_amount DECIMAL(10,2) DEFAULT 0,
        payment_method TEXT,
        status TEXT DEFAULT 'completed',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (store_id) REFERENCES stores(id),
        FOREIGN KEY (user_id) REFERENCES users(id)
      );

      -- Sale items table
      CREATE TABLE IF NOT EXISTS sale_items (
        id TEXT PRIMARY KEY,
        sale_id TEXT NOT NULL,
        product_id TEXT NOT NULL,
        quantity INTEGER NOT NULL,
        unit_price DECIMAL(10,2) NOT NULL,
        total_price DECIMAL(10,2) NOT NULL,
        FOREIGN KEY (sale_id) REFERENCES sales(id),
        FOREIGN KEY (product_id) REFERENCES products(id)
      );

      -- Terminals table
      CREATE TABLE IF NOT EXISTS terminals (
        id TEXT PRIMARY KEY,
        store_id TEXT NOT NULL,
        name TEXT NOT NULL,
        status TEXT DEFAULT 'active',
        last_heartbeat DATETIME,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (store_id) REFERENCES stores(id)
      );

      -- Insert default roles
      INSERT OR IGNORE INTO roles (id, name, permissions) VALUES 
        ('owner', 'Owner', '["all"]'),
        ('admin', 'Admin', '["manage_stores", "manage_users", "manage_products", "view_reports", "manage_sales"]'),
        ('manager', 'Manager', '["manage_products", "view_reports", "manage_sales"]'),
        ('cashier', 'Cashier', '["manage_sales", "view_products"]');
    `;

    return new Promise((resolve, reject) => {
      orgDb.exec(schema, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }

  // Initialize main registry database
  async initializeMainDatabase() {
    const schema = `
      -- Organizations table
      CREATE TABLE IF NOT EXISTS organizations (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        phone TEXT,
        address TEXT,
        subscription_plan TEXT DEFAULT 'basic',
        subscription_status TEXT DEFAULT 'trial',
        trial_ends_at DATETIME,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        status TEXT DEFAULT 'active'
      );

      -- Super admin users
      CREATE TABLE IF NOT EXISTS super_admins (
        id TEXT PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      -- Organization owners (one per organization)
      CREATE TABLE IF NOT EXISTS organization_owners (
        id TEXT PRIMARY KEY,
        organization_id TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (organization_id) REFERENCES organizations(id)
      );
    `;

    return new Promise((resolve, reject) => {
      this.mainDb.exec(schema, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }
}

module.exports = new OrganizationDatabase();