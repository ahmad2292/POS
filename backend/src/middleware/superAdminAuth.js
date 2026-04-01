const jwt = require('jsonwebtoken');
const orgDb = require('../models/organizationDatabase');

const superAdminAuth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Check if user is a super admin
    if (decoded.userType !== 'super_admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Super admin privileges required.'
      });
    }

    // Verify super admin exists in database
    const result = await orgDb.queryMain(
      'SELECT * FROM super_admins WHERE id = ?',
      [decoded.userId]
    );

    if (result.rows.length === 0) {
      return res.status(403).json({
        success: false,
        message: 'Invalid super admin credentials.'
      });
    }

    req.superAdminId = decoded.userId;
    req.superAdmin = result.rows[0];
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Invalid token.',
      error: error.message
    });
  }
};

module.exports = { superAdminAuth };