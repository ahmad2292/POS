const orgDb = require('../models/organizationDatabase');

class AdminController {
  // Get all organizations
  async getOrganizations(req, res) {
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

  // Get admin stats
  async getStats(req, res) {
    try {
      const [totalOrgs, activeOrgs, suspendedOrgs] = await Promise.all([
        orgDb.queryMain('SELECT COUNT(*) as count FROM organizations'),
        orgDb.queryMain('SELECT COUNT(*) as count FROM organizations WHERE status = ?', ['active']),
        orgDb.queryMain('SELECT COUNT(*) as count FROM organizations WHERE status = ?', ['suspended'])
      ]);

      const stats = {
        totalOrganizations: totalOrgs.rows[0].count,
        activeOrganizations: activeOrgs.rows[0].count,
        suspendedOrganizations: suspendedOrgs.rows[0].count,
        totalRevenue: 0 // TODO: Calculate from billing data
      };

      res.json({
        success: true,
        stats
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch stats',
        error: error.message
      });
    }
  }

  // Suspend organization
  async suspendOrganization(req, res) {
    try {
      const { id } = req.params;

      await orgDb.queryMain(
        'UPDATE organizations SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        ['suspended', id]
      );

      res.json({
        success: true,
        message: 'Organization suspended successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to suspend organization',
        error: error.message
      });
    }
  }

  // Activate organization
  async activateOrganization(req, res) {
    try {
      const { id } = req.params;

      await orgDb.queryMain(
        'UPDATE organizations SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        ['active', id]
      );

      res.json({
        success: true,
        message: 'Organization activated successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to activate organization',
        error: error.message
      });
    }
  }
}

module.exports = new AdminController();