const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticateToken, requireSuperAdmin } = require('../middleware/auth');

// All admin routes require super admin access
router.use(authenticateToken);
router.use(requireSuperAdmin);

// Get all organizations
router.get('/organizations', adminController.getOrganizations);

// Get admin stats
router.get('/stats', adminController.getStats);

// Suspend organization
router.post('/organizations/:id/suspend', adminController.suspendOrganization);

// Activate organization
router.post('/organizations/:id/activate', adminController.activateOrganization);

module.exports = router;