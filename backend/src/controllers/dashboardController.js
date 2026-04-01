const orgDb = require('../models/organizationDatabase');

class DashboardController {
  async getStats(req, res) {
    try {
      const orgId = req.organizationId;
      
      // Get basic stats (mock data for now)
      const stats = {
        today: {
          sales: 0,
          revenue: 0
        },
        month: {
          sales: 0,
          revenue: 0
        },
        total: {
          revenue: 0
        },
        activeTerminals: 0
      };

      // Try to get real data from organization database
      try {
        const salesResult = await orgDb.queryOrg(orgId, 
          'SELECT COUNT(*) as count, SUM(total_amount) as total FROM sales WHERE DATE(created_at) = DATE("now")'
        );
        
        if (salesResult.rows.length > 0) {
          stats.today.sales = salesResult.rows[0].count || 0;
          stats.today.revenue = salesResult.rows[0].total || 0;
        }

        const monthlyResult = await orgDb.queryOrg(orgId,
          'SELECT COUNT(*) as count, SUM(total_amount) as total FROM sales WHERE strftime("%Y-%m", created_at) = strftime("%Y-%m", "now")'
        );
        
        if (monthlyResult.rows.length > 0) {
          stats.month.sales = monthlyResult.rows[0].count || 0;
          stats.month.revenue = monthlyResult.rows[0].total || 0;
        }

        const totalResult = await orgDb.queryOrg(orgId,
          'SELECT SUM(total_amount) as total FROM sales'
        );
        
        if (totalResult.rows.length > 0) {
          stats.total.revenue = totalResult.rows[0].total || 0;
        }

        const terminalsResult = await orgDb.queryOrg(orgId,
          'SELECT COUNT(*) as count FROM terminals WHERE status = "active"'
        );
        
        if (terminalsResult.rows.length > 0) {
          stats.activeTerminals = terminalsResult.rows[0].count || 0;
        }
      } catch (dbError) {
        // If organization database doesn't exist yet, return default stats
        console.log('Organization database not ready, returning default stats');
      }

      res.json({
        success: true,
        stats
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch dashboard stats',
        error: error.message
      });
    }
  }
}

module.exports = new DashboardController();