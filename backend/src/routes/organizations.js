const express = require('express');
const router = express.Router();
const organizationController = require('../controllers/organizationController');
const { superAdminAuth } = require('../middleware/superAdminAuth');
const { organizationAuth } = require('../middleware/organizationAuth');

/**
 * @swagger
 * /api/v1/organizations:
 *   post:
 *     summary: Create new organization (Super Admin only)
 *     tags: [Organizations]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateOrganization'
 *     responses:
 *       201:
 *         description: Organization created successfully
 *       403:
 *         description: Super admin access required
 *   get:
 *     summary: List all organizations (Super Admin only)
 *     tags: [Organizations]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of organizations
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 organizations:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Organization'
 */
router.post('/', superAdminAuth, organizationController.createOrganization);
router.get('/', superAdminAuth, organizationController.listOrganizations);

/**
 * @swagger
 * /api/v1/organizations/{id}:
 *   put:
 *     summary: Update organization (Super Admin only)
 *     tags: [Organizations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateOrganization'
 *     responses:
 *       200:
 *         description: Organization updated successfully
 *   delete:
 *     summary: Delete organization (Super Admin only)
 *     tags: [Organizations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Organization deleted successfully
 */
router.put('/:id', superAdminAuth, organizationController.updateOrganization);
router.delete('/:id', superAdminAuth, organizationController.deleteOrganization);

/**
 * @swagger
 * /api/v1/organizations/{id}/status:
 *   patch:
 *     summary: Update organization status (Super Admin only)
 *     tags: [Organizations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [active, suspended]
 *     responses:
 *       200:
 *         description: Organization status updated successfully
 */
router.patch('/:id/status', superAdminAuth, organizationController.updateOrganizationStatus);

/**
 * @swagger
 * /api/v1/organizations/profile:
 *   get:
 *     summary: Get organization profile (Organization Owner/Staff)
 *     tags: [Organizations]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Organization profile
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 organization:
 *                   $ref: '#/components/schemas/Organization'
 */
router.get('/profile', organizationAuth, organizationController.getOrganizationProfile);

/**
 * @swagger
 * /api/v1/organizations/roles:
 *   post:
 *     summary: Create role (Organization Owner)
 *     tags: [Organizations]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               permissions:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       201:
 *         description: Role created successfully
 *   get:
 *     summary: List roles (Organization Owner)
 *     tags: [Organizations]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of roles
 */
router.post('/roles', organizationAuth, organizationController.createRole);
router.get('/roles', organizationAuth, organizationController.listRoles);

/**
 * @swagger
 * /api/v1/organizations/roles/{id}:
 *   patch:
 *     summary: Update role (Organization Owner)
 *     tags: [Organizations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               permissions:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Role updated successfully
 */
router.patch('/roles/:id', organizationAuth, organizationController.updateRole);

module.exports = router;