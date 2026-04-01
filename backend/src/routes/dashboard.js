const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { organizationAuth } = require('../middleware/organizationAuth');

/**
 * @swagger
 * /api/v1/dashboard/stats:
 *   get:
 *     summary: Get dashboard statistics (Organization Owner/Staff)
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard statistics
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 stats:
 *                   $ref: '#/components/schemas/DashboardStats'
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Organization access required
 */
router.get('/stats', organizationAuth, dashboardController.getStats);

module.exports = router;