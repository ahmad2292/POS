const jwt = require('jsonwebtoken');
const orgDb = require('../models/organizationDatabase');

const tenantGuard = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Allow both organization owners and staff to access tenant-guarded routes
    if (!['organization_owner', 'organization_staff'].includes(decoded.userType)) {
      return res.status(403).json({ error: 'Access denied. Organization access required.' });
    }

    // Verify organization is active
    const orgResult = await orgDb.queryMain(
      'SELECT status FROM organizations WHERE id = ?',
      [decoded.organizationId]
    );

    if (orgResult.rows.length === 0 || orgResult.rows[0].status !== 'active') {
      return res.status(403).json({ error: 'Organization is not active.' });
    }

    let user;
    if (decoded.userType === 'organization_owner') {
      // Verify organization owner
      const ownerResult = await orgDb.queryMain(
        'SELECT * FROM organization_owners WHERE id = ?',
        [decoded.userId]
      );
      
      if (ownerResult.rows.length === 0) {
        return res.status(401).json({ error: 'Invalid token.' });
      }
      
      user = ownerResult.rows[0];
    } else {
      // Verify organization staff exists in organization database
      const userResult = await orgDb.queryOrg(decoded.organizationId,
        'SELECT * FROM users WHERE id = ? AND status = "active"',
        [decoded.userId]
      );

      if (userResult.rows.length === 0) {
        return res.status(401).json({ error: 'Invalid token.' });
      }

      user = userResult.rows[0];
    }
    
    // Add user and organization info to request
    req.userId = decoded.userId;
    req.organizationId = decoded.organizationId;
    req.tenantId = decoded.organizationId; // Map organizationId to tenantId for compatibility
    req.userType = decoded.userType;
    req.userRole = decoded.roleId;
    req.storeId = decoded.storeId;
    req.user = user;
    
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token.' });
  }
};

module.exports = { tenantGuard };