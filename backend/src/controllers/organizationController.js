const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const orgDb = require('../models/organizationDatabase');

class OrganizationController {
  // Super Admin: Create new organization
  async createOrganization(req, res) {
    try {
      const { 
        name, 
        email, 
        phone, 
        address, 
        ownerFirstName, 
        ownerLastName, 
        ownerEmail, 
        ownerPassword 
      } = req.body;

      const orgId = uuidv4();
      const ownerId = uuidv4();
      const hashedPassword = await bcrypt.hash(ownerPassword, 10);

      // Create organization record in main database
      await orgDb.queryMain(
        `INSERT INTO organizations (id, name, email, phone, address) 
         VALUES (?, ?, ?, ?, ?)`,
        [orgId, name, email, phone, address]
      );

      // Create organization owner in main database
      await orgDb.queryMain(
        `INSERT INTO organization_owners (id, organization_id, email, password_hash, first_name, last_name) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [ownerId, orgId, ownerEmail, hashedPassword, ownerFirstName, ownerLastName]
      );

      // Create separate database for this organization
      await orgDb.createOrganizationDatabase(orgId);

      res.status(201).json({
        success: true,
        message: 'Organization created successfully',
        organization: {
          id: orgId,
          name,
          email,
          owner: {
            id: ownerId,
            email: ownerEmail,
            firstName: ownerFirstName,
            lastName: ownerLastName
          }
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to create organization',
        error: error.message
      });
    }
  }

  // Super Admin: List all organizations
  async listOrganizations(req, res) {
    try {
      const result = await orgDb.queryMain(`
        SELECT o.*, oo.email as owner_email, oo.first_name as owner_first_name, oo.last_name as owner_last_name
        FROM organizations o
        LEFT JOIN organization_owners oo ON o.id = oo.organization_id
        ORDER BY o.created_at DESC
      `);

      res.json({
        success: true,
        organizations: result.rows
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch organizations',
        error: error.message
      });
    }
  }

  // Super Admin: Update organization status
  async updateOrganizationStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      await orgDb.queryMain(
        'UPDATE organizations SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [status, id]
      );

      res.json({
        success: true,
        message: 'Organization status updated successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to update organization status',
        error: error.message
      });
    }
  }

  // Organization Owner: Manage roles within their organization
  async createRole(req, res) {
    try {
      const { name, permissions } = req.body;
      const orgId = req.organizationId;
      const roleId = uuidv4();

      await orgDb.queryOrg(orgId,
        'INSERT INTO roles (id, name, permissions) VALUES (?, ?, ?)',
        [roleId, name, JSON.stringify(permissions)]
      );

      res.status(201).json({
        success: true,
        message: 'Role created successfully',
        role: { id: roleId, name, permissions }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to create role',
        error: error.message
      });
    }
  }

  // Organization Owner: List roles in their organization
  async listRoles(req, res) {
    try {
      const orgId = req.organizationId;
      const result = await orgDb.queryOrg(orgId, 'SELECT * FROM roles ORDER BY name');

      const roles = result.rows.map(role => ({
        ...role,
        permissions: JSON.parse(role.permissions || '[]')
      }));

      res.json({
        success: true,
        roles
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch roles',
        error: error.message
      });
    }
  }

  // Organization Owner: Update role permissions
  async updateRole(req, res) {
    try {
      const { id } = req.params;
      const { name, permissions } = req.body;
      const orgId = req.organizationId;

      await orgDb.queryOrg(orgId,
        'UPDATE roles SET name = ?, permissions = ? WHERE id = ?',
        [name, JSON.stringify(permissions), id]
      );

      res.json({
        success: true,
        message: 'Role updated successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to update role',
        error: error.message
      });
    }
  }

  // Super Admin: Update organization
  async updateOrganization(req, res) {
    try {
      const { id } = req.params;
      const { name, email, phone, address, ownerFirstName, ownerLastName, ownerEmail, ownerPassword } = req.body;

      // Update organization
      await orgDb.queryMain(
        'UPDATE organizations SET name = ?, email = ?, phone = ?, address = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [name, email, phone, address, id]
      );

      // Update organization owner if owner details provided
      if (ownerFirstName || ownerLastName || ownerEmail || ownerPassword) {
        let updateQuery = 'UPDATE organization_owners SET first_name = ?, last_name = ?, email = ?';
        let updateParams = [ownerFirstName, ownerLastName, ownerEmail];
        
        // If password is provided, hash it and include in update
        if (ownerPassword && ownerPassword.trim() !== '') {
          const hashedPassword = await bcrypt.hash(ownerPassword, 10);
          updateQuery += ', password_hash = ?';
          updateParams.push(hashedPassword);
        }
        
        updateQuery += ' WHERE organization_id = ?';
        updateParams.push(id);
        
        await orgDb.queryMain(updateQuery, updateParams);
      }

      res.json({
        success: true,
        message: 'Organization updated successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to update organization',
        error: error.message
      });
    }
  }

  // Super Admin: Delete organization
  async deleteOrganization(req, res) {
    try {
      const { id } = req.params;

      // Delete organization owner
      await orgDb.queryMain('DELETE FROM organization_owners WHERE organization_id = ?', [id]);
      
      // Delete organization
      await orgDb.queryMain('DELETE FROM organizations WHERE id = ?', [id]);

      res.json({
        success: true,
        message: 'Organization deleted successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to delete organization',
        error: error.message
      });
    }
  }

  // Get organization profile
  async getOrganizationProfile(req, res) {
    try {
      const orgId = req.organizationId;
      const result = await orgDb.queryMain(
        'SELECT * FROM organizations WHERE id = ?',
        [orgId]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Organization not found'
        });
      }

      res.json({
        success: true,
        organization: result.rows[0]
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch organization profile',
        error: error.message
      });
    }
  }
}

module.exports = new OrganizationController();