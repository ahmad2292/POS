const jwt = require('jsonwebtoken');
const orgDb = require('../models/organizationDatabase');

const organizationAuth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Check if user is an organization owner or staff
    if (!['organization_owner', 'organization_staff'].includes(decoded.userType)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Organization access required.'
      });
    }

    let user;
    if (decoded.userType === 'organization_owner') {
      // Verify organization owner
      const result = await orgDb.queryMain(
        'SELECT * FROM organization_owners WHERE id = ?',
        [decoded.userId]
      );
      
      if (result.rows.length === 0) {
        return res.status(403).json({
          success: false,
          message: 'Invalid organization owner credentials.'
        });
      }
      
      user = result.rows[0];
      req.organizationId = user.organization_id;
    } else {
      // Verify organization staff
      const result = await orgDb.queryOrg(decoded.organizationId,
        'SELECT * FROM users WHERE id = ?',
        [decoded.userId]
      );
      
      if (result.rows.length === 0) {
        return res.status(403).json({
          success: false,
          message: 'Invalid organization staff credentials.'
        });
      }
      
      user = result.rows[0];
      req.organizationId = decoded.organizationId;
    }

    // Check organization status
    const orgResult = await orgDb.queryMain(
      'SELECT status FROM organizations WHERE id = ?',
      [req.organizationId]
    );

    if (orgResult.rows.length === 0 || orgResult.rows[0].status !== 'active') {
      return res.status(403).json({
        success: false,
        message: 'Organization is not active.'
      });
    }

    req.userId = decoded.userId;
    req.userType = decoded.userType;
    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Invalid token.',
      error: error.message
    });
  }
};

module.exports = { organizationAuth };