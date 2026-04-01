const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const orgDb = require('../models/organizationDatabase');

class AuthController {
  // Super Admin Login
  async superAdminLogin(req, res) {
    try {
      const { email, password } = req.body;

      const result = await orgDb.queryMain(
        'SELECT * FROM super_admins WHERE email = ?',
        [email]
      );

      if (result.rows.length === 0) {
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials'
        });
      }

      const admin = result.rows[0];
      const isValidPassword = await bcrypt.compare(password, admin.password_hash);

      if (!isValidPassword) {
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials'
        });
      }

      const token = jwt.sign(
        { 
          userId: admin.id, 
          userType: 'super_admin',
          email: admin.email 
        },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
      );

      res.json({
        success: true,
        message: 'Super admin login successful',
        token,
        user: {
          id: admin.id,
          email: admin.email,
          firstName: admin.first_name,
          lastName: admin.last_name,
          userType: 'super_admin'
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Login failed',
        error: error.message
      });
    }
  }

  // Organization Owner Login
  async organizationOwnerLogin(req, res) {
    try {
      const { email, password } = req.body;

      const result = await orgDb.queryMain(
        `SELECT oo.*, o.status as org_status, o.name as org_name 
         FROM organization_owners oo 
         JOIN organizations o ON oo.organization_id = o.id 
         WHERE oo.email = ?`,
        [email]
      );

      if (result.rows.length === 0) {
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials'
        });
      }

      const owner = result.rows[0];

      if (owner.org_status !== 'active') {
        return res.status(403).json({
          success: false,
          message: 'Organization is not active'
        });
      }

      const isValidPassword = await bcrypt.compare(password, owner.password_hash);

      if (!isValidPassword) {
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials'
        });
      }

      const token = jwt.sign(
        { 
          userId: owner.id, 
          userType: 'organization_owner',
          organizationId: owner.organization_id,
          email: owner.email 
        },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
      );

      res.json({
        success: true,
        message: 'Organization owner login successful',
        token,
        user: {
          id: owner.id,
          email: owner.email,
          firstName: owner.first_name,
          lastName: owner.last_name,
          userType: 'organization_owner',
          organizationId: owner.organization_id,
          organizationName: owner.org_name
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Login failed',
        error: error.message
      });
    }
  }

  // Organization Staff Login
  async organizationStaffLogin(req, res) {
    try {
      const { email, password } = req.body;

      // Get all active organizations
      const orgsResult = await orgDb.queryMain(
        'SELECT id, name FROM organizations WHERE status = "active"'
      );

      let staff = null;
      let organizationId = null;
      let organizationName = null;

      // Search for the staff member across all organizations
      for (const org of orgsResult.rows) {
        try {
          // First try the new schema with role_id and roles table
          let result = await orgDb.queryOrg(org.id,
            `SELECT u.*, r.name as role_name, r.permissions 
             FROM users u 
             JOIN roles r ON u.role_id = r.id 
             WHERE u.email = ? AND u.status = 'active'`,
            [email]
          );

          // If no results, try the old schema with direct role field
          if (result.rows.length === 0) {
            result = await orgDb.queryOrg(org.id,
              `SELECT *, role as role_name, '[]' as permissions 
               FROM users 
               WHERE email = ? AND (status = 'active' OR active = 'active')`,
              [email]
            );
          }

          if (result.rows.length > 0) {
            staff = result.rows[0];
            organizationId = org.id;
            organizationName = org.name;
            break;
          }
        } catch (error) {
          // Continue searching in other organizations if this one fails
          continue;
        }
      }

      if (!staff) {
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials'
        });
      }

      const isValidPassword = await bcrypt.compare(password, staff.password_hash);

      if (!isValidPassword) {
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials'
        });
      }

      const token = jwt.sign(
        { 
          userId: staff.id, 
          userType: 'organization_staff',
          organizationId: organizationId,
          tenantId: organizationId,
          roleId: staff.role_id || staff.role,
          storeId: staff.store_id,
          email: staff.email 
        },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
      );

      res.json({
        success: true,
        message: 'Staff login successful',
        token,
        user: {
          id: staff.id,
          email: staff.email,
          firstName: staff.first_name || staff.full_name?.split(' ')[0] || '',
          lastName: staff.last_name || staff.full_name?.split(' ').slice(1).join(' ') || '',
          userType: 'organization_staff',
          organizationId: organizationId,
          organizationName: organizationName,
          roleId: staff.role_id || staff.role,
          roleName: staff.role_name,
          storeId: staff.store_id,
          permissions: JSON.parse(staff.permissions || '[]')
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Login failed',
        error: error.message
      });
    }
  }

  // Create Super Admin (for initial setup)
  async createSuperAdmin(req, res) {
    try {
      const { email, password, firstName, lastName, adminSecret } = req.body;

      // Verify admin secret key
      if (adminSecret !== process.env.ADMIN_SECRET_KEY) {
        return res.status(403).json({
          success: false,
          message: 'Invalid admin secret key'
        });
      }

      const adminId = uuidv4();
      const hashedPassword = await bcrypt.hash(password, 10);

      await orgDb.queryMain(
        'INSERT INTO super_admins (id, email, password_hash, first_name, last_name) VALUES (?, ?, ?, ?, ?)',
        [adminId, email, hashedPassword, firstName, lastName]
      );

      res.status(201).json({
        success: true,
        message: 'Super admin created successfully',
        admin: {
          id: adminId,
          email,
          firstName,
          lastName
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to create super admin',
        error: error.message
      });
    }
  }
}

module.exports = new AuthController();